import { For, type Component } from 'solid-js';
import { Button, Grid, StatCard, StatGrid } from '@eywaria-libs/ui-library';
import { useOptionalNavigate } from '@eywaria-libs/ui-prebuilt/infrastructure';
import { PageHeader, PageStack } from '@eywaria-libs/ui-prebuilt/patterns';
import { eywariaTplGamespaCoreAPI } from '@eywaria-tpl-gamespa/core';

const HomePage: Component = () => {
  const navigate = useOptionalNavigate();
  const lesson = () => eywariaTplGamespaCoreAPI.listLessons()[0];
  const progress = () => eywariaTplGamespaCoreAPI.getProgress();

  return (
    <PageStack>
      <PageHeader
        title={lesson()?.title ?? 'Today'}
        description={lesson()?.prompt}
        actions={
          <Button variant="contained" onClick={() => navigate?.('/game')}>
            Start drill
          </Button>
        }
      />

      <StatGrid>
        <For
          each={[
            { label: 'Streak', value: `${progress().streakDays} days` },
            { label: 'Words mastered', value: progress().wordsMastered },
            { label: 'Accuracy', value: `${progress().accuracy}%` },
            { label: 'Weekly goal', value: `${progress().weeklyGoalPercent}%` },
          ]}
        >
          {(stat) => (
            <Grid item xs={12} sm={6} md={3}>
              <StatCard label={stat.label} value={stat.value} />
            </Grid>
          )}
        </For>
      </StatGrid>
    </PageStack>
  );
};

export default HomePage;
