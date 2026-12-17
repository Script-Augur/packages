import { isHookCall, returnedValues } from '../ast.mjs'

/** @typedef {import('estree').Node} Node */

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Keep objects out of useState: changing one property re-renders every consumer',
    },
    schema: [],
    messages: {
      objectState:
        'Split this object into one useState per value (arrays are fine). Changing one property re-renders everything that reads any of them.',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (!isHookCall(node, 'useState')) return
        // @ts-expect-error typescript-eslint adds typeArguments
        const typeArgument = (node.typeArguments ?? node.typeParameters)
          ?.params?.[0]
        if (isObjectValue(node.arguments[0]) || isObjectType(typeArgument)) {
          context.report({ node, messageId: 'objectState' })
        }
      },
    }
  },
}

/**
 * An object literal, possibly cast or returned from a lazy initializer.
 * @param {Node | undefined} node
 * @returns {boolean}
 */
function isObjectValue(node) {
  if (!node) return false
  // @ts-expect-error TS expression nodes aren't in estree's types
  if (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression') {
    // @ts-expect-error see above
    return isObjectValue(node.expression)
  }
  if (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionExpression'
  ) {
    return returnedValues(node).some(isObjectValue)
  }
  if (node.type === 'ConditionalExpression') {
    return isObjectValue(node.consequent) || isObjectValue(node.alternate)
  }
  return node.type === 'ObjectExpression'
}

/**
 * `{ … }` or `Record<…>`, alone or in a union such as `{ … } | null`.
 * @param {any} type
 * @returns {boolean}
 */
function isObjectType(type) {
  if (!type) return false
  if (type.type === 'TSUnionType') return type.types.some(isObjectType)
  if (type.type === 'TSTypeLiteral') return true
  return (
    type.type === 'TSTypeReference' &&
    type.typeName.type === 'Identifier' &&
    type.typeName.name === 'Record'
  )
}
