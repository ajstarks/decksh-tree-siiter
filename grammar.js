module.exports = grammar({
  name: 'decksh',

  extras: $ => [
    $.comment,
    /\s+/ // Ignore whitespace
  ],

  // Conflicts:
  // We removed the '_expression', 'call' conflict because the parser resolved it itself.
  conflicts: $ => [
    // [$._expression, $.call], // REMOVED: Parser resolves this due to precedence (call: prec 4 vs expr: implicit 0)
  ],

  rules: {
    // --- Top Level ---
    source_file: $ => $.deck_block,

    deck_block: $ => seq(
      'deck',
      optional($.canvas_setting),
      repeat($.slide_block),
      'edeck'
    ),

    canvas_setting: $ => seq(
      'canvas',
      $.number, // width
      $.number  // height
    ),

    // --- Slides ---
    slide_block: $ => seq(
      'slide',
      // Slide arguments are expressions, given the LOWEST precedence (-1)
      repeat(prec(-1, $._expression)),
      // Statements are given precedence (1) to win over slide arguments
      repeat($._statement),
      'eslide'
    ),

    // --- Statements ---
    _statement: $ => prec(1, choice(
      $.assignment,
      $.compound_assignment,
      $.if_statement,
      $.for_loop,
      $.data_block,
      $.list_block,
      $.call // Command calls (e.g., text "hi" x y)
    )),

    // --- Control Flow ---
    if_statement: $ => seq(
      'if',
      $._expression,
      repeat($._statement),
      optional(seq(
        'else',
        repeat($._statement)
      )),
      'eif'
    ),

    for_loop: $ => seq(
      'for',
      field('variable', $.identifier),
      '=',
      field('start', $._expression),
      field('end', $._expression),
      optional(field('step', $._expression)),
      repeat($._statement),
      'efor'
    ),

    // --- Data & Lists ---
    data_block: $ => seq(
      'data',
      $.string,
      repeat($.data_item),
      'edata'
    ),

    data_item: $ => seq(
      $.identifier,
      $._expression
    ),

    list_block: $ => seq(
      choice('list', 'blist', 'nlist', 'clist'),
      repeat($._expression),
      repeat($.list_item),
      'elist'
    ),

    list_item: $ => seq(
      'li',
      $._expression
    ),

    // --- Assignments ---
    assignment: $ => prec.right(5, seq(
      field('variable', $.identifier),
      '=',
      field('value', $._expression)
    )),

    compound_assignment: $ => prec.right(5, seq(
      field('variable', $.identifier),
      choice('+=', '-=', '*=', '/='),
      field('value', $._expression)
    )),

    // --- Expressions ---
    _expression: $ => choice(
      $.binary_expression,
      $.tuple,
      $.call,
      $.unary_expression,
      $.identifier,
      $.number,
      $.string,
      $.parenthesized_expression
    ),

    // Unified rule for calls (functions and commands)
    call: $ => prec.right(4, seq(
      field('function', $.identifier),
      repeat1($._expression)
    )),

    parenthesized_expression: $ => seq(
      '(',
      $._expression,
      ')'
    ),

    // Matches: (20,30) or (x, y)
    tuple: $ => seq(
      '(',
      $._expression,
      ',',
      $._expression,
      ')'
    ),

    binary_expression: $ => choice(
      // 1. Comparison operators (Lowest precedence for math expressions)
      prec.left(1, seq($._expression, choice('>', '<', '>=', '<=', '==', '!='), $._expression)),
      // 2. Addition and Subtraction
      prec.left(2, seq($._expression, choice('+', '-'), $._expression)),
      // 3. Multiplication, Division, Modulo (Highest precedence for binary math)
      prec.left(3, seq($._expression, choice('*', '/', '%'), $._expression))
    ),

    unary_expression: $ => prec(6, seq(
      '-',
      $._expression
    )),

    // --- Primitives ---
    identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,
    number: $ => /\d+(\.\d+)?/,
    string: $ => /"[^"]*"/,
    comment: $ => token(seq('//', /.*/)),
  }
});
