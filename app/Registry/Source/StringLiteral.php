<?php

declare(strict_types=1);

namespace App\Registry\Source;

/**
 * Content of a string or template literal, without its delimiters.
 */
final readonly class StringLiteral
{
    /**
     * Stands for each byte of a `${…}` interpolation so that offsets stay aligned with the source.
     */
    public const string PLACEHOLDER = "\x01";

    /**
     * @param  string  $text  raw text (escapes untouched)
     * @param  int  $offset  byte offset of the text in the source
     * @param  string  $context  the code leading to the literal, trimmed
     */
    public function __construct(
        public string $text,
        public int $offset,
        public string $context,
    ) {}

    public function isModuleSpecifier(): bool
    {
        return preg_match('/(?:^|[^\w$.])(?:from|import|import\s*\(|require\s*\()$/', $this->context) === 1;
    }

    /**
     * @return list<ClassToken>
     */
    public function classTokens(): array
    {
        preg_match_all('/\S+/', $this->text, $matches, PREG_OFFSET_CAPTURE);

        return array_map(
            fn (array $match): ClassToken => ClassToken::parse($match[0], $this->offset + $match[1]),
            $matches[0],
        );
    }
}
