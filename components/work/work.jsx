'use client';
import { useState } from 'react';
import Link from 'next/link';
import Device from './device';

const FILTERS = [
  ['All', () => true],
  ['Mobile apps', (p) => p.mobile],
  ['Web', (p) => p.web],
];

function availability(project) {
  const links = [...project.links, ...project.apps.flatMap((app) => app.links)];
  const labels = [
    ...new Set(
      links
        .filter((l) => !l.offline && ['Live site', 'App Store', 'Google Play'].includes(l.label))
        .map((l) => l.label)
    ),
  ];
  return labels.length ? labels.join(', ') : 'Case study';
}

export default function Work({ projects }) {
  const [active, setActive] = useState('All');
  const shown = projects.filter(FILTERS.find(([name]) => name === active)[1]);

  return (
    <section id='work' className='band'>
      <div className='section-head'>
        <h2>Work</h2>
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
                sizes='(max-width: 760px) 90vw, 900px'
              />
            </span>
            <span className='card-text'>
              <h3 dir='auto'>{project.name}</h3>
              <small>{availability(project)}</small>
              <p>{project.shortDescription}</p>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
