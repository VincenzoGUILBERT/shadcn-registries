<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class UpdateTokensRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'changes' => ['required', 'array', 'list', 'max:500'],
            'changes.*.name' => ['required', 'string', 'distinct'],
            'changes.*.value' => ['string', 'max:1000'],
            'changes.*.light' => ['string', 'max:1000'],
            'changes.*.dark' => ['string', 'max:1000'],
        ];
    }

    /**
     * @return list<array{name: string, value?: string, light?: string, dark?: string}>
     */
    public function changes(): array
    {
        return $this->validated('changes');
    }
}
