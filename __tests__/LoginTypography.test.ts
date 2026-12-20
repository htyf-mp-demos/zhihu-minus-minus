import fs from 'node:fs';
import path from 'node:path';

test('login header title binds the semantic theme text color', () => {
  const source = fs.readFileSync(
    path.join(process.cwd(), 'src/app/login/index.tsx'),
    'utf8',
  );

  expect(source).toMatch(
    /<Text className="text-base font-bold" style=\{\{ color: textColor \}\}>登录知乎<\/Text>/,
  );
});
