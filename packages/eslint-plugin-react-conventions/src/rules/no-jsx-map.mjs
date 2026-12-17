import { isJsx, returnsJsx } from '../ast.mjs'

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Render lists from a component of their own, whose only job is the list',
    },
    schema: [],
    messages: {
      map: 'Move this list into its own component that returns only the list, and render that here.',
    },
  },
  create(context) {
    return {
      /** @param {any} node */
      CallExpression(node) {
        const callee = node.callee
        if (callee.type !== 'MemberExpression' || callee.computed) return
        if (
          callee.property.name !== 'map' &&
          callee.property.name !== 'flatMap'
        )
          return
        if (!node.arguments[0] || !returnsJsx(node.arguments[0])) return

        const container = renderedContainer(node)
        if (!container) return
        if (isWholeComponent(container)) return

        context.report({ node, messageId: 'map' })
      },
    }
  },
}

/**
 * True when the list is all the component renders: `return <ul>{items.map(…)}</ul>`.
 * @param {any} container
 */
function isWholeComponent(container) {
  const element = container.parent
  if (!isJsx(element)) return false
  const children = element.children.filter(
    /** @param {any} child */ child =>
      !(child.type === 'JSXText' && child.value.trim() === '') &&
      !(
        child.type === 'JSXExpressionContainer' &&
        child.expression.type === 'JSXEmptyExpression'
      )
  )
  if (children.length !== 1) return false
  const parent = element.parent
  return (
    parent?.type === 'ReturnStatement' ||
    (parent?.type === 'ArrowFunctionExpression' && parent.body === element)
  )
}

/**
 * The JSX container a list renders into, through `?.`, `&&` and `?:`: `{ready && items.map(…)}`.
 * @param {any} node
 */
function renderedContainer(node) {
  let current = node
  while (
    current.parent?.type === 'ChainExpression' ||
    current.parent?.type === 'LogicalExpression' ||
    (current.parent?.type === 'ConditionalExpression' &&
      current.parent.test !== current)
  ) {
    current = current.parent
  }
  return current.parent?.type === 'JSXExpressionContainer'
    ? current.parent
    : null
}
