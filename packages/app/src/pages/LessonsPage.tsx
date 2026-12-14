import type { Component } from 'solid-js';
import { Card, CardContent } from '@eywaria-libs/ui-library';
import {
  PageHeader,
  PageStack,
  RecordTable,
  SectionHeader,
  type RecordTableColumn,
} from '@eywaria-libs/ui-prebuilt/patterns';
import { eywariaTplGamespaCoreAPI, type GameLesson } from '@eywaria-tpl-gamespa/core';

const lessonColumns: readonly RecordTableColumn<GameLesson>[] = [
  { id: 'title', header: 'Lesson', identity: true, cell: (row) => row.title },
  { id: 'prompt', header: 'What it drills', cell: (row) => row.prompt },
  {
    id: 'words',
    header: 'Words',
    align: 'right',
    cell: (row) => row.targets.length,
  },
  {
    id: 'duration',
    header: 'Time limit',
    align: 'right',
    cell: (row) => `${Math.round(row.durationMs / 1000)}s`,
  },
];

const LessonsPage: Component = () => (
  <PageStack>
    <PageHeader
      title="Lessons"
      description="The catalogue the drill draws from. Lessons are plain data in packages/core."
    />
    <Card variant="outlined">
      <CardContent>
        <SectionHeader title="Available lessons" subtitle="Add one by editing the fixtures." />
        <RecordTable
          caption="Available lessons"
          columns={lessonColumns}
          rows={eywariaTplGamespaCoreAPI.listLessons()}
        />
      </CardContent>
    </Card>
  </PageStack>
);

export default LessonsPage;
