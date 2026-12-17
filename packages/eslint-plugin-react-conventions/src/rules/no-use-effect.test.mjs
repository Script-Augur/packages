import { it } from 'node:test'

import { ruleTester } from '../rule-tester.mjs'
import rule from './no-use-effect.mjs'

it('no-use-effect', () => {
  ruleTester.run('no-use-effect', rule, {
    valid: [`useMemo(() => 1, [])`, `const q = useQuery(api.items.list)`],
    invalid: [
      { code: `useEffect(() => {}, [])`, errors: [{ messageId: 'effect' }] },
      {
        code: `React.useLayoutEffect(() => {})`,
        errors: [{ messageId: 'effect' }],
      },
    ],
  })
})
