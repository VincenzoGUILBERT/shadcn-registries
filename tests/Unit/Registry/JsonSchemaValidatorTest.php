<?php

use App\Registry\Schema\JsonSchemaValidator;

function violations(string $schema, string $data): array
{
    return (new JsonSchemaValidator(json_decode($schema)))->validate(json_decode($data));
}

test('valid documents pass', function (string $schema, string $data) {
    expect(violations($schema, $data))->toBe([]);
})->with([
    ['{"type":"object"}', '{}'],
    ['{"type":["string","null"]}', 'null'],
    ['{"type":"integer"}', '3'],
    ['{"type":"array","items":{"type":"string"}}', '["a"]'],
    ['{"properties":{"a":{"type":"string"}},"additionalProperties":false}', '{"a":"b"}'],
    ['{"enum":["a","b"]}', '"b"'],
    ['{"pattern":"^a/"}', '"a/b"'],
    ['{"oneOf":[{"type":"string"},{"type":"number"}]}', '1'],
    ['{"if":{"properties":{"t":{"const":"x"}}},"then":{"required":["y"]},"else":{"required":["z"]}}', '{"t":"x","y":1}'],
    ['{"$ref":"#/definitions/a","definitions":{"a":{"type":"object","additionalProperties":{"$ref":"#/definitions/a"}}}}', '{"b":{"c":{}}}'],
]);

test('invalid documents are reported with their path', function (string $schema, string $data, string $message) {
    expect(violations($schema, $data))->toBe([$message]);
})->with([
    ['{"type":"object"}', '[]', '$: must be of type object.'],
    ['{"type":"array","items":{"type":"string"}}', '["a",1]', '$[1]: must be of type string.'],
    ['{"required":["a"]}', '{}', '$: is missing `a`.'],
    ['{"properties":{"a":false}}', '{"a":1}', '$.a: is not allowed.'],
    ['{"additionalProperties":false}', '{"a":1}', '$.a: is not allowed.'],
    ['{"enum":["1"]}', '1', '$: must be one of ["1"].'],
    ['{"const":"a"}', '"b"', '$: must be "a".'],
    ['{"pattern":"^a$"}', '"b"', '$: must match ^a$.'],
    ['{"not":{"type":"string"}}', '"a"', '$: matches a forbidden schema.'],
    ['{"anyOf":[{"type":"string"},{"type":"null"}]}', '1', '$: must match at least one of the allowed schemas.'],
    ['{"oneOf":[{"type":"number"},{"type":"integer"}]}', '1', '$: must match exactly one of the allowed schemas.'],
    ['{"allOf":[{"required":["a"]}]}', '{}', '$: is missing `a`.'],
    ['{"if":{"properties":{"t":{"const":"x"}}},"then":{"required":["y"]},"else":{"required":["z"]}}', '{"t":"b"}', '$: is missing `z`.'],
]);
