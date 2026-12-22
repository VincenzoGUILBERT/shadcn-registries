<?php

declare(strict_types=1);

namespace App\Studio;

use App\Studio\Exceptions\GenerationStopped;
use Closure;

/**
 * Forwards a generation to the browser: `text`, `activity` and `draft` events, then `done`.
 */
final readonly class ServerSentEvents implements GenerationEvents
{
    /**
     * @param  Closure(Draft): array<string, mixed>  $present  shapes a draft into `DraftDetail`
     */
    public function __construct(private Closure $present) {}

    public function text(string $delta): void
    {
        $this->send('text', ['text' => $delta]);
    }

    public function activity(?string $label): void
    {
        $this->send('activity', ['label' => $label]);
    }

    public function draft(Draft $draft): void
    {
        $this->send('draft', ['draft' => ($this->present)($draft)]);
    }

    public function done(): void
    {
        $this->send('done', []);
    }

    /**
     * A comment, ignored by the browser. PHP only notices a closed connection when it writes to it.
     */
    public function heartbeat(): void
    {
        $this->write(": \n\n");

        if (connection_aborted() === 1) {
            throw new GenerationStopped;
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function send(string $event, array $data): void
    {
        $this->write("event: {$event}\ndata: ".json_encode((object) $data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE)."\n\n");
    }

    private function write(string $payload): void
    {
        echo $payload;

        if (ob_get_level() > 0) {
            ob_flush();
        }

        flush();
    }
}
