import { findVariable, isHookCall } from '../ast.mjs'

/** Parents where renaming an identifier would also change a public name. */
const UNSAFE_PARENTS = new Set([
  'ExportSpecifier',
  'AssignmentPattern',
  'ObjectPattern',
])

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Name useState setters `<state>Assign`, so renaming state changes one word per line',
    },
    fixable: 'code',
    schema: [],
    messages: {
      rename: 'Name this setter `{{expected}}` to match `{{state}}`.',
    },
  },
  create(context) {
    /**
     * True when renaming every reference to `expected` keeps each one bound to the setter.
     * @param {import('eslint').Scope.Variable} variable
     * @param {string} expected
     * @param {any} declarator
     */
    function canRename(variable, expected, declarator) {
      // `export const [count, setCount] = …` makes the setter's name public.
      if (declarator.parent?.parent?.type === 'ExportNamedDeclaration')
        return false
      const unresolved =
        context.sourceCode.scopeManager?.globalScope?.through ?? []
      if (unresolved.some(reference => reference.identifier.name === expected))
        return false
      return variable.references.every(reference => {
        const identifier = reference.identifier
        // @ts-expect-error parent is set by ESLint
        const parent = identifier.parent
        if (UNSAFE_PARENTS.has(parent?.type)) return false
        if (
          parent?.type === 'Property' &&
          parent.parent?.type === 'ObjectPattern'
        )
          return false
        return findVariable(context, identifier, expected) === null
      })
    }

    return {
      VariableDeclarator(node) {
        if (!node.init || !isHookCall(node.init, 'useState')) return
        if (node.id.type !== 'ArrayPattern') return
        const [state, setter] = node.id.elements
        if (state?.type !== 'Identifier' || setter?.type !== 'Identifier')
          return

        const expected = `${state.name}Assign`
        if (setter.name === expected) return

        const variable = context.sourceCode
          .getDeclaredVariables(node)
          .find(v => v.name === setter.name)

        context.report({
          node: setter,
          messageId: 'rename',
          data: { expected, state: state.name },
          fix:
            variable && canRename(variable, expected, node)
              ? fixer => {
                  const identifiers = new Set([
                    setter,
                    ...variable.references.map(
                      reference => reference.identifier
                    ),
                  ])
                  return [...identifiers].map(identifier => {
                    // @ts-expect-error parent is set by ESLint
                    const parent = identifier.parent
                    if (
                      parent?.type === 'Property' &&
                      parent.shorthand &&
                      parent.value === identifier
                    ) {
                      return fixer.replaceText(
                        parent,
                        `${setter.name}: ${expected}`
                      )
                    }
                    return fixer.replaceText(identifier, expected)
                  })
                }
              : null,
        })
      },
    }
  },
}
