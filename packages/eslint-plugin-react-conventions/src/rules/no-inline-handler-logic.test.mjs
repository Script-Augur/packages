import { it } from 'node:test'

import { ruleTester } from '../rule-tester.mjs'
import rule from './no-inline-handler-logic.mjs'

it('no-inline-handler-logic', () => {
  ruleTester.run('no-inline-handler-logic', rule, {
    valid: [
      `const a = <button onClick={() => openAssign(true)} />`,
      `const a = <input onChange={handleKeyPress} />`,
      `const a = <Dialog onOpenChange={open => {\n  openAssign(open)\n}} />`,
      `const a = <List getKey={item =>\n  occurrenceKey(\n    item.id,\n    item.date\n  )\n} />`,
    ],
    invalid: [
      {
        code: `const a = <input onChange={event => {
  if (event.key === 'Enter') return
  valueAssign(prev => prev + event.key)
}} />`,
        errors: [{ messageId: 'inline' }],
      },
      {
        code: `const a = <button onClick={() => { a(); b() }} />`,
        errors: [{ messageId: 'inline' }],
      },
      {
        code: `const a = <button onClick={() => {\n  if (ok) submit()\n}} />`,
        errors: [{ messageId: 'inline' }],
      },
    ],
  })
})
