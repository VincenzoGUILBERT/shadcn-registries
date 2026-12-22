<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Makes the registry JSON readable from any origin and cacheable.
 */
final class PublicRegistryHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        /** @var Response $response */
        $response = $next($request);
        $response->headers->set('Access-Control-Allow-Origin', '*');

        if (! $response->isSuccessful()) {
            return $response;
        }

        $response->setPublic();
        $response->setMaxAge(app()->environment('local') ? 0 : config()->integer('registry.max_age'));
        $response->headers->addCacheControlDirective('must-revalidate');
        $response->setEtag(hash('xxh128', (string) $response->getContent()));
        $response->isNotModified($request);

        return $response;
    }
}
