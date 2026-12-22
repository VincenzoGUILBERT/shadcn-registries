<?php

declare(strict_types=1);

namespace App\Studio;

use App\Studio\Exceptions\GenerationStopped;

/**
 * Receives the progress of a generation.
 */
interface GenerationEvents
{
    /**
     * Text of Claude as it is written.
     */
    public function text(string $delta): void;

    /**
     * What is going on right now, null when Claude is thinking.
     */
    public function activity(?string $label): void;

    /**
     * The draft has changed: files, report or conversation.
     */
    public function draft(Draft $draft): void;

    /**
     * Called at least as often as the API sends something.
     *
     * @throws GenerationStopped when the generation must stop
     */
    public function heartbeat(): void;
}
