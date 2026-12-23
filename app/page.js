import Link from 'next/link';
import SiteHeader from '@/components/site-header';
import StretchName from '@/components/stretch-name';
import Work from '@/components/work/work';
import Device, { deviceKind } from '@/components/work/device';
import Experiences from '@/components/experiences/experiences';
import Contact from '@/components/contact';
import { getData, getProjects } from '@/lib/portfolio';

// Projects along the bottom of the hero, left to right: [id, gallery image to show instead of the cover].
const HERO = [
  ['rsh-meet'],
  ['marinoz'],
  ['milestoneng'],
  ['marinoz', '/projects/marinoz/gallery/1798038154386-4dfc75.webp'], // the Owner App
  ['wasel'],
];

export default async function Home() {
  const [data, projects] = await Promise.all([getData(), getProjects()]);
  const hero = HERO.map(([id, src]) => {
    const project = projects.find((p) => p.id === id);
    const image = src ? project?.gallery.find((i) => i.src === src) : project?.cover;
    return image && { id, name: project.name, image };
  }).filter(Boolean);
  const about = data.general.about.slice(1).map((t) => t.trim()).join(' ');

  return (
    <>
      <div className='hero'>
        <SiteHeader data={data.general} />
        <StretchName name={data.general.name} />
        <div className='intro'>
          <p className='lead'>{data.general.headline} working across web, mobile and backend with the MERN stack, React Native and NestJS.</p>
          <p>{about}</p>
        </div>
        <div className='lineup'>
          {hero.map((p) => (
            <Link key={p.image.src} href={`/projects/${p.id}`} className={deviceKind(p.image)} aria-label={p.name}>
              <Device image={p.image} alt='' sizes='380px' priority />
            </Link>
          ))}
        </div>
      </div>
      <main>
        <Work projects={projects} />
        <Experiences data={data.experiences} education={data.education} />
      </main>
      <Contact data={data.general} />
    </>
  );
}
