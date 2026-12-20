import fs from 'node:fs';
import path from 'node:path';

test('clipboard is not read eagerly and is checked on active events', () => {
  const source = fs.readFileSync(
    path.join(process.cwd(), 'src/index.tsx'),
    'utf8',
  );

  expect(source).not.toMatch(/};\s*void inspectClipboard\(\);\s*const subscription/s);
  expect(source).toContain("state === 'background'");
  expect(source).toContain("state === 'active'");
  expect(source).toContain('void inspectClipboard()');
});
