// CLI validator for a private content pack.
//   npm run validate:content -- path/to/pack.json
import { readFileSync } from 'node:fs';
import { validateContentPack } from '../src/domain/content-pack';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run validate:content -- <path-to-pack.json>');
  process.exit(2);
}

let json: unknown;
try {
  json = JSON.parse(readFileSync(file, 'utf8'));
} catch (err) {
  console.error(`Could not read/parse ${file}:`, (err as Error).message);
  process.exit(2);
}

const report = validateContentPack(json);

console.log(`\nContent pack: ${file}`);
console.log('Stats:', report.stats);

if (report.errors.length) {
  console.log(`\n❌ ${report.errors.length} error(s):`);
  for (const e of report.errors) console.log(`  - [${e.code}] ${e.message}`);
}
if (report.warnings.length) {
  console.log(`\n⚠️  ${report.warnings.length} warning(s):`);
  for (const w of report.warnings) console.log(`  - [${w.code}] ${w.message}`);
}

if (report.ok) {
  console.log('\n✅ Pack is valid.\n');
  process.exit(0);
} else {
  console.log('\n❌ Pack has errors — fix them before installing.\n');
  process.exit(1);
}
