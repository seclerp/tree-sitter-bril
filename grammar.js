/**
 * Tree-sitter grammar for the Bril text format.
 *
 * Mirrors the syntax accepted by bril-frontend (github.com/ethanuppal/bril-lsp),
 * the parser behind bril-lsp, which this grammar is designed to accompany:
 *
 *   - functions:     @name(arg: type, ...): rettype { ... }   (no `define`)
 *   - labels:        .name:                                  (dot-prefixed)
 *   - value inst:    v0: int = const 1;                      (type optional)
 *   - effect inst:   br v0 .then .else;
 *   - imports:       from "path" import @f, @g as @h;
 *   - comments:      # ...
 *
 * Deliberately more permissive than bril-frontend in three ways, on purpose:
 *   1. Newlines are plain whitespace — the frontend terminates every
 *      statement with one; here, `;` and the label `:` do all the work.
 *   2. Opcode spellings and argument arities are not enforced. A wrong
 *      opcode still parses as an identifier; bril-lsp flags it as a
 *      diagnostic, which is the right layer for that check.
 *   3. `true`/`false` are literals, not usable variable names. The frontend
 *      accepts them as variable names (an oddity of its keyword handling).
 *
 * Types are parsed structurally (identifier or `ptr<...>`) rather than as
 * keywords, so variables named `int` etc. keep parsing — bril-lsp decides
 * whether a type name is real.
 */
module.exports = grammar({
  name: 'bril',

  extras: $ => [/\s/, $.comment],

  word: $ => $.identifier,

  rules: {
    program: $ => repeat(choice($.import, $.function)),

    // from "path" import @f, @g as @h;
    import: $ => seq(
      'from',
      field('path', $.string),
      'import',
      commaSep1($.imported_function),
      ';',
    ),

    imported_function: $ => seq(
      field('name', $.function_name),
      optional(seq('as', field('alias', $.function_name))),
    ),

    // @name(arg: type, ...): rettype { ... }
    function: $ => seq(
      field('name', $.function_name),
      optional($.parameters),
      optional(seq(':', field('return_type', $.type))),
      field('body', $.block),
    ),

    parameters: $ => seq('(', commaSep($.parameter), ')'),

    parameter: $ => seq(
      field('name', $.identifier),
      ':',
      field('type', $.type),
    ),

    block: $ => seq(
      '{',
      repeat(choice($.label_definition, $.instruction)),
      '}',
    ),

    label_definition: $ => seq(
      field('name', $.label),
      ':',
    ),

    instruction: $ => choice($.value_instruction, $.effect_instruction),

    // v0: int = const 1;   |   v1 = add v0 v0;
    value_instruction: $ => seq(
      field('dest', $.identifier),
      optional(seq(':', field('type', $.type))),
      '=',
      field('opcode', $.identifier),
      repeat(field('arg', $._argument)),
      ';',
    ),

    // print v2;   |   br v0 .then .else;   |   ret;
    effect_instruction: $ => seq(
      field('opcode', $.identifier),
      repeat(field('arg', $._argument)),
      ';',
    ),

    _argument: $ => choice(
      $.function_name, // call @f ...
      $.label, // jmp .loop
      $.identifier, // ordinary variable (may contain dots: v.field)
      $.literal, // const 1; const 'a'; const true;
    ),

    type: $ => choice($.pointer_type, $.identifier),

    // ptr<int>, ptr<ptr<float>>, ...
    pointer_type: $ => seq(
      field('base', $.identifier), // `ptr`
      '<',
      field('inner', $.type),
      '>',
    ),

    literal: $ => choice($.integer, $.float, $.character, $.boolean),

    boolean: $ => choice('true', 'false'),

    identifier: $ => /[\p{L}_][\p{L}\p{N}_.]*/,
    label: $ => /\.[\p{L}_][\p{L}\p{N}_.]*/,
    function_name: $ => /@[\p{L}_][\p{L}\p{N}_]*/,

    string: $ => /"(?:[^"\\]|\\")*"/,
    integer: $ => /-?[0-9]+/,
    float: $ => /-?[0-9]*\.[0-9]+/,
    character: $ => /'.'/,
    comment: $ => /#[^\n]*/,
  },
});

function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)));
}

function commaSep(rule) {
  return optional(commaSep1(rule));
}
