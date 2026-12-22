<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Restores mode and preset before first paint. Keys are shared with resources/js/lib/theme.ts. --}}
        <script>
            (function () {
                try {
                    var root = document.documentElement;
                    var mode = localStorage.getItem('forge:mode');
                    var preset = localStorage.getItem('forge:preset');
                    var dark = mode ? mode === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
                    root.classList.toggle('dark', dark);
                    if (preset) root.dataset.preset = preset;
                } catch (error) {}
            })();
        </script>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
