<?php

use App\Http\Controllers\PublicRegistryController;
use App\Http\Middleware\PublicRegistryHeaders;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Support\Facades\Route;

/*
| Endpoints read by the shadcn CLI. Loaded outside the `web` group: no session, no cookies.
*/

Route::prefix('/r/{registry}')
    ->middleware([PublicRegistryHeaders::class, SubstituteBindings::class])
    ->group(function (): void {
        Route::get('/registry.json', [PublicRegistryController::class, 'index'])->name('registry.index');
        Route::get('/{item}.json', [PublicRegistryController::class, 'show'])
            ->where('item', '[a-z0-9-]+')
            ->name('registry.item');
    });
