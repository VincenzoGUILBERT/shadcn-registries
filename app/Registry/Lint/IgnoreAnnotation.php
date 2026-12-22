<?php

declare(strict_types=1);

namespace App\Registry\Lint;

use App\Registry\Source\SourceFile;
use App\Registry\Source\StringLiteral;

/**
 * `// token-lint-ignore no-raw-color -- <reason>`: the next string, and those starting on the same
 * line, hold text shown to the user, such as a code sample, and no design value.
 *
 * Only demos may say so, since they are never shipped, and only about rules that read values.
 */
final readonly class IgnoreAnnotation
{
    /** Rules a displayed text can break without being a design value. */
    public const array RULES = [
        'no-raw-color', 'no-arbitrary-literal', 'no-hardcoded-easing', 'no-hardcoded-duration', 'no-hardcoded-z-index',
    ];

    /** The formatter may push a long string below the statement it belongs to. */
    private const int REACH = 2;

    private function __construct(
        public string $rule,
        public string $reason,
        public string $text,
        public int $offset,
        /** Line of the strings it covers. */
        public ?int $target,
        /** Why the annotation is void. */
        public ?string $problem,
    ) {}

    /**
     * @return list<self>
     */
    public static function allIn(SourceFile $source, bool $allowed): array
    {
        preg_match_all('~(?://|/\*)\s*(token-lint-ignore\b[^\n]*)~', $source->content, $matches, PREG_OFFSET_CAPTURE);
        $annotations = [];

        foreach ($matches[1] as [$text, $offset]) {
            // Comments are blanked in the code and are no literals.
            if ($source->code()[$offset] !== ' '
                || array_any($source->literals(), static fn (StringLiteral $literal): bool => $offset >= $literal->offset && $offset < $literal->offset + strlen($literal->text))) {
                continue;
            }

            $text = rtrim((string) preg_replace('~\*/.*$~', '', $text));
            preg_match('/^token-lint-ignore\s+([\w-]+)(?:\s+--\s*(.*))?$/', $text, $parts);
            $rule = $parts[1] ?? '';
            $reason = trim($parts[2] ?? '');

            $annotations[] = new self($rule, $reason, $text, $offset, self::targetOf($offset, $source), match (true) {
                ! $allowed => 'only the demos of a registry may ignore a rule',
                ! in_array($rule, self::RULES, true) => 'it must name one of `'.implode('`, `', self::RULES).'`',
                $reason === '' => 'it must give a reason after `--`',
                default => null,
            });
        }

        return $annotations;
    }

    private static function targetOf(int $offset, SourceFile $source): ?int
    {
        $next = array_find($source->literals(), static fn (StringLiteral $literal): bool => $literal->offset > $offset);

        if ($next === null) {
            return null;
        }

        $line = $source->positionAt($next->offset)[0];

        return $line - $source->positionAt($offset)[0] <= self::REACH ? $line : null;
    }
}
