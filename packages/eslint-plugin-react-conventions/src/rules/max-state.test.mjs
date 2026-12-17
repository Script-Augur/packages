import { it } from 'node:test'

import { ruleTester } from '../rule-tester.mjs'
import rule from './max-state.mjs'

const states = n =>
  Array.from(
    { length: n },
    (_, i) => `const [s${i}, s${i}Assign] = useState(${i})`
  ).join('\n')

it('max-state', () => {
  ruleTester.run('max-state', rule, {
    valid: [
      `function useFilters() {\n${states(6)}\n}`,
      `const useFilters = () => {\n${states(6)}\n}`,
      `function C() {\n${states(4)}\n}`,
      `function C() {\n${states(2)}\nfunction Inner() {\n${states(3)}\n}\n}`,
      { code: `function C() {\n${states(6)}\n}`, options: [{ max: 6 }] },
    ],
    invalid: [
      {
        code: `function C() {\n${states(5)}\n}`,
        errors: [{ messageId: 'tooMany' }],
      },
    ],
  })
})
