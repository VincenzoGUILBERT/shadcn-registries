<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Registry\RegistryRepository;
use App\Studio\StudioModel;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\In;

final class StoreDraftRequest extends FormRequest
{
    /**
     * @return array<string, list<string|In>>
     */
    public function rules(RegistryRepository $registries): array
    {
        return [
            'registry' => ['required', 'string', Rule::in(array_keys($registries->all()))],
            'item' => ['required', 'string', 'max:60'],
            'prompt' => ['required', 'string', 'max:20000'],
            'model' => ['required', 'string', Rule::in(array_keys(StudioModel::all()))],
        ];
    }
}
