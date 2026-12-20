import fs from 'node:fs';
import path from 'node:path';

const projectRoot = path.resolve(process.cwd(), '..');

function readSourceAndTarget(route: string) {
  return {
    source: fs.readFileSync(path.join(projectRoot, 'app', route), 'utf8'),
    target: fs.readFileSync(path.join(process.cwd(), 'src/app', route), 'utf8'),
  };
}

test('answer detail retains the source two-line question title', () => {
  const {source, target} = readSourceAndTarget('answer/[id].tsx');
  expect(source).toMatch(/numberOfLines=\{2\}/);
  expect(target).toMatch(/numberOfLines=\{2\}/);
});

test('question detail keeps the source wrapping behavior in its collapsed header', () => {
  const {source, target} = readSourceAndTarget('question/[id]/index.tsx');
  const headerTitle = /<Text\s+className="flex-1 text-\[16px\] font-bold text-left"([^>]*)>/;
  const sourceProps = source.match(headerTitle)?.[1];
  const targetProps = target.match(headerTitle)?.[1];
  expect(sourceProps).toBeDefined();
  expect(targetProps).toBeDefined();
  expect(sourceProps).not.toMatch(/numberOfLines|ellipsizeMode/);
  expect(targetProps).not.toMatch(/numberOfLines|ellipsizeMode/);
});
