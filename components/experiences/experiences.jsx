import ExperienceItem from './experience-item';

export default function Experiences({ data, education }) {
  return (
    <section id='experience' className='band experience'>
      <h2>Experience</h2>
      {data.map((job) => (
        <ExperienceItem key={`${job.company}-${job.startDate || job.roles?.[0]?.startDate}`} {...job} />
      ))}
      <h2 className='sub'>Education</h2>
      {education.map((item) => (
        <article className='job' key={item.subject}>
          <a href={item.href} target='_blank' rel='noopener noreferrer'>
            <h3>{item.university}</h3>
          </a>
          <div className='role'>
            <h4>{item.subject}, {item.degree}</h4>
            <p className='meta'>{[item.startDate, item.endDate].filter(Boolean).join(' – ')}</p>
            <p>{item.description}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
