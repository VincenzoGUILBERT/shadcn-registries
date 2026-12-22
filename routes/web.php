<?php

use App\Http\Controllers\LintController;
use App\Http\Controllers\RegistryController;
use App\Http\Controllers\TokenController;
use Illuminate\Support\Facades\Route;

Route::get('/', [RegistryController::class, 'index'])->name('home');
Route::get('/lint', LintController::class)->name('lint.index');

Route::prefix('/registries/{registry}')->group(function (): void {
    Route::get('/', [RegistryController::class, 'show'])->name('registries.show');
    Route::get('/items/{item}', [RegistryController::class, 'item'])->name('items.show');
    Route::get('/tokens', [TokenController::class, 'index'])->name('tokens.index');
    Route::put('/tokens', [TokenController::class, 'update'])->middleware('local')->name('tokens.update');
});
