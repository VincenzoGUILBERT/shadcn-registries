<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Registry\RegistryPresenter;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    public function __construct(private readonly RegistryPresenter $presenter) {}

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'app' => [
                'name' => config()->string('app.name'),
                'canWrite' => app()->environment('local'),
                'baseUrl' => url('/'),
            ],
            'nav' => fn (): array => $this->presenter->navigation(),
        ];
    }
}
