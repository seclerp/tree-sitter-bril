# tree-sitter-bril

Tree-sitter grammar for the [Bril](https://capra.cs.cornell.edu/bril/) text
format, matching the syntax accepted by
[bril-frontend](https://github.com/ethanuppal/bril-lsp) (the parser behind
bril-lsp):

- functions: `@name(arg: type, ...): rettype { ... }` (no `define`)
- labels: `.name:` (dot-prefixed)
- value instructions: `v0: int = const 1;` (type optional)
- effect instructions: `br v0 .then .else;`
- imports: `from "path" import @f, @g as @h;`
- comments: `# ...`
- types: `int`, `bool`, `float`, `char`, `ptr<...>`

Deliberately more permissive than bril-frontend: newlines are whitespace,
and opcode spellings/argument arities are not enforced (bril-lsp reports
those as diagnostics). Types parse structurally, so variables named `int`
still parse.

## Test

```
npx tree-sitter-cli generate
npx tree-sitter-cli test
```

## License

MIT. The grammar encodes the syntax of bril-frontend (MPL-2.0); no code
from it is included.
