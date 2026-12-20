import React from 'react';
import ExperienceItem from './experience-item';

const Experiences = (props) => {
  return (
    <div data-section id='experiences' className='mb-16'>
      <h2 className='mb-8 visible lg:invisible font-medium tracking-widest'>
        Experiences
      </h2>
      {props.data.map(function (object) {
        return (
          <ExperienceItem
            key={`${object.company}+${object.title || ''}+${object.startDate || (object.roles && object.roles[0] ? object.roles[0].startDate : '')}`}
            title={object.title}
            employmentType={object.employmentType}
            company={object.company}
            href={object.href}
            startDate={object.startDate}
            endDate={object.endDate}
            description={object.description}
            logo={object.logo}
            skills={object.skills}
            roles={object.roles}
          />
        );
      })}
    </div>
  );
};

export default Experiences;
