/** @typedef {import('estree').Node} Node */

/**
 * True for `name(…)` and `React.name(…)`.
 * @param {Node} node
 * @param {string} name
 */
export function isHookCall(node, name) {
  if (node.type !== 'CallExpression') return false
  const callee = node.callee
  if (callee.type === 'Identifier') return callee.name === name
  return (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.object.type === 'Identifier' &&
    callee.object.name === 'React' &&
    callee.property.type === 'Identifier' &&
    callee.property.name === name
  )
}

/**
 * @param {Node | null | undefined} node
 */
export function isJsx(node) {
  // @ts-expect-error JSX nodes aren't in estree's types
  return node?.type === 'JSXElement' || node?.type === 'JSXFragment'
}

/**
 * JSX, or a `?:` / `&&` / `||` / `??` that renders JSX in a branch.
 * @param {Node | null | undefined} node
 * @returns {boolean}
 */
export function rendersJsx(node) {
  if (!node) return false
  if (node.type === 'ConditionalExpression') {
    return rendersJsx(node.consequent) || rendersJsx(node.alternate)
  }
  if (node.type === 'LogicalExpression') {
    return rendersJsx(node.left) || rendersJsx(node.right)
  }
  return isJsx(node)
}

/**
 * True when a function returns JSX: an expression body, or any `return <…/>` in its own body.
 * @param {Node} fn
 */
export function returnsJsx(fn) {
  if (fn.type !== 'ArrowFunctionExpression' && fn.type !== 'FunctionExpression')
    return false
  return returnedValues(fn).some(rendersJsx)
}

/**
 * Every value a function returns, including from nested `if` and loops, but not from nested functions.
 * @param {Node} fn
 * @returns {Node[]}
 */
export function returnedValues(fn) {
  if (fn.type !== 'ArrowFunctionExpression' && fn.type !== 'FunctionExpression')
    return []
  if (fn.body.type !== 'BlockStatement') return [fn.body]
  /** @type {Node[]} */
  const values = []
  /** @param {any} node */
  function visit(node) {
    if (!node || typeof node.type !== 'string') return
    if (FUNCTION_TYPES.has(node.type)) return
    if (node.type === 'ReturnStatement') {
      if (node.argument) values.push(node.argument)
      return
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'parent') continue
      if (Array.isArray(value)) value.forEach(visit)
      else if (value && typeof value === 'object') visit(value)
    }
  }
  fn.body.body.forEach(visit)
  return values
}

const FUNCTION_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
])

/**
 * The variable `name` refers to at `node`, searching outward through scopes.
 * @param {import('eslint').Rule.RuleContext} context
 * @param {Node} node
 * @param {string} name
 */
export function findVariable(context, node, name) {
  /** @type {import('eslint').Scope.Scope | null} */
  let scope = context.sourceCode.getScope(node)
  while (scope) {
    const variable = scope.set.get(name)
    if (variable) return variable
    scope = scope.upper
  }
  return null
}
