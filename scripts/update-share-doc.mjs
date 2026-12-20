import fs from 'node:fs';
import path from 'node:path';
import {Buffer} from 'node:buffer';
import {fileURLToPath} from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packageVersion = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8')).version;
const configured = JSON.parse(fs.readFileSync(path.join(projectRoot, 'app.json'), 'utf8')).htyf;
const built = JSON.parse(fs.readFileSync(path.join(projectRoot, 'dist/app.json'), 'utf8'));
if (configured.version !== packageVersion) {
  throw new Error('package.json and app.json versions differ; align them before updating the share guide.');
}
const identityKeys = ['type', 'entry', 'version', 'appid', 'name', 'iconPath', 'appUrlConfig', 'zipUrl'];
for (const key of identityKeys) {
  if (!built[key] || built[key] !== configured[key]) {
    throw new Error(`Built app.json does not match configured HTYF ${key}; rebuild before updating the share guide.`);
  }
}

const shareUrl = `https://mp.dagouzhi.com/share?data=${encodeURIComponent(JSON.stringify(built))}`;
const builtQr = path.join(projectRoot, 'dist/qrcode.png');
const png = fs.readFileSync(builtQr);
if (!png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
  throw new Error('The CLI did not generate a PNG share QR at dist/qrcode.png.');
}

const assetDir = path.join(projectRoot, 'docs/assets');
fs.mkdirSync(assetDir, {recursive: true});
fs.copyFileSync(builtQr, path.join(assetDir, 'htyf-share-qr.png'));

const readmePath = path.join(projectRoot, 'README.md');
const start = '<!-- HTYF_SHARE_LINK_START -->';
const end = '<!-- HTYF_SHARE_LINK_END -->';
const readme = fs.readFileSync(readmePath, 'utf8');
const startIndex = readme.indexOf(start);
const endIndex = readme.indexOf(end);
if (startIndex < 0 || endIndex <= startIndex) {
  throw new Error('README.md is missing the share-link markers.');
}
const link = `[打开分享页 / Open share page](${shareUrl})`;
fs.writeFileSync(readmePath, `${readme.slice(0, startIndex + start.length)}\n${link}\n${readme.slice(endIndex)}`);
console.log(`Share URL: ${shareUrl}`);
console.log('Updated README.md and docs/assets/htyf-share-qr.png');
