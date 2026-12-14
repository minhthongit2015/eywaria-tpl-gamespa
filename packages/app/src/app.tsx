import {
  BiRegularBarChartAlt2,
  BiRegularBook,
  BiRegularHome,
  BiRegularJoystick,
  BiRegularRepeat,
} from '@eywaria-libs/icons/bi';
import { createAppComposite } from '@eywaria-libs/ui-prebuilt/infrastructure';
import { eywariaTplGamespaEywarianRuntimeSummary } from '@eywaria-tpl-gamespa/eywarian';
import { AccountEntry } from './account/index.js';

/**
 * The whole application frame — bootstrap, providers, router, theme shell, and
 * the responsive chrome — comes from this one call.
 *
 * The template supplies only what is genuinely product-specific: the route
 * table, the navigation wording, and the pages. A hand-rolled hash router and a
 * hand-rolled header are exactly what this replaces: they fork the
 * responsiveness, focus handling, and keyboard reachability that the shared
 * frame has already solved once for every app.
 */
export const LearningApp = createAppComposite({
  title: eywariaTplGamespaEywarianRuntimeSummary.name,
  brandSubtitle: 'Learning SPA template',
  routes: [
    { path: '/', label: 'Home', icon: BiRegularHome, component: () => import('./pages/HomePage') },
    {
      path: '/lessons',
      label: 'Lessons',
      section: 'Study',
      icon: BiRegularBook,
      component: () => import('./pages/LessonsPage'),
    },
    {
      path: '/practice',
      label: 'Practice',
      section: 'Study',
      icon: BiRegularRepeat,
      component: () => import('./pages/PracticePage'),
    },
    {
      path: '/game',
      label: 'Game',
      section: 'Study',
      icon: BiRegularJoystick,
      component: () => import('./pages/GamePage'),
    },
    {
      path: '/progress',
      label: 'Progress',
      icon: BiRegularBarChartAlt2,
      component: () => import('./pages/ProgressPage'),
    },
    // The shared account pages (sign-in, register, forgot and reset password, verify email, confirm email
    // change, profile, provider return): no label, so they are routes and not destinations.
    {
      path: '/account/*',
      component: () =>
        import('@eywaria-libs/ui-integrations/account-menu').then((kit) => ({
          default: kit.AccountPagesRoute,
        })),
    },
  ],
  // Read when the shell renders, inside the accounts provider and the router: an element written here
  // would be created at import, before either exists.
  get userMenu() {
    return <AccountEntry />;
  },
  bottomNavigationIds: ['/', '/lessons', '/game', '/progress'],
  notFound: () => import('./pages/NotFoundPage'),
});
