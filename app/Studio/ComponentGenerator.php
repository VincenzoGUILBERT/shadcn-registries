<?php

declare(strict_types=1);

namespace App\Studio;

use App\Studio\Anthropic\AnthropicClient;
use App\Studio\Anthropic\AnthropicException;
use App\Studio\Anthropic\Message;
use App\Studio\Anthropic\ToolCall;
use App\Studio\Exceptions\GenerationStopped;
use App\Studio\Exceptions\StudioException;
use App\Studio\Validation\DraftValidator;
use App\Studio\Validation\ValidationReport;

/**
 * Answers one message of the user: Claude writes the draft with its tools, the result is validated,
 * and failures are sent back to Claude for a limited number of rounds.
 *
 * @phpstan-import-type ToolResult from DraftTools
 */
final class ComponentGenerator
{
    /** Below this there is no point in asking for another answer. */
    private const int MINIMUM_TOKENS = 4096;

    private int $requests = 0;

    private int $outputTokens = 0;

    public function __construct(
        private readonly AnthropicClient $client,
        private readonly DraftRepository $drafts,
        private readonly DraftTools $tools,
        private readonly DraftValidator $validator,
        private readonly PromptBuilder $prompts,
        private readonly GenerationLimits $limits,
        private readonly string $effort,
    ) {}

    /**
     * Failures end up in the draft, as notices of its conversation.
     */
    public function generate(Draft $draft, string $request, GenerationEvents $events): void
    {
        $this->requests = $this->outputTokens = 0;
        $draft->status = DraftStatus::Generating;
        $draft->log('user', ['text' => $request]);
        $this->publish($draft, $events);

        try {
            $draft->status = $this->converse($draft, $request, $events);
        } catch (GenerationStopped) {
            $draft->status = DraftStatus::Stopped;
            $draft->log('notice', ['level' => 'info', 'text' => 'Stopped. Files already written are kept.']);
        } catch (AnthropicException|StudioException $exception) {
            $draft->status = DraftStatus::Error;
            $draft->log('notice', ['level' => 'error', 'text' => $exception->getMessage()]);
        } finally {
            if ($draft->status === DraftStatus::Generating) {
                $draft->status = DraftStatus::Error;
            }

            $this->drafts->save($draft);
        }

        $events->draft($draft);
    }

    private function converse(Draft $draft, string $request, GenerationEvents $events): DraftStatus
    {
        $model = StudioModel::all()[$draft->model]
            ?? throw new StudioException("Model `{$draft->model}` is no longer offered by the studio.");
        $conversation = $this->open($draft, $request);

        for ($round = 0; ; $round++) {
            $before = $draft->fingerprint();
            $previous = $draft->report;
            $isExhausted = ! $this->answer($draft, $conversation, $model, $events);

            if ($draft->contents() === []) {
                return DraftStatus::Stopped;
            }

            if ($draft->fingerprint() === $before && $draft->report?->files === $before) {
                // Nothing was written: a question was answered, or Claude gave up on a repair.
                return $draft->report->passed() ? DraftStatus::Ready : DraftStatus::Failing;
            }

            $report = $this->validate($draft, $previous, $round, $events);

            if ($report->passed()) {
                return DraftStatus::Ready;
            }

            if ($isExhausted || $round >= $this->limits->maxRepairs) {
                $draft->log('notice', ['level' => 'warning', 'text' => $isExhausted
                    ? 'The limit set for one message was reached before every problem was fixed.'
                    : "Still failing after {$round} automatic ".($round === 1 ? 'repair' : 'repairs').'. The report lists what is left.']);

                return DraftStatus::Failing;
            }

            $conversation->addUserText($this->prompts->repair($report));
            $this->drafts->saveConversation($draft, $conversation);
        }
    }

    private function open(Draft $draft, string $request): Conversation
    {
        $registry = $this->drafts->target($draft);
        $conversation = $this->drafts->conversation($draft)
            ?? new Conversation($this->prompts->system($registry), $this->tools->definitions());

        if ($conversation->isEmpty()) {
            $request = $this->prompts->brief($draft, $registry, $request);
        } elseif ($conversation->knownFiles !== $draft->fingerprint()) {
            $request = $this->prompts->filesChanged($draft)."\n\n{$request}";
        }

        $conversation->addUserText($request);
        $conversation->knownFiles = $draft->fingerprint();
        $this->drafts->saveConversation($draft, $conversation);

        return $conversation;
    }

    /**
     * Lets Claude use its tools until it has nothing left to do.
     *
     * @return bool false when a limit was reached first
     */
    private function answer(Draft $draft, Conversation $conversation, StudioModel $model, GenerationEvents $events): bool
    {
        while (true) {
            $remaining = $this->limits->maxOutputTokens - $this->outputTokens;

            if ($this->requests >= $this->limits->maxRequests || $remaining < self::MINIMUM_TOKENS) {
                return false;
            }

            $this->requests++;
            $events->activity(null);
            $message = $this->client->stream(
                $this->request($conversation, $model, min($this->limits->maxTokens, $remaining)),
                $model->betas(),
                self::forwardTo($events),
            );

            $this->outputTokens += $message->usage->output;
            $draft->usage = $draft->usage->plus($message->usage);

            if ($message->stopReason === 'refusal') {
                // Left in place, the declined request would get the next one declined too.
                $conversation->dropUnansweredText();
                $this->drafts->saveConversation($draft, $conversation);
            }

            $this->assertUsable($message);

            // From here to the results of the tools, nothing may interrupt: a call without a result breaks the conversation.
            $this->logText($draft, $message);
            $calls = $message->stopReason === 'tool_use' ? $message->runnableToolCalls() : [];
            $results = array_map(fn (ToolCall $call): array => $this->run($draft, $call), $calls);

            $conversation->addAssistant($message);

            if ($results !== []) {
                $conversation->addToolResults($results);
            }

            $conversation->knownFiles = $draft->fingerprint();
            $this->drafts->saveConversation($draft, $conversation);
            $this->publish($draft, $events);

            if ($results === []) {
                return true;
            }
        }
    }

