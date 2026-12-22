<?php

declare(strict_types=1);

namespace App\Studio;

/**
 * What one message of the user may trigger.
 */
final readonly class GenerationLimits
{
    /**
     * @param  int  $maxTokens  output tokens of one response, thinking included
     * @param  int  $maxRequests  requests, repairs included
     * @param  int  $maxOutputTokens  output tokens of all responses
     * @param  int  $maxRepairs  automatic rounds after a failed validation
     */
    public function __construct(
        public int $maxTokens,
        public int $maxRequests,
        public int $maxOutputTokens,
        public int $maxRepairs,
    ) {}
}
