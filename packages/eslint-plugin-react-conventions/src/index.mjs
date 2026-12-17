import maxState from './rules/max-state.mjs'
import noDetachedClassNames from './rules/no-detached-class-names.mjs'
import noJsxMap from './rules/no-jsx-map.mjs'
import noInlineHandlerLogic from './rules/no-inline-handler-logic.mjs'
import noObjectState from './rules/no-object-state.mjs'
import noUseEffect from './rules/no-use-effect.mjs'
import preferSwitchOn from './rules/prefer-switch-on.mjs'
import stateSetterName from './rules/state-setter-name.mjs'

export default {
  meta: { name: '@script-augur/eslint-plugin-react-conventions' },
  rules: {
    'max-state': maxState,
    'no-detached-class-names': noDetachedClassNames,
    'no-jsx-map': noJsxMap,
    'no-inline-handler-logic': noInlineHandlerLogic,
    'no-object-state': noObjectState,
    'no-use-effect': noUseEffect,
    'prefer-switch-on': preferSwitchOn,
    'state-setter-name': stateSetterName,
  },
}
