<?php

use App\Http\Controllers\LintController;
use App\Http\Controllers\RegistryController;
use App\Http\Controllers\ScaffoldingController;
use App\Http\Controllers\StudioController;
use App\Http\Controllers\TokenController;
use Illuminate\Support\Facades\Route;

Route::get('/', [RegistryController::class, 'index'])->name('home');
Route::get('/lint', LintController::class)->name('lint.index');

// Document of the preview canvas, driven by the page that embeds it.
Route::view('/preview', 'preview')->name('preview');

Route::prefix('/registries/{registry}')->group(function (): void {
    Route::get('/', [RegistryController::class, 'show'])->name('registries.show');
    Route::get('/items/{item}', [RegistryController::class, 'item'])->name('items.show');
    Route::get('/tokens', [TokenController::class, 'index'])->name('tokens.index');
    Route::put('/tokens', [TokenController::class, 'update'])->middleware('local')->name('tokens.update');
});

Route::prefix('/studio')->name('studio.')->middleware('local')->group(function (): void {
    Route::get('/', [StudioController::class, 'index'])->name('index');
    Route::post('/registries', [ScaffoldingController::class, 'registry'])->name('registries.store');
    Route::post('/items', [ScaffoldingController::class, 'item'])->name('items.store');

    Route::post('/drafts', [StudioController::class, 'store'])->name('store');

    Route::prefix('/drafts/{draft}')->group(function (): void {
        Route::get('/', [StudioController::class, 'show'])->name('show');
        Route::post('/messages', [StudioController::class, 'message'])->name('message');
        Route::post('/validate', [StudioController::class, 'validateDraft'])->name('validate');
        Route::post('/promote', [StudioController::class, 'promote'])->name('promote');
        Route::delete('/', [StudioController::class, 'destroy'])->name('destroy');
    });
});
