import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const CANDIDATE_LIBRARY_PATHS = [
  process.env.EAGLE_LIBRARY_PATH,
  'C:\\Users\\Clyde\\YandexDisk\\RefHub.library',
  'C:\\Users\\Clyde\\Яндекс.Диск\\RefHub.library',
].filter(Boolean);

const SUPPORTED_MEDIA_EXTS = new Set([
  'png',
  'jpg',
  'jpeg',
  'webp',
  'gif',
  'mp4',
  'webm',
]);

const OUTPUT_JSON = path.join(PROJECT_ROOT, 'src', 'data', 'eagle-references.json');
const OUTPUT_MEDIA_DIR = path.join(PROJECT_ROOT, 'public', 'eagle-media');

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function resolveLibraryPath() {
  for (const candidate of CANDIDATE_LIBRARY_PATHS) {
    if (await pathExists(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    `Библиотека Eagle не найдена. Проверенные пути:\n- ${CANDIDATE_LIBRARY_PATHS.join('\n- ')}`,
  );
}

function buildFolderMap(folders = [], map = new Map()) {
  for (const folder of folders) {
    if (folder?.id && folder?.name) {
      map.set(folder.id, folder.name);
    }
    if (Array.isArray(folder?.children) && folder.children.length > 0) {
      buildFolderMap(folder.children, map);
    }
  }
  return map;
}

function rgbToHex(rgb) {
  if (!Array.isArray(rgb) || rgb.length < 3) return null;
  const toHex = (value) =>
    Math.max(0, Math.min(255, Math.round(Number(value) || 0)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();

  return `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;
}

function extractTopPalette(palettes = [], limit = 5) {
  if (!Array.isArray(palettes) || palettes.length === 0) return [];

  return [...palettes]
    .sort((a, b) => (Number(b?.ratio) || 0) - (Number(a?.ratio) || 0))
    .map((entry) => rgbToHex(entry?.color))
    .filter(Boolean)
    .slice(0, limit);
}

async function findMediaFile(infoDir, meta) {
  const ext = String(meta.ext || '').toLowerCase();
  const name = String(meta.name || '');

  if (SUPPORTED_MEDIA_EXTS.has(ext) && name) {
    const primaryCandidate = path.join(infoDir, `${name}.${ext}`);
    if (await pathExists(primaryCandidate)) {
      return { sourcePath: primaryCandidate, ext };
    }
  }

  const entries = await fs.readdir(infoDir, { withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile()).map((e) => e.name);

  if (SUPPORTED_MEDIA_EXTS.has(ext)) {
    const sameExtFile = files.find(
      (fileName) =>
        path.extname(fileName).slice(1).toLowerCase() === ext &&
        !fileName.endsWith('_thumbnail.png'),
    );
    if (sameExtFile) {
      return { sourcePath: path.join(infoDir, sameExtFile), ext };
    }
  }

  const thumbnailPng = files.find((fileName) =>
    fileName.toLowerCase().endsWith('_thumbnail.png'),
  );
  if (thumbnailPng) {
    return { sourcePath: path.join(infoDir, thumbnailPng), ext: 'png' };
  }

  return null;
}

async function main() {
  const libraryPath = await resolveLibraryPath();
  const rootMetaPath = path.join(libraryPath, 'metadata.json');
  const imagesDir = path.join(libraryPath, 'images');

  const rootMetaRaw = await fs.readFile(rootMetaPath, 'utf8');
  const rootMeta = JSON.parse(rootMetaRaw);
  const folderMap = buildFolderMap(rootMeta.folders || []);

  await fs.rm(OUTPUT_MEDIA_DIR, { recursive: true, force: true });
  await fs.mkdir(OUTPUT_MEDIA_DIR, { recursive: true });
  await fs.mkdir(path.dirname(OUTPUT_JSON), { recursive: true });

  const imageEntries = await fs.readdir(imagesDir, { withFileTypes: true });
  const infoDirs = imageEntries
    .filter((entry) => entry.isDirectory() && entry.name.endsWith('.info'))
    .map((entry) => path.join(imagesDir, entry.name));

  const items = [];
  let skippedDeleted = 0;
  let skippedOther = 0;
  const errors = [];

  for (const infoDir of infoDirs) {
    const itemMetaPath = path.join(infoDir, 'metadata.json');

    try {
      if (!(await pathExists(itemMetaPath))) {
        skippedOther += 1;
        continue;
      }

      const raw = await fs.readFile(itemMetaPath, 'utf8');
      const meta = JSON.parse(raw);

      if (meta.isDeleted === true) {
        skippedDeleted += 1;
        continue;
      }

      const id = String(meta.id || path.basename(infoDir, '.info'));
      const folderNames = Array.isArray(meta.folders)
        ? meta.folders.map((folderId) => folderMap.get(folderId)).filter(Boolean)
        : [];
      const folders = folderNames.length > 0 ? folderNames : ['Без раздела'];

      const mediaMatch = await findMediaFile(infoDir, meta);
      let mediaPath = null;
      let mediaExt = null;

      if (mediaMatch) {
        const destFileName = `${id}.${mediaMatch.ext}`;
        const destPath = path.join(OUTPUT_MEDIA_DIR, destFileName);
        await fs.copyFile(mediaMatch.sourcePath, destPath);
        mediaPath = `/eagle-media/${destFileName}`;
        mediaExt = mediaMatch.ext;
      }

      items.push({
        id,
        name: String(meta.name || id),
        url: String(meta.url || ''),
        annotation: String(meta.annotation || ''),
        tags: Array.isArray(meta.tags) ? meta.tags.map(String) : [],
        ext: String(meta.ext || '').toLowerCase(),
        width: Number(meta.width) || 0,
        height: Number(meta.height) || 0,
        folders,
        palette: extractTopPalette(meta.palettes, 5),
        mediaPath,
        mediaExt,
        mtime: Number(meta.mtime || meta.modificationTime || 0),
      });
    } catch (error) {
      skippedOther += 1;
      errors.push(`${path.basename(infoDir)}: ${error.message}`);
    }
  }

  items.sort((a, b) => b.mtime - a.mtime);

  await fs.writeFile(OUTPUT_JSON, `${JSON.stringify(items, null, 2)}\n`, 'utf8');

  console.log('=== Eagle Sync Report ===');
  console.log(`Библиотека: ${libraryPath}`);
  console.log(`Папок в карте: ${folderMap.size}`);
  console.log(`Загружено карточек: ${items.length}`);
  console.log(`Пропущено (isDeleted): ${skippedDeleted}`);
  console.log(`Пропущено (прочие): ${skippedOther}`);
  console.log(`Ошибки: ${errors.length}`);
  if (errors.length > 0) {
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
  }
}

main().catch((error) => {
  console.error('Ошибка синхронизации Eagle:', error.message);
  process.exit(1);
});
