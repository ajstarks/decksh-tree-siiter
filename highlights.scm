;; --------------------------------------------------------------------------
;; Keywords & Structure (@keyword, @keyword.module, @repeat, @conditional)
;; --------------------------------------------------------------------------

;; Module/Structural Keywords (Deck/Slide boundaries)
(deck_block 
    (deck) @keyword.module
    (edeck) @keyword.module)
(slide_block 
    (slide) @keyword.module
    (eslide) @keyword.module)
(canvas_setting 
    (canvas) @keyword.module)

;; Control Flow Keywords
(if_statement 
    (if) @conditional
    (else) @conditional
    (eif) @conditional)
(for_loop 
    (for) @repeat.directive
    (efor) @repeat.directive)

;; Data Block Keywords
(data_block 
    (data) @keyword
    (edata) @keyword)

;; List Block Keywords
(list_block 
    ("list") @keyword
    ("blist") @keyword
    ("nlist") @keyword
    ("clist") @keyword
    (elist) @keyword)
(list_item
    (li) @keyword)


;; --------------------------------------------------------------------------
;; Identifiers & Variables (@variable, @field, @constant)
;; --------------------------------------------------------------------------

;; Variable usage (generic identifier within an expression context)
(identifier) @variable

;; Assignment targets
(assignment 
    variable: (identifier) @variable.declaration)
(compound_assignment 
    variable: (identifier) @variable.declaration)
(data_item 
    (identifier) @variable.declaration)
(for_loop 
    variable: (identifier) @variable.declaration)


;; --------------------------------------------------------------------------
;; Function/Command Calls (@function, @keyword.operator)
;; --------------------------------------------------------------------------

;; All commands and function calls are represented by the `call` node.
;; We specifically highlight the function name (the first identifier in the call).
(call 
    function: (identifier) @function)

;; Highlight specific commands as operator/keyword based on usage:
(call 
    function: (identifier) 
    (#eq? @function "format") @keyword.operator)
(call 
    function: (identifier) 
    (#eq? @function "vmap") @keyword.operator)
(call 
    function: (identifier) 
    (#eq? @function "dump") @keyword.operator)
(call 
    function: (identifier) 
    (#eq? @function "import") @keyword.module)
(call 
    function: (identifier) 
    (#eq? @function "include") @keyword.module)
(call 
    function: (identifier) 
    (#eq? @function "def") @keyword.module)
(call 
    function: (identifier) 
    (#eq? @function "edef") @keyword.module)

;; --------------------------------------------------------------------------
;; Literals & Data (@string, @number, @comment)
;; --------------------------------------------------------------------------

(string) @string
(number) @number
(comment) @comment

;; --------------------------------------------------------------------------
;; Operators & Punctuation (@operator, @punctuation)
;; --------------------------------------------------------------------------

;; Arithmetic and comparison operators
[ "+" "-" "*" "/" "%" ] @operator
[ ">" "<" ">=" "<=" "==" "!=" ] @operator
[ "=" "+=" "-=" "*=" "/=" ] @operator

;; Parentheses and tuple punctuation
[ "(" ")" ] @punctuation.bracket
[ "," ] @punctuation.delimiter