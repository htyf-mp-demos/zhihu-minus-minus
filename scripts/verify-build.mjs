import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

// CLI 0.7.14 can package after a failed compilation. Validate the actual ZIP
// so an exit code of zero cannot turn an empty package into a successful build.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'node_modules/@htyf-mp/cli/package.json'));
const AdmZip = require('adm-zip');
const packageVersion = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const lockfile = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
const configured = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).htyf;
const built = JSON.parse(fs.readFileSync(path.join(root, 'dist/app.json'), 'utf8'));
assert.equal(lockfile.version, packageVersion, 'package-lock.json and package.json versions differ.');
assert.equal(lockfile.packages[''].version, packageVersion, 'package-lock.json root package and package.json versions differ.');
assert.equal(configured.version, packageVersion, 'package.json and app.json versions differ.');
const archive = new AdmZip(path.join(root, 'dist/dist.dgz'));
const scriptId = `${configured.appid}_v${configured.version.replaceAll('.', '_')}`;
const entry = archive.getEntry(`${scriptId}.bundle`);
assert.ok(entry && entry.getData().length > 0, 'Package is missing its application entry bundle; inspect the compilation log.');

assert.deepEqual(JSON.parse(archive.readAsText('app.json')), built, 'Packaged app configuration differs from dist/app.json.');
for (const [key, value] of Object.entries(configured)) {
  assert.deepEqual(built[key], value, `Built configuration differs for ${key}.`);
}

const manifestBytes = fs.readFileSync(path.join(root, 'dist/manifest.json'));
assert.ok(archive.getEntry('manifest.json')?.getData().equals(manifestBytes), 'Packaged dependency manifest differs from dist/manifest.json.');
const manifest = JSON.parse(manifestBytes);
const shared = require('./src/shared-output.json');
const nativeModules = Object.values(manifest.packages).filter(pkg => pkg.nativeModule);
assert.ok(nativeModules.length > 0, 'The native dependency manifest is empty.');
for (const pkg of nativeModules) {
  assert.equal(pkg.version, shared[pkg.name], `Unsupported native dependency ${pkg.name}@${pkg.version}.`);
}

const hostManifestPath = process.env.HTYF_HOST_SHARED_OUTPUT;
if (hostManifestPath) {
  const hostShared = JSON.parse(fs.readFileSync(hostManifestPath, 'utf8'));
  const mismatches = nativeModules
    .filter(pkg => pkg.version !== hostShared[pkg.name])
    .map(pkg => `${pkg.name}: bundle ${pkg.version}, host ${hostShared[pkg.name] ?? '(absent)'}`);
  assert.equal(
    mismatches.length,
    0,
    `Host native dependency versions differ from the bundle:\n${mismatches.join('\n')}`,
  );
  console.log(`Verified ${nativeModules.length} native dependencies against ${hostManifestPath}.`);
}
console.log(`Verified ${scriptId}.bundle and ${nativeModules.length} native dependencies in dist/dist.dgz.`);
