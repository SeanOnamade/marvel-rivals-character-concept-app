// Downloads the icons listed in ability-icon-sources.json into public/icons.
// Sources: PSYLOCKE.GG (https://psylocke.gg/assets), used with their permission,
// and rivalskins.com (https://rivalskins.com/assets/) for Deadpool and Hulk.
// Files are fetched one at a time with a pause between requests. Existing files are skipped,
// so an interrupted run can be resumed.
import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DELAY_MS = 500;
const MAX_CONSECUTIVE_FAILURES = 3;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const iconsRoot = path.resolve(scriptsDir, '../public/icons');
const sources = JSON.parse(await readFile(path.join(scriptsDir, 'ability-icon-sources.json'), 'utf8'));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const exists = (file) => access(file).then(() => true, () => false);

let downloaded = 0;
let skipped = 0;
let consecutiveFailures = 0;
const failures = [];

for (const { file, url } of sources) {
    const target = path.join(iconsRoot, file);
    if (await exists(target)) {
        skipped += 1;
        continue;
    }

    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
        if (response.status === 429 || response.status === 403) {
            console.error(`Server refused the request (HTTP ${response.status}). Stopping.`);
            failures.push(file);
            break;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = Buffer.from(await response.arrayBuffer());
        if (!data.subarray(0, 8).equals(PNG_SIGNATURE)) throw new Error('not a PNG');

        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(`${target}.part`, data);
        await rename(`${target}.part`, target);
        downloaded += 1;
        consecutiveFailures = 0;
        if (downloaded % 25 === 0) console.log(`${downloaded} downloaded`);
    } catch (error) {
        failures.push(file);
        consecutiveFailures += 1;
        console.error(`Failed: ${file} (${error.message})`);
        if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
            console.error('Too many failures in a row. Stopping.');
            break;
        }
    }

    await sleep(DELAY_MS);
}

console.log(`FINISHED: ${downloaded} downloaded, ${skipped} already present, ${failures.length} failed, ${sources.length} listed`);
if (failures.length > 0) process.exitCode = 1;
