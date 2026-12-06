// BUILD in index.html must carry the digest of the release segments, assets/ and sw.js. The offline worker serves
// ?v=<BUILD> requests from its cache, so changed files under an old BUILD reach returning users as stale copies that
// fail the loader's hash check. Fix with: node scripts/build-release-manifest.mjs
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('./build-release-manifest.mjs',import.meta.url));
process.stdout.write(execFileSync(process.execPath,[script,'--check'],{encoding:'utf8'}));
