/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Move multi-statement functions out of JSX props into named functions in the component body',
    },
    schema: [],
    messages: {
      inline:
        'Move this into a named function in the component body (after the return, with a short JSDoc) and pass it by name. Single-expression functions can stay inline.',
    },
  },
  create(context) {
    return {
      /** @param {any} node */
      JSXAttribute(node) {
        const expression =
          node.value?.type === 'JSXExpressionContainer'
            ? node.value.expression
            : null
        if (
          expression?.type !== 'ArrowFunctionExpression' &&
          expression?.type !== 'FunctionExpression'
        )
          return
        if (hasLogic(expression.body)) {
          context.report({ node: expression, messageId: 'inline' })
        }
      },
    }
  },
}

/**
 * True for a block with more than one statement, or with an `if`, loop or `try`.
 * A single expression stays inline even when Prettier wraps it over several lines.
 * @param {import('estree').Node} body
 */
function hasLogic(body) {
  if (body.type !== 'BlockStatement') return false
  if (body.body.length > 1) return true
  const [statement] = body.body
  return (
    statement !== undefined &&
    statement.type !== 'ExpressionStatement' &&
    statement.type !== 'ReturnStatement'
  )
}
