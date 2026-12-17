import { it } from 'node:test'

import { ruleTester } from '../rule-tester.mjs'
import rule from './no-object-state.mjs'

it('no-object-state', () => {
  ruleTester.run('no-object-state', rule, {
    valid: [
      `useState(() => { const make = () => ({ a: 1 }); return [make()] })`,
      `useState(0)`,
      `useState([])`,
      `useState<string[]>([])`,
      `useState(() => [1])`,
      `useState<string | null>(null)`,
    ],
    invalid: [
      {
        code: `useState(() => (ready ? { open: true } : null))`,
        errors: [{ messageId: 'objectState' }],
      },
      {
        code: `useState(() => { if (ready) return { open: true }; return null })`,
        errors: [{ messageId: 'objectState' }],
      },
      {
        code: `useState(() => { return { open: false } })`,
        errors: [{ messageId: 'objectState' }],
      },
      { code: `useState({ a: 1 })`, errors: [{ messageId: 'objectState' }] },
      {
        code: `useState(() => ({ a: 1 }))`,
        errors: [{ messageId: 'objectState' }],
      },
      { code: `useState({} as Foo)`, errors: [{ messageId: 'objectState' }] },
      {
        code: `useState<{ a: number } | null>(null)`,
        errors: [{ messageId: 'objectState' }],
      },
      {
        code: `useState<Record<string, number>>(init)`,
        errors: [{ messageId: 'objectState' }],
      },
    ],
  })
})
