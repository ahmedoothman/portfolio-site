import { promises as fs } from 'fs';
import path from 'path';
import { randomBytes } from 'crypto';
import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { MEDIA_FILE, PUBLIC_DIR, collectLinks, getData, getMedia } from '@/lib/portfolio';

// Writes image files into this repo, so it only ever runs under `next dev`,
// and only for requests made by a page on this machine.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_BYTES = 40 * 1024 * 1024;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

const fail = (error, status = 400) => NextResponse.json({ error }, { status });

function isAllowed(request) {
  if (process.env.NODE_ENV !== 'development') return false;
  const host = request.headers.get('host') || '';
  const origin = request.headers.get('origin') || '';
  return LOCAL_HOST.test(host) && origin === `http://${host}`;
}

// One write at a time, so parallel uploads can't overwrite each other's entry.
let queue = Promise.resolve();
function updateEntry(id, change) {
  const run = queue.then(async () => {
    const media = await getMedia();
    const entry = Object.hasOwn(media, id) ? media[id] : {};
    media[id] = entry;
    await change(entry);
    const temp = `${MEDIA_FILE}.tmp`;
    await fs.writeFile(temp, JSON.stringify(media, null, 2) + '\n');
    await fs.rename(temp, MEDIA_FILE);
    return entry;
  });
  queue = run.catch(() => {});
  return run;
}

const findProject = async (id) =>
  (await getData()).projects.find((project) => project.id === id);

const projectLinks = (project) => [
  ...new Set(
    [project, ...(project.mobileApps || [])]
      .flatMap((source) => collectLinks(source))
      .map((link) => link.url)
  ),
];

export async function POST(request) {
  if (!isAllowed(request)) return fail('Not found', 404);

  const form = await request.formData();
  const project = await findProject(form.get('id'));
  const file = form.get('file');
  if (!project) return fail('Unknown project');
  if (!file || typeof file === 'string') return fail('No file received');
  if (file.size > MAX_BYTES) return fail('Larger than 40 MB');

  let output;
  try {
    output = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 2000, height: 2400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return fail('Not a readable image. Use PNG, JPG, WebP or AVIF');
  }

  const folder = `/projects/${project.id.toLowerCase()}/gallery`;
  const src = `${folder}/${Date.now()}-${randomBytes(3).toString('hex')}.webp`;
  await fs.mkdir(path.join(PUBLIC_DIR, folder), { recursive: true });
  await fs.writeFile(path.join(PUBLIC_DIR, src), output.data);

  const { width, height } = output.info;
  const entry = await updateEntry(project.id, (e) => {
    e.images = [...(e.images || []), { src, width, height, caption: '' }];
  });
  return NextResponse.json({ entry });
}

export async function PATCH(request) {
  if (!isAllowed(request)) return fail('Not found', 404);

  const body = await request.json();
  const project = await findProject(body.id);
  if (!project) return fail('Unknown project');

  if (body.action === 'check-links') {
    const results = await Promise.all(
      projectLinks(project).map(async (url) => {
        try {
          const response = await fetch(url, {
            cache: 'no-store',
            signal: AbortSignal.timeout(12000),
          });
          return [url, response.ok];
        } catch {
          return [url, false];
        }
      })
    );
    return NextResponse.json({ results: Object.fromEntries(results) });
  }

  let removed = null;
  try {
    const entry = await updateEntry(project.id, (e) => {
      const images = e.images || [];
      const image = images.find((item) => item.src === body.src);
      switch (body.action) {
        case 'cover':
          if (image) e.cover = image.src;
          else delete e.cover;
          return;
        case 'caption':
          if (!image) throw new Error('Image not found');
          image.caption = String(body.caption || '').slice(0, 200);
          return;
        case 'move': {
          const from = images.indexOf(image);
          const to = from + (body.by < 0 ? -1 : 1);
          if (from < 0 || to < 0 || to >= images.length) return;
          [images[from], images[to]] = [images[to], images[from]];
          return;
        }
        case 'delete':
          if (!image) throw new Error('Image not found');
          e.images = images.filter((item) => item !== image);
          if (e.cover === image.src) delete e.cover;
          removed = image.src;
          return;
        case 'color':
          if (!/^#[0-9a-f]{6}$/i.test(body.color)) throw new Error('Invalid colour');
          e.color = body.color;
          return;
        case 'offline': {
          if (!projectLinks(project).includes(body.url)) throw new Error('Unknown link');
          const rest = (e.offline || []).filter((url) => url !== body.url);
          e.offline = body.offline ? [...rest, body.url] : rest;
          return;
        }
        default:
          throw new Error('Unknown action');
      }
    });
    if (removed?.startsWith('/projects/') && !removed.includes('..')) {
      await fs.rm(path.join(PUBLIC_DIR, removed), { force: true });
    }
    return NextResponse.json({ entry });
  } catch (error) {
    return fail(error.message);
  }
}
