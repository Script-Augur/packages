import { it } from 'node:test'

import { ruleTester } from '../rule-tester.mjs'
import rule from './prefer-switch-on.mjs'

it('prefer-switch-on', () => {
  ruleTester.run('prefer-switch-on', rule, {
    valid: [
      `const a = <SwitchOn><Case predicate={open}><Dialog /></Case><Default>Closed</Default></SwitchOn>`,
      `const a = <div className={open ? 'block' : 'hidden'} />`,
      `const label = open ? 'Close' : 'Open'`,
      `const a = <p>{count > 0 && count}</p>`,
    ],
    invalid: [
      {
        code: `const view = ready ? cached || <Fallback /> : null`,
        errors: [{ messageId: 'branch' }],
      },
      {
        code: `const content = open ? <Dialog /> : <Closed />`,
        errors: [{ messageId: 'branch' }],
      },
      {
        code: `const a = <div>{open ? <Dialog /> : null}</div>`,
        errors: [{ messageId: 'branch' }],
      },
      {
        code: `const a = <div>{error && <p>{error}</p>}</div>`,
        errors: [{ messageId: 'branch' }],
      },
      {
        code: `function C() { return loading ? <Spinner /> : <Table /> }`,
        errors: [{ messageId: 'branch' }],
      },
      {
        code: `const C = () => (ready ? <Table /> : <Spinner />)`,
        errors: [{ messageId: 'branch' }],
      },
    ],
  })
})
