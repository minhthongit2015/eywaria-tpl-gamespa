import type { GameLesson, GameSession } from './game/types.js';
import type { LearnerProgress } from './progress.js';

/** What the app reports about itself when the Eywaria server asks. */
export interface LearningAppSnapshot {
  lessonCount: number;
  wordsMastered: number;
  accuracy: number;
  bootedAt: string;
}

/**
 * Every renderer-independent capability this learning app owns, as one contract.
 *
 * The browser entry reaches the lessons, the progress, and the run only through
 * the exported instance of this interface, and the Eywarian API exposes that
 * same instance under its `core` branch.
 */
export interface EywariaTplGamespaCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  /** @eywariaEffect read */
  listLessons(): readonly GameLesson[];
  /** @eywariaEffect read */
  getProgress(): LearnerProgress;
  /** @eywariaEffect read */
  getSession(): GameSession;
  /** @eywariaEffect read */
  getSelectedTargetId(): string | null;
  startLesson(lessonId?: string): GameSession;
  selectTarget(targetId: string | null): GameSession;
  answer(choice: string): GameSession;
  tick(deltaMs: number): GameSession;
  /** Registers a listener for every session change. Returns its exact remover. */
  subscribe(listener: (session: GameSession) => void): () => void;
  /** @eywariaEffect read */
  getLearningSnapshot(): LearningAppSnapshot;
}
