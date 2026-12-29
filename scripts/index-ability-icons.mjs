import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const iconsRoot = path.resolve(__dirname, '../public/icons');
const outputPath = path.join(iconsRoot, 'index.json');
const IMAGE_EXTENSIONS = new Set(['.png', '.webp', '.jpg', '.jpeg', '.gif', '.svg']);

// Exact names for downloaded icons; anything not listed falls back to its filename.
const sources = JSON.parse(await readFile(path.join(__dirname, 'ability-icon-sources.json'), 'utf8'));
const sourceByFile = new Map(sources.map((source) => [source.file, source]));

const titleFromSlug = (slug) =>
    slug
        .replace(/\.[^.]+$/, '')
        .split(/[-_]+/)
        .filter(Boolean)
        .map((part) => {
            if (part.toLowerCase() === 'and') return '&';
            return part.charAt(0).toUpperCase() + part.slice(1);
        })
        .join(' ');

async function walk(dir, relativeDir = '') {
    const entries = await readdir(dir, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
        const relativePath = relativeDir ? `${relativeDir}/${entry.name}` : entry.name;
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            files.push(...await walk(fullPath, relativePath));
            continue;
        }

        if (!entry.isFile()) continue;
        if (entry.name === 'index.json') continue;

        const ext = path.extname(entry.name).toLowerCase();
        if (!IMAGE_EXTENSIONS.has(ext)) continue;

        files.push(relativePath.replaceAll('\\', '/'));
    }

    return files;
}

function toIconRecord(relativePath) {
    const source = sourceByFile.get(relativePath);
    if (source) {
        return { name: source.name, hero: source.hero, path: `/icons/${relativePath}` };
    }

    const parts = relativePath.split('/');
    const filename = parts[parts.length - 1];
    const folder = parts.length > 1 ? parts[0] : '';
    const isTeamUp = !folder && filename.toLowerCase().startsWith('teamup');
    const hero = folder
        ? titleFromSlug(folder)
        : isTeamUp
            ? 'Team-Up'
            : 'Other';

    return {
        name: titleFromSlug(filename),
        hero,
        path: `/icons/${relativePath}`,
    };
}

const files = (await walk(iconsRoot)).sort((a, b) => a.localeCompare(b));
const icons = files.map(toIconRecord);
const heroes = [...new Set(icons.map((icon) => icon.hero))].sort((a, b) => a.localeCompare(b));

const payload = {
    generatedAt: new Date().toISOString(),
    count: icons.length,
    heroes,
    icons,
};

await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

const folderStat = await stat(iconsRoot);
console.log(`Indexed ${icons.length} ability icons from ${folderStat.isDirectory() ? 'public/icons' : iconsRoot}`);
