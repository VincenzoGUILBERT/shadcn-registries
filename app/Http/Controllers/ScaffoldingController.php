<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Registry\Exceptions\ScaffoldingFailed;
use App\Registry\RegistryRepository;
use App\Registry\Scaffolder;
use App\Registry\Tokens\TokenCompiler;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * `registry:make` and `registry:item`, from the browser.
 */
final class ScaffoldingController extends Controller
{
    public function registry(Request $request, RegistryRepository $registries, Scaffolder $scaffolder): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'extends' => ['nullable', 'string', Rule::in(array_keys($registries->all()))],
            'prefix' => ['nullable', 'string', 'max:60'],
        ]);

        $extends = isset($data['extends']) ? [$data['extends']] : [];

        try {
            $scaffolder->registry($data['name'], $extends, $data['prefix'] ?? '');
        } catch (ScaffoldingFailed $exception) {
            throw ValidationException::withMessages(['name' => $exception->getMessage()]);
        }

        return to_route('registries.show', $data['name']);
    }

    public function item(Request $request, RegistryRepository $registries, Scaffolder $scaffolder, TokenCompiler $compiler): RedirectResponse
    {
        $data = $request->validate([
            'registry' => ['required', 'string', Rule::in(array_keys($registries->all()))],
            'name' => ['required', 'string', 'max:60'],
            'category' => ['nullable', 'string'],
        ]);

        $registry = $registries->find($data['registry']) ?? abort(404);

        try {
            $files = $scaffolder->item($registry, $data['name'], $data['category'] ?? null);
        } catch (ScaffoldingFailed $exception) {
            throw ValidationException::withMessages(['name' => $exception->getMessage()]);
        }

        $registries->flush();
        $compiler->write();

        return to_route('items.show', [$registry->name, basename($files[0], '.tsx')]);
    }
}
