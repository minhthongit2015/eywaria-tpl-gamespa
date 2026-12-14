import { For, type Component } from 'solid-js';
import {
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Stack,
  Typography,
  StatCard,
  StatGrid,
} from '@eywaria-libs/ui-library';
import { PageHeader, PageStack, SectionHeader } from '@eywaria-libs/ui-prebuilt/patterns';
import { eywariaTplGamespaCoreAPI } from '@eywaria-tpl-gamespa/core';

const ProgressPage: Component = () => {
  const progress = () => eywariaTplGamespaCoreAPI.getProgress();

  return (
    <PageStack>
      <PageHeader
        title="Progress"
        description="Where this learner stands against the weekly target."
      />

      <StatGrid>
        <For
          each={[
            { label: 'Streak', value: `${progress().streakDays} days` },
            { label: 'Words mastered', value: progress().wordsMastered },
            { label: 'Accuracy', value: `${progress().accuracy}%` },
          ]}
        >
          {(stat) => (
            <Grid item xs={12} sm={4}>
              <StatCard label={stat.label} value={stat.value} />
            </Grid>
          )}
        </For>
      </StatGrid>

      <Card variant="outlined">
        <CardContent>
          <SectionHeader title="Weekly goal" subtitle="Resets every Monday." />
          <Stack spacing={1}>
            <LinearProgress variant="determinate" value={progress().weeklyGoalPercent} />
            <Typography variant="body2" color="textSecondary">
              {progress().weeklyGoalPercent}% of this week&apos;s target is complete.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </PageStack>
  );
};

export default ProgressPage;
