<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Registry\Data\Registry;
use App\Registry\ItemBuilder;
use Illuminate\Http\JsonResponse;

/**
 * Serves the documents fetched by the shadcn CLI.
 */
final class PublicRegistryController extends Controller
{
    public function __construct(private readonly ItemBuilder $builder) {}

    public function index(Registry $registry): JsonResponse
    {
        return $this->json($this->builder->index($registry));
    }

    public function show(Registry $registry, string $item): JsonResponse
    {
        $document = $this->builder->build($registry, $item);
        abort_if($document === null, 404, "Item {$registry->namespace}/{$item} does not exist.");

        return $this->json($document);
    }

    /**
     * @param  array<string, mixed>  $document
     */
    private function json(array $document): JsonResponse
    {
        return new JsonResponse($document, options: JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }
}
