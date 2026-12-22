<?php

declare(strict_types=1);

namespace App\Studio\Anthropic;

interface AnthropicClient
{
    public function isConfigured(): bool;

    /**
     * Sends a streaming Messages API request and returns the complete message.
     *
     * @param  array<string, mixed>  $body  request body, without `stream`
     * @param  list<string>  $betas  values of the `anthropic-beta` header
     * @param  callable(array<string, mixed>): void  $onEvent  receives every stream event as it arrives; throwing stops the request
     *
     * @throws AnthropicException
     */
    public function stream(array $body, array $betas, callable $onEvent): Message;
}
