<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Claude API
    |--------------------------------------------------------------------------
    |
    | The studio only runs in the local environment. Timeouts are in seconds;
    | `idle_timeout` is the longest silence accepted between two stream events.
    |
    */

    'anthropic' => [
        'key' => env('ANTHROPIC_API_KEY'),
        'base_url' => env('ANTHROPIC_BASE_URL', 'https://api.anthropic.com'),
        'version' => '2026-10-21',
        'connect_timeout' => 10,
        'idle_timeout' => 120,
        'max_retries' => 2,
    ],

    /*
    |--------------------------------------------------------------------------
    | Models
    |--------------------------------------------------------------------------
    |
    | Models offered by the studio. `fallback` retries a request declined by a
    | safety classifier on the model Anthropic recommends, `updates` returns the
    | notes written between tool calls. Haiku supports neither.
    |
    */

    'default_model' => env('STUDIO_MODEL') ?: 'claude-opus-5-6',

    'models' => [
        'claude-opus-5-6' => [
            'label' => 'Opus 5.6',
            'description' => 'Best results on composed or interactive components',
            'fallback' => true,
            'updates' => true,
        ],
        'claude-sonnet-5-6' => [
            'label' => 'Sonnet 5.6',
            'description' => 'Good results for half the price',
            'fallback' => true,
            'updates' => true,
        ],
        'claude-haiku-5-5' => [
            'label' => 'Haiku 5.5',
            'description' => 'Quick drafts of simple components',
            'fallback' => false,
            'updates' => false,
        ],
    ],

    'effort' => env('STUDIO_EFFORT', 'medium'),

    /*
    |--------------------------------------------------------------------------
    | Limits
    |--------------------------------------------------------------------------
    |
    | `max_tokens` caps one response, thinking included. `max_requests` and
    | `max_output_tokens` cap everything one message of the user can trigger,
    | repair rounds included.
    |
    */

    'max_tokens' => 128_000,
    'max_requests' => 40,
    'max_output_tokens' => 250_000,
    'max_repairs' => (int) env('STUDIO_MAX_REPAIRS', 3),

    /*
    |--------------------------------------------------------------------------
    | Prompt and validation
    |--------------------------------------------------------------------------
    |
    | `conventions` is the documentation on tokens, shared with human authors.
    | `example` is the item shown to Claude as a finished component.
    | `packages` are the npm packages a generated component may import.
    |
    */

    'prompt_path' => resource_path('prompts/studio'),
    'conventions' => base_path('docs/token-conventions.md'),
    'example' => 'base/card',

    'packages' => [
        'react', '@base-ui/react', 'class-variance-authority', 'cn', 'lucide-react', 'date-fns',
        'cmdk', 'embla-carousel-react', 'input-otp', 'react-day-picker', 'react-resizable-panels', 'recharts',
    ],

    'typecheck' => [
        // Outside the project: Vite reloads the page when a tsconfig.json changes in it.
        'path' => sys_get_temp_dir().'/registry-forge-studio',
        'timeout' => 120,
    ],

];
