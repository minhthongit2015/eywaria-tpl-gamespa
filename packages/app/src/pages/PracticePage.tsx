import { For, createSignal, type Component } from 'solid-js';
import { Button, Card, CardContent, Grid, Stack, Typography } from '@eywaria-libs/ui-library';
import { PageHeader, PageStack } from '@eywaria-libs/ui-prebuilt/patterns';
import { eywariaTplGamespaCoreAPI } from '@eywaria-tpl-gamespa/core';

/**
 * Flashcards over the first lesson.
 *
 * `revealed` is transient presentation state and nothing else: it holds no
 * answer of its own, so a card is always showing what `core` says the answer is.
 */
const PracticePage: Component = () => {
  const [revealed, setRevealed] = createSignal<ReadonlySet<string>>(new Set());
  const lesson = () => eywariaTplGamespaCoreAPI.listLessons()[0];

  const toggle = (id: string) =>
    setRevealed((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <PageStack>
      <PageHeader
        title="Practice"
        description="Tap a card to check yourself before running the timed drill."
      />
      <Grid container spacing={2}>
        <For each={lesson()?.targets ?? []}>
          {(target) => (
            <Grid item xs={12} sm={6} md={3}>
              <Card variant="outlined">
                <CardContent>
                  <Stack spacing={1}>
                    <Typography variant="h6">{target.word}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {revealed().has(target.id) ? target.answer : 'Tap to reveal'}
                    </Typography>
                    <Button
                      size="sm"
                      variant="outlined"
                      onClick={() => toggle(target.id)}
                      aria-pressed={revealed().has(target.id)}
                    >
                      {revealed().has(target.id) ? 'Hide' : 'Reveal'}
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          )}
        </For>
      </Grid>
    </PageStack>
  );
};

export default PracticePage;
