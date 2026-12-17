import { rendersJsx } from '../ast.mjs'

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Branch between JSX with SwitchOn, Case and Default instead of ternaries and &&',
    },
    schema: [],
    messages: {
      branch:
        'Use `<SwitchOn>` with `<Case predicate={…}>` and `<Default>` for this branch (`shadcn add Script-Augur/ui-registry/switch-on`).',
    },
  },
  create(context) {
    return {
      /** @param {any} node */
      ConditionalExpression(node) {
        if (rendersJsx(node.consequent) || rendersJsx(node.alternate)) {
          context.report({ node, messageId: 'branch' })
        }
      },
      /** @param {any} node */
      LogicalExpression(node) {
        if (node.operator === '&&' && rendersJsx(node.right)) {
          context.report({ node, messageId: 'branch' })
        }
      },
    }
  },
}
