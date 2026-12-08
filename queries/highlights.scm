;; Tree-sitter highlight queries for Bril.
;;
;; In the zed-bril extension this file lives at languages/bril/highlights.scm;
;; here it also works with `tree-sitter highlight` from the grammar repo.

(comment) @comment

; imports
"from" @keyword
"import" @keyword
"as" @keyword
(string) @string

; @name everywhere: definitions, call targets, import lists
(function_name) @function

; .name in label definitions and branch targets
(label) @label

; parameters and value destinations
(parameter
  name: (identifier) @variable.parameter)

(value_instruction
  dest: (identifier) @variable)

; types in annotation position (both plain and ptr<...>)
(type
  (identifier) @type.builtin)

(pointer_type
  base: (identifier) @type.builtin)

; literals
(integer) @number
(float) @number
(character) @character
(boolean) @boolean

; opcodes: color only known spellings so a typo stays plain and the
; bril-lsp diagnostic is the only signal for it
(value_instruction
  opcode: (identifier) @keyword
  (#match? @keyword "^(const|add|mul|sub|div|eq|lt|gt|le|ge|not|and|or|call|id|get|fadd|fmul|fsub|fdiv|feq|flt|fle|fgt|fge|alloc|load|ptradd|ceq|clt|cle|cgt|cge|char2int|int2char)$"))

(effect_instruction
  opcode: (identifier) @keyword
  (#match? @keyword "^(jmp|br|call|ret|print|nop|set|store|free)$"))

; punctuation and operators
";" @punctuation.delimiter
":" @punctuation.delimiter
"," @punctuation.delimiter
"=" @operator
"<" @punctuation.bracket
">" @punctuation.bracket
"(" @punctuation.bracket
")" @punctuation.bracket
"{" @punctuation.bracket
"}" @punctuation.bracket
