import { it } from 'node:test'

import { ruleTester } from '../rule-tester.mjs'
import rule from './no-detached-class-names.mjs'

it('no-detached-class-names', () => {
  ruleTester.run('no-detached-class-names', rule, {
    valid: [
      `const styles = { label: 'Button', button: variants() }\nconst a = <div className={styles.button} />`,
      `const a = <div className="flex gap-2" />`,
      `const a = <div className={cn('flex', open && 'gap-2', className)} />`,
      `function C({ className }) { return <div className={cn('flex', className)} /> }`,
      `const button = cva('px-2', { variants: {} })\nconst a = <button className={cn(button({ size }), className)} />`,
      `const button = cva('px-2')\nconst a = <button className={button} />`,
    ],
    invalid: [
      {
        code: `const styles = { root: 'flex' }\nconst a = <div className={styles['root']} />`,
        errors: [{ messageId: 'detached' }],
      },
      {
        code: `const base = 'flex gap-2'\nconst a = <div className={base} />`,
        errors: [{ messageId: 'detached' }],
      },
      {
        code: `const base = \`flex \${x}\`\nconst a = <div className={cn(base, open && active)} />\nconst active = cn('bg-red-500')`,
        errors: [{ messageId: 'detached' }, { messageId: 'detached' }],
      },
      {
        code: `const styles = { root: 'flex' }\nconst a = <div className={clsx(styles.root)} />`,
        errors: [{ messageId: 'detached' }],
      },
    ],
  })
})
