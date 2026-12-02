import { closeDatabase, projectColumnsMigration, withTransaction } from '../src/database.js';
import type { ProjectInput } from '../src/models.js';
import { insertProjectIfMissing } from '../src/repository.js';
import { projectSchema } from '../src/validation.js';
import { weddingProject } from './wedding-project.js';

type WeddingChapters = NonNullable<ProjectInput['chapters']>;

function restoreChapterScreenshots(current: WeddingChapters, original: WeddingChapters) {
  if (current.length === 0) return original;

  return current.map((chapter) => {
    const match = original.find((item) => item.id === chapter.id && item.title === chapter.title);
    return match?.screenshots && chapter.screenshots === undefined
      ? { ...chapter, screenshots: match.screenshots }
      : chapter;
  });
}

async function migrateWedding() {
  const project = projectSchema.parse(weddingProject);

  return withTransaction(async (client) => {
    await client.query(projectColumnsMigration);

    const { rows } = await client.query<{ chapters: WeddingChapters; translations: unknown }>(
      'SELECT chapters, translations FROM projects WHERE slug = $1 FOR UPDATE',
      [project.slug]
    );
    const existing = rows[0];
    if (!existing) {
      await insertProjectIfMissing(client, project);
      return 'inserted';
    }

    const chapters = existing.translations === null
      ? restoreChapterScreenshots(existing.chapters, project.chapters ?? [])
      : existing.chapters;
    const result = await client.query(
      `UPDATE projects SET
        chapters = $2::jsonb,
        gallery = COALESCE(gallery, $3::jsonb),
        features = COALESCE(features, $4::jsonb),
        translations = COALESCE(translations, $5::jsonb),
        updated_at = NOW()
       WHERE slug = $1
         AND (chapters IS DISTINCT FROM $2::jsonb OR gallery IS NULL OR features IS NULL OR translations IS NULL)`,
      [
        project.slug,
        JSON.stringify(chapters),
        JSON.stringify(project.gallery),
        JSON.stringify(project.features),
        JSON.stringify(project.translations),
      ]
    );

    return result.rowCount ? 'completed missing data' : 'already migrated';
  }, { initialize: false });
}

try {
  const result = await migrateWedding();
  console.log(`Wedding PostgreSQL migration: ${result}.`);
} catch (error) {
  const detail = (error as NodeJS.ErrnoException)?.code ?? (error instanceof Error ? error.name : 'UnknownError');
  console.error(`Wedding PostgreSQL migration failed (${detail}).`);
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
