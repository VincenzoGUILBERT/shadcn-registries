<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ __('Preview') }}</title>

        @include('partials.theme')

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/preview.tsx'])
    </head>
    <body class="font-sans antialiased">
        <div id="preview"></div>
    </body>
</html>
