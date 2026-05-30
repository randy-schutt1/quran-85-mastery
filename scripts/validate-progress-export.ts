// CLI validator for a progress backup JSON.
//   npm run validate:progress -- path/to/backup.json
import { readFileSync } from 'node:fs';
import { progressExportSchema } from '../src/domain/schemas';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run validate:progress -- <path-to-backup.json>');
  process.exit(2);
}

let json: unknown;
try {
  json = JSON.parse(readFileSync(file, 'utf8'));
} catch (err) {
  console.error(`Could not read/parse ${file}:`, (err as Error).message);
  process.exit(2);
}

const result = progressExportSchema.safeParse(json);
if (result.success) {
  const d = result.data;
  console.log(`\n✅ Valid progress backup (schema v${d.schemaVersion}).`);
  console.log(`  exported: ${d.exportedAt}`);
  console.log(`  cards: ${d.reviewCardStates.length}`);
  console.log(`  attempts: ${d.reviewAttempts.length}`);
  console.log(`  notes: ${d.studyNotes.length}\n`);
  process.exit(0);
} else {
  console.log('\n❌ Invalid progress backup:');
  for (const issue of result.error.issues) {
    console.log(`  - ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  }
  console.log('');
  process.exit(1);
}
