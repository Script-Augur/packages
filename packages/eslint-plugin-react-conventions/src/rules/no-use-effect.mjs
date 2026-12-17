import { isHookCall } from '../ast.mjs'

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Avoid useEffect; reach for Convex or TanStack Query instead',
    },
    schema: [],
    messages: {
      effect:
        'Avoid {{name}}. Load and change data with Convex queries and mutations or TanStack Query, and derive values during render. If an effect is truly needed, disable this rule on the line and say why.',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        for (const name of ['useEffect', 'useLayoutEffect']) {
          if (isHookCall(node, name))
            context.report({ node, messageId: 'effect', data: { name } })
        }
      },
    }
  },
}
