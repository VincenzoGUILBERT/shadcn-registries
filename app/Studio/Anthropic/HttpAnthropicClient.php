<?php

declare(strict_types=1);

namespace App\Studio\Anthropic;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Sleep;
use Psr\Http\Message\StreamInterface;
use RuntimeException;

/**
 * Raw HTTP client of `POST /v1/messages`.
 */
final readonly class HttpAnthropicClient implements AnthropicClient
{
    private const array RETRYABLE_STATUSES = [408, 409, 429];

    private const int READ_LENGTH = 8192;

    public function __construct(
        private Factory $http,
        private ?string $key,
        private string $baseUrl,
        private string $version,
        private int $connectTimeout,
        private int $idleTimeout,
        private int $maxRetries,
    ) {}

    public function isConfigured(): bool
    {
        return $this->key !== null && $this->key !== '';
    }

    public function stream(array $body, array $betas, callable $onEvent): Message
    {
        if (! $this->isConfigured()) {
            throw new AnthropicException('ANTHROPIC_API_KEY is not set.', 'authentication_error');
        }

        $response = $this->connect([...$body, 'stream' => true], $betas);
        $message = new MessageAccumulator;

        foreach ($this->events($response->toPsrResponse()->getBody()) as $event) {
            if (($event['type'] ?? null) === 'error') {
                throw $this->failure((array) ($event['error'] ?? []), null, $response->header('request-id'));
            }

            $message->add($event);
            $onEvent($event);
        }

        return $message->message();
    }

    /**
     * Opens the stream, retrying what is worth retrying. Nothing has been generated yet at that point.
     *
     * @param  array<string, mixed>  $body
     * @param  list<string>  $betas
     */
    private function connect(array $body, array $betas): Response
    {
        for ($attempt = 0; ; $attempt++) {
            try {
                $response = $this->http
                    ->baseUrl($this->baseUrl)
                    ->withHeaders([
                        'x-api-key' => $this->key,
                        'anthropic-version' => $this->version,
                        ...$betas === [] ? [] : ['anthropic-beta' => implode(',', $betas)],
                    ])
                    ->accept('text/event-stream')
                    ->connectTimeout($this->connectTimeout)
                    ->timeout(0)
                    ->withOptions(['stream' => true, 'read_timeout' => $this->idleTimeout])
                    ->withBody(json_encode($body, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION), 'application/json')
                    ->post('/v1/messages');
            } catch (ConnectionException) {
                if ($attempt >= $this->maxRetries) {
                    throw new AnthropicException('The Claude API could not be reached. Check your connection.', 'connection_error');
                }

                $this->wait($attempt, null);

                continue;
            }

            if ($response->successful()) {
                return $response;
            }

            $isRetryable = in_array($response->status(), self::RETRYABLE_STATUSES, true) || $response->serverError();

            if (! $isRetryable || $attempt >= $this->maxRetries) {
                throw $this->failure((array) $response->json('error', []), $response->status(), $response->header('request-id'));
            }

            $this->wait($attempt, $response->header('retry-after'));
        }
    }

    private function wait(int $attempt, ?string $retryAfter): void
    {
        $seconds = is_numeric($retryAfter) ? min((float) $retryAfter, 60) : min(0.5 * 2 ** $attempt, 8);

        Sleep::for((int) ($seconds * 1000))->milliseconds();
    }

    /**
     * @return iterable<array<string, mixed>>
     */
    private function events(StreamInterface $stream): iterable
    {
        $buffer = '';

        while (! $stream->eof()) {
            try {
                $chunk = $stream->read(self::READ_LENGTH);
            } catch (RuntimeException) {
                throw new AnthropicException('The connection to the Claude API was lost.', 'connection_error');
            }

            if ($chunk === '' && ($stream->getMetadata('timed_out') ?? false)) {
                throw new AnthropicException("The Claude API sent nothing for {$this->idleTimeout} seconds.", 'connection_error');
            }

            $buffer .= $chunk;

            while (($end = strpos($buffer, "\n")) !== false) {
                $line = rtrim(substr($buffer, 0, $end), "\r");
                $buffer = substr($buffer, $end + 1);

                // Every payload repeats its event name in `type`, so `event:` lines carry nothing more.
                if (str_starts_with($line, 'data:')) {
                    yield (array) json_decode(substr($line, 5), true, flags: JSON_THROW_ON_ERROR);
                }
            }
        }
    }

    /**
     * @param  array<string, mixed>  $error
     */
    private function failure(array $error, ?int $status, string $requestId): AnthropicException
    {
        $type = (string) ($error['type'] ?? 'api_error');
        $detail = (string) ($error['message'] ?? "HTTP {$status}");

        $message = match ($type) {
            'authentication_error' => 'The Claude API rejected ANTHROPIC_API_KEY. Check the key in your .env file.',
            'permission_error' => "This key is not allowed to do that: {$detail}",
            'billing_error' => "The Claude API reports a billing problem: {$detail}",
            'not_found_error' => "This model is not available to your organization: {$detail}",
            'rate_limit_error' => "Rate limit reached. Wait a moment, then send your message again. {$detail}",
            'overloaded_error' => 'The Claude API is overloaded. Wait a moment, then send your message again.',
            default => "The Claude API returned an error: {$detail}",
        };

        return new AnthropicException($message, $type, $status, $requestId === '' ? null : $requestId);
    }
}
