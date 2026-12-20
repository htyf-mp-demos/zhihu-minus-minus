import fs from 'node:fs';
import path from 'node:path';

function runtimeSources(root: string): string[] {
  return fs.readdirSync(root, {withFileTypes: true}).flatMap(entry => {
    const target = path.join(root, entry.name);
    if (entry.isDirectory()) return runtimeSources(target);
    return /\.(ts|tsx)$/.test(entry.name) ? [target] : [];
  });
}

test('runtime UI does not import native-window overlay APIs', () => {
  for (const file of runtimeSources(path.join(process.cwd(), 'src'))) {
    const source = fs.readFileSync(file, 'utf8');
    expect(source).not.toMatch(/import[\s\S]*?\bModal\b[\s\S]*?from ['"]react-native['"]/);
    expect(source).not.toContain('FullWindowOverlay');
  }
});

test('runtime code does not use prohibited migration dependencies', () => {
  const source = runtimeSources(path.join(process.cwd(), 'src'))
    .map(file => fs.readFileSync(file, 'utf8'))
    .join('\n');
  expect(source).not.toMatch(/expo-router|@react-native-async-storage\/async-storage|@sentry\/react-native/);
});
