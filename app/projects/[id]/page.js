import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/site-header';
import Contact from '@/components/contact';
import Device from '@/components/work/device';
import Gallery from '@/components/work/gallery';
import { getData, getProjects } from '@/lib/portfolio';

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProjects()).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }) {
  const project = (await getProjects()).find((p) => p.id === params.id);
  return project
    ? { title: `${project.name} by Ahmed Othman`, description: project.shortDescription }
    : {};
}

function Links({ links }) {
  if (!links.length) return null;
  return (
    <div className='links'>
      {links.map((link) =>
        link.offline ? (
          <span key={link.url} className='pill gone'>{link.label}: no longer available</span>
        ) : (
          <a key={link.url} className='pill' href={link.url} target='_blank' rel='noopener noreferrer'>
            {link.label}
          </a>
        )
      )}
    </div>
  );
}

export default async function ProjectDetail({ params }) {
  const [data, projects] = await Promise.all([getData(), getProjects()]);
  const index = projects.findIndex((p) => p.id === params.id);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <>
      <div className='project-hero' style={{ background: project.color, color: project.ink }}>
        <SiteHeader data={data.general} />
        <div className='project-top'>
          <div>
            <h1 dir='auto'>{project.name}</h1>
            <p className='lead'>{project.shortDescription}</p>
            <Links links={project.links} />
          </div>
          <Device image={project.cover} alt={`${project.name} preview`} sizes='(max-width: 900px) 90vw, 60vw' priority />
        </div>
      </div>
      <main>
        {project.gallery.length > 0 && (
          <section className='band gallery'>
            <h2>Screens</h2>
            <Gallery images={project.gallery} name={project.name} />
          </section>
        )}
        <section className='band details'>
          <div>
            <h2>About the project</h2>
            <p>{project.description || project.shortDescription}</p>
            {project.test && (
              <p>
                Test login: <code>{project.test.user}</code> <code>{project.test.password}</code>
              </p>
            )}
          </div>
          <div>
            <h2>Built with</h2>
            <ul>
              {project.technologies.map((tech) => <li key={tech}>{tech}</li>)}
            </ul>
          </div>
        </section>
        {project.apps.length > 0 && (
          <section className='band apps'>
            {project.apps.map((app) => (
              <article key={app.name}>
                <h2>{app.name}</h2>
                <p>{app.description}</p>
                <Links links={app.links} />
              </article>
            ))}
          </section>
        )}
        <Link href={`/projects/${next.id}`} className='next' style={{ background: next.color, color: next.ink }}>
          <span>Next project</span>
          <strong dir='auto'>{next.name}</strong>
        </Link>
      </main>
      <Contact data={data.general} />
    </>
  );
}
