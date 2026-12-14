/**
 * The account surface of this application: several accounts at once (`AccountsRoot`, the shared
 * `MultiAccountApp` with no session required) and the app bar's account entry (`AccountEntry`: the router
 * bridge, the Sign in link and the account menu). The account pages are the shared `AccountPagesRoute`, mounted
 * as the `/account/*` route in `app.tsx`. All of it is the shared kit - `@eywaria/eywaria-client-solidjs`
 * and `@eywaria-libs/ui-integrations` - wired to this application's id and tenant; none of it is a flow
 * of its own.
 */
export { AccountEntry } from './AccountEntry.js';
export { AccountsRoot } from './AccountsRoot.js';
