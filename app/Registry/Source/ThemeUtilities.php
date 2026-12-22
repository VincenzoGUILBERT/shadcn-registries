<?php

declare(strict_types=1);

namespace App\Registry\Source;

/**
 * Maps Tailwind utilities to the theme variables they read: `rounded-t-md` → `radius-md`.
 */
final class ThemeUtilities
{
    /** Utilities accepting a colour, as a regular expression alternation. */
    public const string COLOR_ROOTS = 'bg|text|border(?:-[trblxyse]|-b[se])?|divide|outline|ring(?:-offset)?|inset-ring|shadow|inset-shadow|drop-shadow|text-shadow|fill|stroke|from|via|to|decoration|accent|caret|placeholder';

    private const array NAMESPACES = [
        'color' => self::COLOR_ROOTS,
        'radius' => 'rounded(?:-(?:[trblse]|[tb][lr]|[se][se]))?',
        'shadow' => 'shadow',
        'inset-shadow' => 'inset-shadow',
        'drop-shadow' => 'drop-shadow',
        'text-shadow' => 'text-shadow',
        'blur' => '(?:backdrop-)?blur',
        'ease' => 'ease',
        'animate' => 'animate',
        'font' => 'font',
        'font-weight' => 'font',
        'text' => 'text',
        'leading' => 'leading',
        'tracking' => 'tracking',
        'aspect' => 'aspect',
        'container' => '(?:min-|max-)?w|columns|basis',
        'spacing' => '-?(?:[pm][trblxyse]?|gap(?:-[xy])?|space-[xy]|(?:min-|max-)?[wh]|size|inset(?:-[xyse])?|top|right|bottom|left|start|end|basis|translate-[xy]|scroll-[pm][trblxyse]?|indent)',
    ];

    /**
     * @return list<string> candidate theme variables, without the leading `--`
     */
    public static function themeVariablesOf(string $utility): array
    {
        $base = strstr($utility, '/', true) ?: $utility;
        $variables = [];

        if (preg_match('/^[a-z][a-z0-9-]*$/', $base) !== 1) {
            return [];
        }

        foreach (self::NAMESPACES as $namespace => $roots) {
            // A greedy root may swallow part of the name, so every split is a candidate.
            if (preg_match("/^(?:{$roots})$/", $base) === 1) {
                $variables[] = $namespace;
            }

            for ($i = strpos($base, '-'); $i !== false; $i = strpos($base, '-', $i + 1)) {
                if (preg_match("/^(?:{$roots})$/", substr($base, 0, $i)) === 1) {
                    $variables[] = $namespace.'-'.substr($base, $i + 1);
                }
            }
        }

        return $variables;
    }
}
