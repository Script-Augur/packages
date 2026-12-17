# @script-augur/eslint-plugin-react-conventions

Lint rules for how Script-Augur writes React and Tailwind. `@script-augur/eslint-config` turns them on; this package only defines them.

Each convention lives where it can be checked best. Rules a linter can check are here. Judgment calls live in the agent rules (`joshatbond/agents`, `shared/rules/`). Some conventions are both: lint catches the clear cases, and the agent rule explains the intent.

| Convention                                                                         | Rule                                                          | Also an agent rule |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------ |
| State setters are named `<state>Assign`                                            | `state-setter-name` (autofix)                                 |                    |
| No objects in `useState` (arrays are fine)                                         | `no-object-state`                                             |                    |
| Avoid `useEffect`; use Convex or TanStack Query                                    | `no-use-effect`                                               | yes                |
| Tailwind classes stay inline in `className`; `cva` for variants                    | `no-detached-class-names`                                     |                    |
| Handlers with more than one statement become named functions in the component body | `no-inline-handler-logic`                                     |                    |
| Lists render from a component of their own                                         | `no-jsx-map`                                                  |                    |
| Branch with `SwitchOn` / `Case` / `Default`                                        | `prefer-switch-on`                                            | yes                |
| Unrelated state moves into smaller components                                      | `max-state` (default 4)                                       | yes                |
| Tailwind first; custom CSS classes only where Tailwind falls short                 | `better-tailwindcss/no-unknown-classes` (warn, in the config) | yes                |

A real exception is an `eslint-disable-next-line <rule> -- <why>` comment; the shared config requires the reason.
