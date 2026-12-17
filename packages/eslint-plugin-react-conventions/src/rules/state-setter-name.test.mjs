import { it } from 'node:test'

import { ruleTester } from '../rule-tester.mjs'
import rule from './state-setter-name.mjs'

it('state-setter-name', () => {
  ruleTester.run('state-setter-name', rule, {
    valid: [
      `const [count, countAssign] = useState(0)`,
      `const [count, countAssign] = React.useState(0)`,
      `const [count] = useState(0)`,
      `const [a, b] = useReducer(r, 0)`,
    ],
    invalid: [
      {
        code: `export const [count, setCount] = useState(0)`,
        errors: [{ messageId: 'rename' }],
        output: null,
      },
      {
        code: `function C() {\n  const [count, setCount] = useState(0)\n  function reset(countAssign) { setCount(0) }\n}`,
        errors: [{ messageId: 'rename' }],
        output: null,
      },
      {
        code: `const [count, setCount] = useState(countAssign)`,
        errors: [{ messageId: 'rename' }],
        output: null,
      },
      {
        code: `const [count, setCount] = useState(0)\nexport { setCount }`,
        errors: [{ messageId: 'rename' }],
        output: null,
      },
      {
        code: `const [count, setCount] = useState(0)\nsetCount(1)\nconst api = { setCount }`,
        errors: [{ messageId: 'rename' }],
        output: `const [count, countAssign] = useState(0)\ncountAssign(1)\nconst api = { setCount: countAssign }`,
      },
      {
        code: `const countAssign = 1\nconst [count, setCount] = useState(0)`,
        errors: [{ messageId: 'rename' }],
        output: null,
      },
    ],
  })
})
