import { createSignal, onCleanup, onMount, type Component } from 'solid-js';
import { Countdown, HudLayer, HudRegion, ScoreReadout } from '@eywaria-libs/ui-library';
import { GameShell } from '@eywaria-libs/ui-prebuilt/layouts/game';
import { ObjectiveTracker } from '@eywaria-libs/ui-prebuilt/patterns/game';
import { GameMenuScreen, GameResultScreen } from '@eywaria-libs/ui-prebuilt/templates/game';
import { eywariaTplGamespaCoreAPI } from '@eywaria-tpl-gamespa/core';
import { createStage } from '../canvas/createStage.js';
import { STAGE_HEIGHT, STAGE_WIDTH, targetAt } from '../canvas/drawSession.js';

/**
 * The drill route.
 *
 * It owns the canvas, the input, and the phase screens. The run belongs to
 * `eywariaTplGamespaCoreAPI`, which is also what the Eywaria server drives — so a remote
 * answer and a clicked one land on the same session.
 */
const GamePage: Component = () => {
  const [session, setSession] = createSignal(eywariaTplGamespaCoreAPI.getSession());
  const [selectedTargetId, setSelectedTargetId] = createSignal(
    eywariaTplGamespaCoreAPI.getSelectedTargetId(),
  );

  let canvas: HTMLCanvasElement | undefined;

  onMount(() => {
    onCleanup(
      eywariaTplGamespaCoreAPI.subscribe(() => {
        setSession({ ...eywariaTplGamespaCoreAPI.getSession() });
        setSelectedTargetId(eywariaTplGamespaCoreAPI.getSelectedTargetId());
      }),
    );
  });

  // The stage drives the clock and the drawing. The rules advance by the time
  // they are handed, never by reading one themselves.
  onMount(() => {
    if (!canvas) return;
    const stage = createStage({ canvas, core: eywariaTplGamespaCoreAPI });
    onCleanup(() => stage.dispose());
  });

  const handleCanvasClick = (event: MouseEvent) => {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * STAGE_WIDTH) / rect.width;
    const y = ((event.clientY - rect.top) * STAGE_HEIGHT) / rect.height;
    eywariaTplGamespaCoreAPI.selectTarget(targetAt(eywariaTplGamespaCoreAPI.getSession(), x, y));
  };

  const matched = () => session().targets.filter((target) => target.matched).length;
  const answering = () => selectedTargetId() !== null && session().phase === 'playing';

  const overlay = () => {
    if (session().phase !== 'playing') {
      return (
        <GameResultScreen
          outcome={session().phase === 'won' ? 'victory' : 'defeat'}
          score={session().score}
          summary={session().phase === 'won' ? 'Every word matched.' : 'The clock got there first.'}
          stats={[
            { id: 'matched', label: 'Matched', value: matched() },
            { id: 'combo', label: 'Best combo', value: `${session().combo}x` },
          ]}
          actions={[{ id: 'again', label: 'Run again', primary: true }]}
          onAction={() => eywariaTplGamespaCoreAPI.startLesson()}
        />
      );
    }

    if (answering()) {
      return (
        <GameMenuScreen
          title="Pick the meaning"
          subtitle={session().targets.find((target) => target.id === selectedTargetId())?.word}
          items={session().choices.map((choice, index) => ({
            id: choice,
            label: choice,
            primary: index === 0,
          }))}
          onSelect={(item) => eywariaTplGamespaCoreAPI.answer(item.id)}
        />
      );
    }

    return undefined;
  };

  return (
    <GameShell
      phase={answering() ? 'paused' : session().phase === 'playing' ? 'playing' : 'ended'}
      fit="contain"
      aspectRatio={STAGE_WIDTH / STAGE_HEIGHT}
      label={`${session().title} playfield`}
      stateDescription={
        `${session().prompt} Score ${session().score}, combo ${session().combo}. ` +
        `${session().targets.length - matched()} words left, ` +
        `${Math.ceil(session().timeRemainingMs / 1000)} seconds remaining.`
      }
      renderSurface={
        // The stage's ratio is the box's, stated here: the backing store
        // `createStage` sizes is not, and must not feed back into the layout.
        <canvas
          ref={(element) => (canvas = element)}
          style={{
            display: 'block',
            width: '100%',
            'aspect-ratio': `${STAGE_WIDTH} / ${STAGE_HEIGHT}`,
          }}
          onClick={handleCanvasClick}
        />
      }
      overlay={overlay()}
      overlayLabel={session().phase === 'playing' ? 'Answer' : 'Run result'}
      hud={
        <HudLayer label="Run HUD">
          <HudRegion anchor="top-left">
            <ObjectiveTracker
              title="Objectives"
              objectives={[
                {
                  id: 'match',
                  title: session().prompt,
                  state: matched() === session().targets.length ? 'complete' : 'active',
                  progress: matched(),
                  target: session().targets.length,
                  pinned: true,
                },
              ]}
            />
          </HudRegion>
          <HudRegion anchor="top-center" align="center">
            <Countdown
              valueMs={session().timeRemainingMs}
              label={session().title}
              ariaLabel="Time remaining"
            />
          </HudRegion>
          <HudRegion anchor="top-right" align="end">
            <ScoreReadout
              value={session().score}
              label={`Score · combo ${session().combo}x`}
              ariaLabel="Score"
              size="lg"
              showDelta
            />
          </HudRegion>
        </HudLayer>
      }
    />
  );
};

export default GamePage;
