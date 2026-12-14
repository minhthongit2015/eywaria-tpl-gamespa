import { describe, expect, it, vi } from 'vitest';
import { EywariaTplGamespaCoreService, defaultGameLesson } from '@eywaria-tpl-gamespa/core';

const first = defaultGameLesson.targets[0]!;

describe('EywariaTplGamespaCoreService selection', () => {
  it('should refuse to answer while nothing is selected', () => {
    const core = new EywariaTplGamespaCoreService('2026-01-01T00:00:00.000Z');

    const before = core.getSession();

    expect(core.answer(first.answer)).toBe(before);
  });

  it('should apply an answer to the selected target and clear the selection', () => {
    const core = new EywariaTplGamespaCoreService('2026-01-01T00:00:00.000Z');
    core.selectTarget(first.id);

    const next = core.answer(first.answer);

    expect(next.targets.find((target) => target.id === first.id)?.matched).toBe(true);
    expect(core.getSelectedTargetId()).toBeNull();
  });

  it('should not select a target that is already matched', () => {
    const core = new EywariaTplGamespaCoreService('2026-01-01T00:00:00.000Z');
    core.selectTarget(first.id);
    core.answer(first.answer);

    core.selectTarget(first.id);

    expect(core.getSelectedTargetId()).toBeNull();
  });

  it('should notify subscribers of every change and remove exactly the listener it was given', () => {
    const core = new EywariaTplGamespaCoreService('2026-01-01T00:00:00.000Z');
    const listener = vi.fn();
    const unsubscribe = core.subscribe(listener);

    core.selectTarget(first.id);
    core.answer(first.answer);
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    core.startLesson();
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('should report the boot time and learner progress it was constructed with', () => {
    const core = new EywariaTplGamespaCoreService('2026-01-01T00:00:00.000Z');

    expect(core.getLearningSnapshot()).toEqual({
      lessonCount: core.listLessons().length,
      wordsMastered: core.getProgress().wordsMastered,
      accuracy: core.getProgress().accuracy,
      bootedAt: '2026-01-01T00:00:00.000Z',
    });
  });
});
