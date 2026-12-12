import React from 'react';
import Image from 'next/image';

function ExperienceItem(props) {
  const description = Array.isArray(props.description)
    ? props.description
    : [props.description];

  return (
    <div className='group flex flex-row mb-4 p-5 transition-all hover:bg-surface-200'>
      <div className='basis-1/4 mr-2'>
        <Image
          src={props.logo}
          alt='Company Logo'
          width={70}
          height={70}
          className='object-contain object-top pt-2'
        />
      </div>
      <div className='basis-3/4'>
        <a
          href={props.href}
          target='_blank'
          rel='noopener noreferrer'
          className='block transition-all'
        >
          <div className='font-medium'>{props.title}</div>
          <div className='text-sm text-surface-600'>
            {props.company}
            {props.employmentType ? ` · ${props.employmentType}` : ''}
          </div>
        </a>
        <div className='mb-2 text-sm text-surface-600'>
          {props.startDate} – {props.endDate}
        </div>
        <ul className='text-surface-600 mb-4 list-disc pl-5 space-y-1'>
          {description.map(function (item, index) {
            return <li key={index}>{item}</li>;
          })}
        </ul>
        <div className='flex flex-row flex-wrap'>
          {props.skills
            ? props.skills.map(function (object) {
                return (
                  <div
                    key={object}
                    className='bg-surface-400 py-1 px-3 rounded-full text-xs mr-2 mb-2'
                  >
                    {object}
                  </div>
                );
              })
            : ''}
        </div>
      </div>
    </div>
  );
}

export default ExperienceItem;
