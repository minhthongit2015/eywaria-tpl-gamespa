import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { eywariaTplGamespaCoreAPI } from '@eywaria-tpl-gamespa/core';
import {
  eywariaTplGamespaEywarianAPI,
  eywariaTplGamespaEywarianDef,
  eywariaTplGamespaEywarianRuntimeSummary,
} from '@eywaria-tpl-gamespa/eywarian';

describe('eywariaTplGamespaEywarian definition', () => {
  it('should declare a stable id and a described identity', () => {
    expect(eywariaTplGamespaEywarianDef.id).toBe(
      eywarianId(eywariaTplGamespaEywarianRuntimeSummary.id),
    );
    expect(eywariaTplGamespaEywarianDef.info.name).toBeTruthy();
    expect(eywariaTplGamespaEywarianDef.info.description).toBeTruthy();
  });

  it('should hand the server the same API object the definition carries', () => {
    expect(eywariaTplGamespaEywarianDef.api).toBe(eywariaTplGamespaEywarianAPI);
    expect(eywariaTplGamespaEywarianAPI.core.ping()).toBe('pong');
  });

  it('should drive the same run the renderer draws, not a copy of it', () => {
    expect(eywariaTplGamespaEywarianAPI.core.getSession()).toBe(
      eywariaTplGamespaCoreAPI.getSession(),
    );

    eywariaTplGamespaEywarianAPI.core.startLesson();

    expect(eywariaTplGamespaEywarianAPI.core.getSession()).toBe(
      eywariaTplGamespaCoreAPI.getSession(),
    );
  });
});
