import fs from 'node:fs';
import path from 'node:path';

test('guest home feed cannot stay blocked when the bootstrap WebView finishes loading', () => {
  const source = fs.readFileSync(
    path.join(process.cwd(), 'src/app/(tabs)/index.tsx'),
    'utf8',
  );

  expect(source).toMatch(/onLoadEnd=\{[^}]*setGuestCookieReady\(true\)/s);
  expect(source).toMatch(/onError=\{[^}]*setGuestCookieReady\(true\)/s);
});
