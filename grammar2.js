module.exports = grammar({
  name: 'decksh',

  extras: $ => [
    /\s/,
    $.comment,
  ],

  conflicts: $ => [
    [$._expression, $.command_statement],
    [$.function_call, $.command_statement]
  ],

  word: $ => $.identifier,

  rules: {
    // Top level
    source_file: $ => $.deck_block,

    // Blocks
    deck_block: $ => seq(
      'deck',
      repeat($._deck_item),
      'edeck'
    ),

    _deck_item: $ => choice(
      $.canvas_command,
      $.slide_block,
      $.comment
    ),

    slide_block: $ => seq(
      'slide',
      repeat($._expression), // Optional slide args (e.g. colors)
      repeat($._slide_item),
      'eslide'
    ),

    _slide_item: $ => choice(
      $.assignment,
      $.for_loop,
      $.if_block,
      $.list_block,
      $.data_block,
      $.command_statement,
      $.comment
    ),

    // Control Flow
    if_block: $ => seq(
      'if',
      field('condition', $._expression),
      field('consequence', repeat($._slide_item)),
      optional(seq(
        'else',
        field('alternative', repeat($._slide_item))
      )),
      'eif'
    ),

    for_loop: $ => seq(
      'for',
      field('initializer', $.assignment), // e.g., i=10
      field('limit', $._expression),      // e.g., 20
      optional(field('step', $._expression)), // e.g., 5
      field('body', repeat($._slide_item)),
      'efor'
    ),

    // Data Block
    data_block: $ => seq(
      'data',
      field('source', $.string),
      repeat($.data_entry),
      'edata'
    ),

    data_entry: $ => seq(
      $.identifier, // key
      $._expression // value
    ),

    // List Blocks (list, blist, nlist, clist)
    list_block: $ => seq(
      choice('list', 'blist', 'nlist', 'clist'),
      repeat($._expression), // list config args
      repeat($.list_item),
      'elist'
    ),

    list_item: $ => seq(
      'li',
      $._expression
    ),

    // Statements & Commands
    canvas_command: $ => seq(
      'canvas',
      $.number,
      $.number
    ),

    // Generic command: "line x y w h" or "ruler"
    command_statement: $ => seq(
      field('command', $.identifier),
      repeat($._expression)
    ),

    assignment: $ => seq(
      field('left', $.identifier),
      field('operator', choice('=', '+=', '-=', '*=', '/=', '%=')),
      field('right', $._expression)
    ),

    // Expressions
    _expression: $ => choice(
      $.identifier,
      $.number,
      $.string,
      $.tuple,
      $.binary_expression,
      $.function_call,
      $.parenthesized_expression
    ),

    parenthesized_expression: $ => seq(
      '(',
      $._expression,
      ')'
    ),

    // e.g., (20, 30) or (x, y)
    tuple: $ => seq(
      '(',
      $._expression,
      ',',
      $._expression,
      ')'
    ),

    binary_expression: $ => prec.left(1, seq(
      $._expression,
      choice('+', '-', '*', '/', '%', '>', '<', '>=', '<=', '==', '!='),
      $._expression
    )),

    // Function call inside an expression: "v = format fmt d"
    // "format" is the function, "fmt" and "d" are args
    function_call: $ => prec.right(seq(
      field('function', $.identifier),
      repeat1($._expression)
    )),

    // Primitives
    identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,

    number: $ => /-?\d+(\.\d+)?/,

    string: $ => /"[^"]*"/,

    comment: $ => token(seq('//', /.*/))
  }
});
