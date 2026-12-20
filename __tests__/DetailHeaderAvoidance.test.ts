import fs from 'node:fs';
import path from 'node:path';

test.each([
  'src/app/guest/detail.tsx',
  'src/app/answer/[id].tsx',
])('%s keeps custom detail header outside the HTYF menu capsule', file => {
  const source = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
  expect(source).toContain('useDetailHeaderLayout');
  expect(source).toContain('detailHeader.paddingRight');
});
