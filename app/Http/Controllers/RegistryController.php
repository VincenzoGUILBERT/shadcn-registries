<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Registry\Data\Item;
use App\Registry\Data\Registry;
use App\Registry\RegistryPresenter;
use App\Registry\RegistryRepository;
use Inertia\Inertia;
use Inertia\Response;

final class RegistryController extends Controller
{
    public function __construct(private readonly RegistryPresenter $presenter) {}

    public function index(RegistryRepository $registries): Response
    {
        return Inertia::render('overview', [
            'registries' => array_map($this->presenter->summary(...), array_values($registries->all())),
        ]);
    }

    public function show(Registry $registry): Response
    {
        return Inertia::render('registries/show', [
            'registry' => $this->presenter->summary($registry),
            'items' => $this->presenter->items($registry),
        ]);
    }

    public function item(Registry $registry, string $item): Response
    {
        $found = $registry->items[$item] ?? null;
        abort_unless($found instanceof Item, 404);

        return Inertia::render('items/show', [
            'registry' => $this->presenter->summary($registry),
            'item' => $this->presenter->itemDetail($registry, $found),
        ]);
    }
}
