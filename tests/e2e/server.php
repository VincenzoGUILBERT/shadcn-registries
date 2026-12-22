<?php

/*
| Router of the server started by the end-to-end tests: `php artisan serve`, except that the built
| assets are used even while `npm run dev` is running in the same checkout.
*/

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;

$root = dirname(__DIR__, 2);
$path = urldecode((string) parse_url((string) $_SERVER['REQUEST_URI'], PHP_URL_PATH));

if ($path !== '/' && is_file("{$root}/public{$path}")) {
    return false;
}

define('LARAVEL_START', microtime(true));

require "{$root}/vendor/autoload.php";

/** @var Application $app */
$app = require "{$root}/bootstrap/app.php";
$app->booted(static fn () => Vite::useHotFile("{$root}/public/hot-ignored-by-e2e"));
$app->handleRequest(Request::capture());
