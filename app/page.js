import Link from 'next/link';
import SiteHeader from '@/components/site-header';
import StretchName from '@/components/stretch-name';
import Work from '@/components/work/work';
import Device, { deviceKind } from '@/components/work/device';
import Experiences from '@/components/experiences/experiences';
import Contact from '@/components/contact';
import { getData, getProjects } from '@/lib/portfolio';

// Projects whose covers stand along the bottom of the hero, left to right.
const HERO = ['InCompass', 'rsh-meet', 'marinoz', 'wasel', 'milestoneng'];

export default async function Home() {
  const [data, projects] = await Promise.all([getData(), getProjects()]);
  const hero = HERO.map((id) => projects.find((p) => p.id === id)).filter((p) => p?.cover);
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
            <Link key={p.id} href={`/projects/${p.id}`} className={deviceKind(p.cover)} aria-label={p.name}>
              <Device image={p.cover} alt='' sizes='(max-width: 760px) 70vw, 40vw' priority />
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