    /**
     * The system prompt and the tools never change within a conversation, and are shared between the
     * drafts of a registry: they get a cache entry of their own, that outlives the pauses of a chat.
     * The top-level `cache_control` caches the conversation itself as it grows.
     *
     * @return array<string, mixed>
     */
    private function request(Conversation $conversation, StudioModel $model, int $maxTokens): array
    {
        return [
            ...$model->parameters(),
            'max_tokens' => $maxTokens,
            'output_config' => ['effort' => $this->effort],
            'cache_control' => ['type' => 'ephemeral'],
            'tools' => $conversation->tools,
            'system' => [[
                'type' => 'text',
                'text' => $conversation->system,
                'cache_control' => ['type' => 'ephemeral', 'ttl' => '1h'],
            ]],
            'messages' => $conversation->messages,
        ];
    }

    /**
     * Answers cut short are discarded: their last tool call may be incomplete.
     */
    private function assertUsable(Message $message): void
    {
        $problem = match ($message->stopReason) {
            'end_turn', 'tool_use' => null,
            'refusal' => 'Claude declined this request'.($message->refusal === null ? '' : " ({$message->refusal})").'. Rephrase it and send it again.',
            'max_tokens' => 'The answer was longer than allowed and was discarded. Ask for a smaller component, or raise `max_tokens` in config/studio.php.',
            'model_context_window_exceeded' => 'This conversation is too long. Create a new draft to continue.',
            default => "Claude stopped unexpectedly ({$message->stopReason}). Send your message again.",
        };

        if ($problem !== null) {
            throw new StudioException($problem);
        }
    }

    /**
     * @return ToolResult
     */
    private function run(Draft $draft, ToolCall $call): array
    {
        $result = $this->tools->run($draft, $call);
        $hasFailed = $result['isError'] || ($call->name === 'validate' && $draft->report?->passed() === false);

        $draft->log('tool', [
            'tool' => $call->name,
            'text' => DraftTools::describe($call->name, $call->rawInput),
            'isError' => $hasFailed,
        ]);

        return $result;
    }

    private function validate(Draft $draft, ?ValidationReport $previous, int $round, GenerationEvents $events): ValidationReport
    {
        $report = $draft->report;

        // Claude may just have validated these very files.
        if ($report === null || $report === $previous || $report->files !== $draft->fingerprint()) {
            $events->activity(DraftTools::describe('validate'));
            $report = $this->validator->validate($draft);
        }

        $draft->log('validation', [
            'round' => $round,
            'passed' => $report->passed(),
            'errorCount' => $report->lint->errorCount,
            'warningCount' => $report->lint->warningCount,
            'typeErrorCount' => count($report->typecheck->diagnostics),
        ]);
        $this->publish($draft, $events);

        return $report;
    }

    /**
     * Thinking blocks only hold text when it is a progress note written for the user.
     */
    private function logText(Draft $draft, Message $message): void
    {
        foreach ($message->content as $block) {
            $text = trim((string) match ($block['type']) {
                'text' => $block['text'] ?? '',
                'thinking' => $block['thinking'] ?? '',
                default => '',
            });

            if ($text !== '') {
                $draft->log('assistant', ['text' => $text]);
            }

            if ($block['type'] === 'fallback') {
                $draft->log('notice', ['level' => 'info', 'text' => "{$block['from']['model']} declined, {$block['to']['model']} answered instead."]);
            }
        }
    }

    private function publish(Draft $draft, GenerationEvents $events): void
    {
        $this->drafts->save($draft);
        $events->draft($draft);
    }

    /**
     * @return callable(array<string, mixed>): void
     */
    private static function forwardTo(GenerationEvents $events): callable
    {
        $tool = '';
        $input = '';
        $label = null;

        return static function (array $event) use ($events, &$tool, &$input, &$label): void {
            $events->heartbeat();

            if ($event['type'] === 'content_block_start') {
                $isTool = $event['content_block']['type'] === 'tool_use';
                $tool = $isTool ? $event['content_block']['name'] : '';
                $input = '';
                $label = $isTool ? DraftTools::describe($tool) : null;
                $events->activity($label);
            }

            if ($event['type'] === 'content_block_delta') {
                $text = $event['delta']['text'] ?? $event['delta']['thinking'] ?? '';

                if ($text !== '') {
                    $events->text($text);
                }

                // The path comes first in the input: enough to name the file being written.
                if (isset($event['delta']['partial_json']) && strlen($input) < 500) {
                    $input .= $event['delta']['partial_json'];
                    $next = DraftTools::describe($tool, $input);

                    if ($next !== $label) {
                        $events->activity($label = $next);
                    }
                }
            }

            if ($event['type'] === 'content_block_stop') {
                $events->text("\n\n");
            }
        };
    }
}
