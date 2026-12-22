<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Locations
    |--------------------------------------------------------------------------
    |
    | `path` holds one directory per registry (directories starting with an
    | underscore are ignored). `css_output` is the stylesheet compiled from the
    | token files, `export_path` the target of `registry:build`.
    |
    */

    'path' => resource_path('js/registry'),
    'css_output' => resource_path('css/registry.generated.css'),
    'export_path' => public_path('r'),
    'schema_path' => resource_path('schemas'),
    'stub_path' => base_path('stubs/registry'),

    /*
    |--------------------------------------------------------------------------
    | Public endpoints
    |--------------------------------------------------------------------------
    |
    | Seconds the `/r` responses may be cached. Always revalidated locally.
    |
    */

    'max_age' => (int) env('REGISTRY_MAX_AGE', 300),

    'lint' => [

        'cache_store' => env('REGISTRY_LINT_CACHE_STORE', 'file'),

        /*
        | Application UI, linted as the pseudo registry "app". Custom properties
        | declared in `app_stylesheets` count as tokens for that scope only.
        */
        'app_paths' => [resource_path('js/pages'), resource_path('js/components')],
        'app_stylesheets' => [resource_path('css/app-shell.css')],

        /*
        | Units that turn a number into a hard-coded design value. Percentages,
        | `fr`, viewport, container and line-height units stay allowed.
        */
        'forbidden_units' => ['px', 'rem', 'em', 'ms', 's', 'deg', 'rad', 'grad', 'turn', 'ch', 'ex', 'pt', 'pc', 'cm', 'mm', 'in'],

        /* Tailwind palette families (`bg-blue-500`). */
        'palette' => [
            'slate', 'gray', 'zinc', 'neutral', 'stone', 'mauve', 'olive', 'mist', 'taupe',
            'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky',
            'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose',
        ],

        /* CSS colour keywords. `transparent`, `current` and `inherit` are not colours of their own. */
        'named_colors' => [
            'black', 'white', 'gray', 'grey', 'silver', 'red', 'maroon', 'orange', 'yellow', 'gold', 'olive', 'lime',
            'green', 'teal', 'cyan', 'aqua', 'blue', 'navy', 'indigo', 'violet', 'purple', 'fuchsia', 'magenta',
            'pink', 'brown', 'tomato', 'crimson', 'salmon', 'coral', 'khaki', 'lavender', 'beige', 'ivory',
        ],

        /*
        | Custom properties set at runtime by the libraries components build on.
        | Exact names are preferred over broad prefixes (`toast-*`) because those
        | would also hide typos in component tokens such as `--toast-radius`.
        */
        'runtime_variables' => [
            'tw-*',
            'radix-*',
            // Base UI positioners and popups
            'anchor-width', 'anchor-height', 'available-width', 'available-height', 'transform-origin',
            'positioner-width', 'positioner-height', 'popup-width', 'popup-height',
            // Base UI accordion, collapsible, tabs, scroll area, dialog
            'accordion-panel-width', 'accordion-panel-height',
            'collapsible-panel-width', 'collapsible-panel-height',
            'active-tab-*', 'scroll-area-*', 'nested-dialogs', 'nested-drawers',
            // Base UI drawer
            'drawer-swipe-*', 'drawer-snap-point-offset', 'drawer-keyboard-inset',
            'drawer-height', 'drawer-frontmost-height',
            // Base UI toast
            'toast-swipe-*', 'toast-offset-y', 'toast-index', 'toast-height', 'toast-frontmost-height',
            // Shiki dual themes
            'shiki-light', 'shiki-light-*', 'shiki-dark', 'shiki-dark-*',
        ],

        /* Variables of the default Tailwind scale, always available. */
        'tailwind_variables' => [
            'spacing', 'spacing-*',
            'text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-[2-9]xl',
            'leading-tight', 'leading-snug', 'leading-normal', 'leading-relaxed', 'leading-loose',
            'tracking-tighter', 'tracking-tight', 'tracking-normal', 'tracking-wide', 'tracking-wider', 'tracking-widest',
            'container-[23]xs', 'container-xs', 'container-sm', 'container-md', 'container-lg', 'container-xl', 'container-[2-7]xl',
            'breakpoint-sm', 'breakpoint-md', 'breakpoint-lg', 'breakpoint-xl', 'breakpoint-2xl',
        ],

    ],

];
