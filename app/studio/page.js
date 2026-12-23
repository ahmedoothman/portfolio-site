import { notFound } from 'next/navigation';
import Studio from './studio';
import { collectLinks, getData, getMedia } from '@/lib/portfolio';

// Rendered per request so production answers with a real 404 status.
export const dynamic = 'force-dynamic';

export const metadata = { title: 'Image studio', robots: { index: false } };

export default async function StudioPage() {
  // Local tool only: the deployed site has no upload page.
  if (process.env.NODE_ENV !== 'development') notFound();

  const [data, media] = await Promise.all([getData(), getMedia()]);
  const projects = data.projects.map((project) => {
    const links = [
      ...collectLinks(project),
      ...(project.mobileApps || []).flatMap((app) =>
        collectLinks(app).map((link) => ({ ...link, label: `${app.name}: ${link.label}` }))
      ),
    ];
    return {
      id: project.id,
      name: project.name.trim(),
      mainImage: project.mainImage || null,
      links: links.filter((l, i) => links.findIndex((other) => other.url === l.url) === i),
    };
  });

  return <Studio projects={projects} initialMedia={media} />;
}
