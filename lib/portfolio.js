import { promises as fs } from 'fs';
import path from 'path';
import sharp from 'sharp';

const ROOT = process.cwd();
export const PUBLIC_DIR = path.join(ROOT, 'public');
export const MEDIA_FILE = path.join(ROOT, 'content', 'project-media.json');
const DATA_FILE = path.join(PUBLIC_DIR, 'translations', 'en.json');

const readJson = async (file) => JSON.parse(await fs.readFile(file, 'utf-8'));

export const getData = () => readJson(DATA_FILE);
export const getMedia = () => readJson(MEDIA_FILE);

// Size of an image in /public, or null when it is missing or unreadable.
async function measure(src) {
  if (!src) return null;
  try {
    const { width, height } = await sharp(path.join(PUBLIC_DIR, src)).metadata();
    return { src, width, height };
  } catch {
    return null;
  }
}

const LINKS = [
  ['liveUrl', 'Live site'],
  ['appStoreUrl', 'App Store'],
  ['playStoreUrl', 'Google Play'],
  ['githubUrl', 'GitHub'],
  ['githubReleasesUrl', 'Desktop release'],
  ['testUrl', 'Test site'],
  ['behanceUrl', 'Behance'],
  ['demoVideoUrl', 'Demo video'],
  ['apkUrl', 'Android APK'],
  // The client's own site, when only the apps are Ahmed's work.
  ['websiteUrl', 'Company website'],
];

export function collectLinks(source, offline = []) {
  const links = LINKS.filter(([key]) => source[key]).map(([key, label]) => ({
    label,
    url: source[key],
    offline: offline.includes(source[key]),
  }));
  if (typeof source.screenshots === 'string' && source.screenshots) {
    links.push({
      label: 'Screenshots',
      url: source.screenshots,
      offline: offline.includes(source.screenshots),
    });
  }
  return links;
}

function isDark(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.18;
}

async function buildProject(project, media = {}) {
  const color = media.color || '#d9d4cc';
  const offline = media.offline || [];
  const gallery = media.images || [];

  const apps = (project.mobileApps || []).map((app) => ({
    name: app.name,
    description: app.description,
    links: collectLinks(app, offline),
  }));
  const appUrls = new Set(apps.flatMap((app) => app.links.map((l) => l.url)));
  const links = collectLinks(project, offline).filter((l) => !appUrls.has(l.url));

  const declared = (project.mobileApps || []).flatMap((app) =>
    Array.isArray(app.screenshots) ? app.screenshots : []
  );
  const extra = (await Promise.all(declared.map(measure))).filter(Boolean);

  const chosen = gallery.find((image) => image.src === media.cover);
  const cover = chosen || (await measure(project.mainImage)) || gallery[0] || null;

  const tech = project.technologies || [];
  const mobile = apps.length > 0 || tech.some((t) => t.includes('React Native'));
  const web =
    Boolean(project.liveUrl) || !mobile || tech.some((t) => /^(React|Next\.js)$/.test(t));

  return {
    id: project.id,
    name: project.name.trim(),
    shortDescription: project.shortDescription,
    description: (project.description || '').trim(),
    technologies: tech,
    test:
      project.testUrl && (project.user || project.password)
        ? { user: project.user, password: project.password }
        : null,
    color,
    ink: isDark(color) ? '#ffffff' : '#17120f',
    cover,
    gallery: [...gallery, ...extra].filter((image) => image.src !== cover?.src),
    links,
    apps,
    mobile,
    web,
  };
}

export async function getProjects() {
  const [data, media] = await Promise.all([getData(), getMedia()]);
  return Promise.all(data.projects.map((p) => buildProject(p, media[p.id])));
}
