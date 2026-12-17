import { findVariable } from '../ast.mjs'

/** @typedef {import('estree').Node} Node */

const CLASS_FUNCTIONS = new Set(['cn', 'clsx', 'cx', 'classNames', 'twMerge'])

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Write Tailwind classes inline in className, not in separate strings; use cva for variants',
    },
    schema: [],
    messages: {
      detached:
        'Write these classes inline in `className`. If they are too long to read there, split out a smaller component; for variants, use `cva`.',
    },
  },
  create(context) {
    /** @param {Node} node */
    function check(node) {
      for (const candidate of classSources(node)) {
        const declaration = declarationOf(candidate)
        if (declaration)
          context.report({ node: candidate, messageId: 'detached' })
      }
    }

    /**
     * The variable declarator holding detached classes that `node` reads, if any.
     * @param {Node} node
     */
    function declarationOf(node) {
      if (node.type === 'Identifier') {
        const init = initOf(node, node.name)
        return init && isClassString(init) ? init : null
      }
      if (
        node.type === 'MemberExpression' &&
        node.object.type === 'Identifier'
      ) {
        const key = staticKey(node)
        if (key === null) return null
        const init = initOf(node, node.object.name)
        if (init?.type !== 'ObjectExpression') return null
        const property = init.properties.find(
          p =>
            p.type === 'Property' &&
            !p.computed &&
            ((p.key.type === 'Identifier' && p.key.name === key) ||
              (p.key.type === 'Literal' && p.key.value === key))
        )
        return property?.type === 'Property' && isClassString(property.value)
          ? init
          : null
      }
      return null
    }

    /**
     * @param {Node} node
     * @param {string} name
     */
    function initOf(node, name) {
      const definition = findVariable(context, node, name)?.defs[0]
      return definition?.type === 'Variable' ? definition.node.init : null
    }

    return {
      /** @param {any} node */
      JSXAttribute(node) {
        const name = node.name.name
        if (
          (name === 'className' || name === 'class') &&
          node.value?.type === 'JSXExpressionContainer'
        ) {
          check(node.value.expression)
        }
      },
    }
  },
}

/**
 * Expressions that end up as classes: the value itself, or the arguments of cn() and friends.
 * @param {Node} node
 * @returns {Node[]}
 */
function classSources(node) {
  switch (node.type) {
    case 'CallExpression':
      return isClassCall(node)
        ? node.arguments.flatMap(argument =>
            classSources(/** @type {Node} */ (argument))
          )
        : []
    case 'LogicalExpression':
      return [...classSources(node.left), ...classSources(node.right)]
    case 'ConditionalExpression':
      return [...classSources(node.consequent), ...classSources(node.alternate)]
    case 'ArrayExpression':
      return node.elements.flatMap(element =>
        element ? classSources(/** @type {Node} */ (element)) : []
      )
    case 'Identifier':
    case 'MemberExpression':
      return [node]
    default:
      return []
  }
}

/**
 * A string, template or cn() call: classes moved out of className. A cva() call is the allowed pattern.
 * @param {Node | null | undefined} node
 */
function isClassString(node) {
  if (!node) return false
  if (node.type === 'Literal') return typeof node.value === 'string'
  if (node.type === 'TemplateLiteral') return true
  return node.type === 'CallExpression' && isClassCall(node)
}

/** @param {import('estree').CallExpression} node */
function isClassCall(node) {
  return (
    node.callee.type === 'Identifier' && CLASS_FUNCTIONS.has(node.callee.name)
  )
}

/**
 * The property name a member read uses, when it is known: `a.b` or `a['b']`.
 * @param {import('estree').MemberExpression} node
 */
function staticKey(node) {
  if (!node.computed && node.property.type === 'Identifier')
    return node.property.name
  if (
    node.property.type === 'Literal' &&
    typeof node.property.value === 'string'
  ) {
    return node.property.value
  }
  return null
}
