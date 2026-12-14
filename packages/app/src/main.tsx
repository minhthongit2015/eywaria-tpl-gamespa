import { render } from 'solid-js/web';
import { AccountsRoot } from './account/index.js';
import { LearningApp } from './app.jsx';

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app root element.');

/**
 * Registering with Eywaria is optional for studying.
 *
 * The app is fully usable offline; the connection adds remote control and telemetry. The accounts
 * provider is the one place a client is opened - one per signed-in account of this browser, each with
 * this app's definition registered - and it is not awaited before the first paint, because a learner who
 * cannot reach the server should still get a drill.
 */
render(
  () => (
    <AccountsRoot>
      <LearningApp />
    </AccountsRoot>
  ),
  root,
);
