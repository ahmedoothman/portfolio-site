'use client';
import { useState } from 'react';
import Link from 'next/link';
import Device from './device';

const FILTERS = [
  ['All', () => true],
  ['Mobile apps', (p) => p.mobile],
  ['Web', (p) => p.web],
];

function kind({ mobile, web }) {
  if (mobile && web) return 'Mobile app and web';
  return mobile ? 'Mobile app' : 'Web';
}

export default function Work({ projects }) {
  const [active, setActive] = useState('All');
  const shown = projects.filter(FILTERS.find(([name]) => name === active)[1]);

  return (
    <section id='work' className='band'>
      <div className='section-head'>
        <h2>Projects</h2>
        <div className='filters' role='group' aria-label='Filter projects'>
          {FILTERS.map(([name, test]) => (
            <button key={name} aria-pressed={name === active} onClick={() => setActive(name)}>
              {name} <span>{projects.filter(test).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className='cards'>
        {shown.map((project) => (
          <Link key={project.id} href={`/projects/${project.id}`} className='card'>
            <span className='stage' style={{ background: project.color }}>
              <Device
                image={project.cover}
                alt=''
                sizes='360px'
              />
            </span>
            <span className='card-text'>
              <h3 dir='auto'>{project.name}</h3>
              <small>{kind(project)}</small>
              <p>{project.shortDescription}</p>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
