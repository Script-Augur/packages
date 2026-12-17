import { isHookCall } from '../ast.mjs'

const FUNCTIONS = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
])

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Limit useState calls per component, so unrelated state moves into smaller components',
    },
    schema: [
      {
        type: 'object',
        properties: { max: { type: 'integer', minimum: 1 } },
        additionalProperties: false,
      },
    ],
    messages: {
      tooMany:
        'This component has {{count}} useState calls (max {{max}}). Move state that belongs together into smaller components, next to where it is used.',
    },
  },
  create(context) {
    const max = context.options[0]?.max ?? 4
    /** @type {Map<import('estree').Node, number>} */
    const counts = new Map()

    /** @param {import('estree').Node} node */
    function exit(node) {
      const count = counts.get(node) ?? 0
      if (count > max)
        context.report({
          node,
          messageId: 'tooMany',
          data: { count: String(count), max: String(max) },
        })
    }

    return {
      CallExpression(node) {
        if (!isHookCall(node, 'useState')) return
        const component = context.sourceCode
          .getAncestors(node)
          .findLast(ancestor => FUNCTIONS.has(ancestor.type))
        if (component && !isCustomHook(component)) {
          counts.set(component, (counts.get(component) ?? 0) + 1)
        }
      },
      'FunctionDeclaration:exit': exit,
      'FunctionExpression:exit': exit,
      'ArrowFunctionExpression:exit': exit,
    }
  },
}

/**
 * Custom hooks (`useFilters`) hold state for others, so the per-component limit skips them.
 * @param {any} fn
 */
function isCustomHook(fn) {
  const name =
    fn.id?.name ??
    (fn.parent?.type === 'VariableDeclarator' ? fn.parent.id.name : undefined)
  return typeof name === 'string' && /^use[A-Z0-9]/.test(name)
}
