<?php

declare(strict_types=1);

namespace App\Registry\Source;

/**
 * Extracts the string and template literals of a TS/TSX source.
 *
 * This is not a parser: it only knows enough of the grammar to tell strings from
 * comments, regular expressions and apostrophes in JSX text.
 */
final class SourceLexer
{
    private const string KEYWORDS_BEFORE_STRING = '/(?:^|[^\w$.])(?:return|from|import|export|case|typeof|in|of|default|else|await|yield|void|new|as|extends|throw)$/';

    private readonly int $length;

    /** @var list<StringLiteral> */
    private array $literals = [];

    /** Source where comments and string contents are blanked, with unchanged offsets. */
    private string $code;

    private function __construct(private readonly string $source)
    {
        $this->length = strlen($source);
        $this->code = $source;
    }

    /**
     * @return array{literals: list<StringLiteral>, code: string}
     */
    public static function tokenize(string $source): array
    {
        $lexer = new self($source);
        $lexer->scanCode(0, false);
        $literals = $lexer->literals;

        usort($literals, static fn (StringLiteral $a, StringLiteral $b): int => $a->offset <=> $b->offset);

        return ['literals' => $literals, 'code' => $lexer->code];
    }

    /**
     * @param  bool  $interpolation  stop at the `}` closing a `${…}`
     * @return int offset of that brace, or the end of the source
     */
    private function scanCode(int $i, bool $interpolation): int
    {
        $depth = 0;

        while (true) {
            $i += strcspn($this->source, "'\"`/{}", $i);

            if ($i >= $this->length) {
                return $this->length;
            }

            $character = $this->source[$i];

            if ($character === '}' && $interpolation && $depth === 0) {
                return $i;
            }

            $depth += match ($character) {
                '{' => 1,
                '}' => -1,
                default => 0,
            };

            $i = match ($character) {
                '/' => $this->scanSlash($i),
                '`' => $this->scanTemplate($i),
                "'", '"' => $this->scanString($i),
                default => $i + 1,
            };
        }
    }

    private function scanSlash(int $i): int
    {
        $next = $this->source[$i + 1] ?? '';
        $previous = $i > 0 ? $this->source[$i - 1] : '';

        // `://` is a URL in JSX text, not a comment.
        if ($next === '/' && $previous !== ':') {
            return $this->blank($i, $i + strcspn($this->source, "\n", $i));
        }

        if ($next === '*') {
            $end = strpos($this->source, '*/', $i + 2);

            return $this->blank($i, $end === false ? $this->length : $end + 2);
        }

        $isRegex = preg_match('/(?:[(,=:\[!&|?;]|\breturn)$/', $this->contextBefore($i)) === 1
            && preg_match('~\G/(?:[^/\\\\\[\n]|\\\\.|\[(?:[^\]\\\\\n]|\\\\.)*\])+/[a-z]*~', $this->source, $match, 0, $i) === 1;

        return $isRegex ? $this->blank($i, $i + strlen($match[0])) : $i + 1;
    }

    private function scanString(int $i): int
    {
        $previous = $i > 0 ? $this->source[$i - 1] : '';
        $context = $this->contextBefore($i);

        // An apostrophe glued to a word is JSX text ("Don't"), unless that word is a keyword.
        if (preg_match('/[\w$]/', $previous) === 1 && preg_match(self::KEYWORDS_BEFORE_STRING, $context) !== 1) {
            return $i + 1;
        }

        $quote = $this->source[$i];
        $isJsxAttribute = str_ends_with($context, '=');

        for ($end = $i + 1; $end < $this->length; $end++) {
            $end += strcspn($this->source, "\\\n{$quote}", $end);
            $character = $this->source[$end] ?? '';

            if ($character === $quote) {
                $this->literals[] = new StringLiteral(substr($this->source, $i + 1, $end - $i - 1), $i + 1, $context);
                $this->blank($i + 1, $end);

                return $end + 1;
            }

            if ($character === '\\') {
                $end++;
            } elseif (! $isJsxAttribute) {
                break;
            }
        }

        return $i + 1;
    }

    private function scanTemplate(int $i): int
    {
        $context = $this->contextBefore($i);
        $text = '';
        $position = $i + 1;

        while ($position < $this->length) {
            $chunk = strcspn($this->source, '`\\$', $position);
            $text .= substr($this->source, $position, $chunk);
            $this->blank($position, $position + $chunk);
            $position += $chunk;
            $character = $this->source[$position] ?? '';

            if ($character === '`') {
                $this->literals[] = new StringLiteral($text, $i + 1, $context);

                return $position + 1;
            }

            if ($character === '$' && ($this->source[$position + 1] ?? '') === '{') {
                $end = min($this->scanCode($position + 2, true) + 1, $this->length);
                $text .= str_repeat(StringLiteral::PLACEHOLDER, $end - $position);
                $this->code[$position + 1] = ' ';
                $this->code[$end - 1] = ' ';
                $position = $end;

                continue;
            }

            $width = $character === '\\' ? 2 : 1;
            $text .= substr($this->source, $position, $width);
            $this->blank($position, min($position + $width, $this->length));
            $position += $width;
        }

        return $this->length;
    }

    private function contextBefore(int $i): string
    {
        $from = max(0, $i - 60);

        return rtrim(substr($this->code, $from, $i - $from));
    }

    private function blank(int $from, int $to): int
    {
        for ($i = $from; $i < $to; $i++) {
            if ($this->code[$i] !== "\n") {
                $this->code[$i] = ' ';
            }
        }

        return $to;
    }
}
