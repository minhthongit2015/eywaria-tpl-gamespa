# Web Game SPA Template

A multi-route learning app with a canvas drill on one of its routes, scaffolded as a five-package
Eywarian workspace.

```
pnpm install
pnpm dev        # http://localhost:4260
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
```

## The two structural decisions

### 1. The application frame is not this template's to own

Bootstrap, providers, the router, the theme shell, the responsive chrome, the appearance switch, and
the catch-all route all come from a single `createAppComposite()` call in
`@eywaria-libs/ui-prebuilt/infrastructure` (`packages/app/src/app.tsx`). The template supplies only
the route table, the navigation wording, and the pages.

That replaces a hand-rolled hash router and a hand-rolled header — which is not a style preference:
a local frame forks the responsiveness, focus handling, and keyboard reachability the shared frame
has already solved once for every app.

### 2. The rules are not in the renderer

`@eywaria-tpl-gamespa/core` owns the drill — `createGameSession`, `submitAnswer`, `tickSession` are
pure functions over plain data, and `EywariaTplGamespaCoreService` is the single instance that holds the
current run, the lesson catalogue, and the learner's progress. It reads no clock and no DOM:
`tick(deltaMs)` is handed the elapsed time by whoever drives the frame, which is what lets the suite
in `packages/test` drive real rules with no browser at all.

`packages/app/src/canvas/drawSession.ts` is the entire renderer: one pure function from a session to
pixels. `packages/app/src/canvas/createStage.ts` runs the rules and the renderer together and writes
no frame loop of its own. It uses the layers every canvas and game in the container shares:

- `createFixedStep` (`@eywaria-libs/game-engine/clock`) advances the rules in whole steps at a fixed
  rate, whatever the screen refreshes at.
- `createCanvasSurface` (`@eywaria-libs/matrix-engine/canvas`) gives the canvas a backing store that
  follows its box at a capped pixel ratio, and an opaque, low-latency context. `drawSession` paints
  every pixel, which is what allows that.
- `createRenderLoop` (`@eywaria-libs/matrix-engine/canvas`) draws the stage only when what
  `drawSession` reads changed. It rests when the drill ends, while the page is hidden, and while the
  canvas is scrolled away.

So a step that only moves the timer draws nothing. Change `createStage`'s `changed` check whenever
`drawSession` starts reading something new. The rules and the measurements behind each layer are in
`libraries/matrix-engine/technical-docs/architecture/canvas-layer.md` in the Pandora container.

Everything around the canvas — the shell, the HUD, the menu and result screens — is a public export
from `@eywaria-libs/ui-library` / `@eywaria-libs/ui-prebuilt`. There is no local stylesheet.

## Routes

| Path | Page |
| --- | --- |
| `/` | Today's lesson and the learner's headline numbers |
| `/lessons` | The lesson catalogue, as a table over `core`'s fixtures |
| `/practice` | Flashcards, with reveal as transient presentation state |
| `/game` | The timed canvas drill inside `GameShell` |
| `/progress` | Weekly goal and mastery |

Adding a route is one entry in the `routes` array in `packages/app/src/app.tsx` plus a page with a
default export — the navigation, active state, breadcrumb, and bottom bar are all derived from that
table, so there is no second list to keep in sync.

## Packages

| Package | Owns |
| --- | --- |
| `app` | Vite entry, the `createAppComposite` route table, the pages, and the canvas drill |
| `core` | Lessons, rules, progress, and the single exported `eywariaTplGamespaCoreAPI` instance |
| `eywarian` | `defineEywarian`, the materialized API the Eywaria server reaches, and this app’s handle on the ecosystem (agents, brains, tools, peers) |
| `client` | Eywaria transport, connection lifecycle, and definition registration |
| `test` | Every test in the workspace; no production package ships its own |

Linting and formatting are owned once at the root — `eslint .` and `prettier` run over the whole
workspace from `eslint.config.mjs` / `.prettierrc`, so no package carries its own copy of either
config or its devDependencies. Only `build`, `typecheck`, and `test` fan out per package.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is an **app** eywarian: an
application people use. It holds no key — a bundle is not a place a secret can live — and reaches
the system only through a person who signs in to it, never further than that person. Its eywarian
id is the id its definition declares (`eywarian:<id>`), and it is the `clientId` its sign-in names.

It is declared in `eywaria.registration.json` at this project's root, with the origins its dev
server is reached at — set `eywarianId` to its definition's id and the origins to its ports when you
rename it. A native app (Capacitor, Tauri) lists its webview's origins; one with no browser origin
lists none.

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url>` signed in with your own key, or
  register it on the console's Eywarians page.

A sign-in from an origin it does not list is refused `EYWARIAN_ORIGIN_REFUSED`.

**Who can register: `"users": "owner-reach"`.** The manifest entry admits only the accounts its owner can reach: a person who registers on their own is refused at sign-in, and the sign-in and register pages ask the server whether registration is open for this app's `clientId`, so they show no Register link and the register form says it is closed. That is the right start for an app still being built, and nobody can sign up to it by accident. To let anyone create an account, set `"users": "any"` on the entry and run the `apply` above; the Register link, the form and the social "create account" buttons then appear with no change to the code.

## Users, permissions and data from Eywaria

Eywaria is its user system; it writes none of it. Every call is decided as the signed-in person AND
this app's layer, and the server refuses whatever they do not hold — so hiding a control the person
lacks (in a SolidJS app, `useCaller()` and `useEywarianAccess(id)` from
`@eywaria/eywaria-client-solidjs`) is a convenience, not the protection. Its tables come from its store:
`(await eywaria.store()).table(name, spec)` is the signed-in person's own; data every user shares
is in the app's, `eywaria.store({ for: 'app' })`. People see their access on every eywarian at the Eywaria console's
`/account/access`. The guide, with worked examples:
`eywaria/technical-docs/best-practices/eywarian-authoring.md` in the Pandora container.
