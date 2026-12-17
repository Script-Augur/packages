import { it } from 'node:test'

import { ruleTester } from '../rule-tester.mjs'
import rule from './no-jsx-map.mjs'

it('no-jsx-map', () => {
  ruleTester.run('no-jsx-map', rule, {
    valid: [
      `function Items({ items }) { return <ul>{/* rows */}{items.map(item => <Item key={item.id} />)}</ul> }`,
      `function Items({ items }) { return <ul>{items.map(item => <Item key={item.id} />)}</ul> }`,
      `const Items = ({ items }) => <>{items?.map(item => <Item key={item.id} />)}</>`,
      `function Items({ items }) {\n  return (\n    <ul>\n      {items.map(item => {\n        return <Item key={item.id} />\n      })}\n    </ul>\n  )\n}`,
      `function C({ ids }) { return <Select value={ids.map(String)} /> }`,
    ],
    invalid: [
      {
        code: `function Page({ items }) { return <main><h1>Hi</h1>{items.map(item => { if (item.visible) return <Item key={item.id} />; return null })}</main> }`,
        errors: [{ messageId: 'map' }],
      },
      {
        code: `function Page({ items, ready }) { return <main><h1>Hi</h1>{ready && items.map(item => <Item key={item.id} />)}</main> }`,
        errors: [{ messageId: 'map' }],
      },
      {
        code: `function Page({ items }) { return <main><h1>Hi</h1>{items.map(item => (item.visible ? <Item key={item.id} /> : null))}</main> }`,
        errors: [{ messageId: 'map' }],
      },
      {
        code: `function Page({ items }) { return <main><h1>Hi</h1>{items.map(item => <Item key={item.id} />)}</main> }`,
        errors: [{ messageId: 'map' }],
      },
      {
        code: `function Page({ items }) { return <main><ul>{items.map(item => <Item key={item.id} />)}</ul></main> }`,
        errors: [{ messageId: 'map' }],
      },
    ],
  })
})
