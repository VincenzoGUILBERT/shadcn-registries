<?php

declare(strict_types=1);

namespace App\Studio\Anthropic;

use RuntimeException;

/**
 * A failed call to the Claude API. The message is meant for the user.
 */
final class AnthropicException extends RuntimeException
{
    /**
     * @param  string  $type  `error.type` of the API, or `connection_error`
     */
    public function __construct(
        string $message,
        public readonly string $type,
        public readonly ?int $status = null,
        public readonly ?string $requestId = null,
    ) {
        parent::__construct($message);
    }
}
