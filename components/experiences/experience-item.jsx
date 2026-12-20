import React from 'react';
import Image from 'next/image';

function RoleSkills({ skills }) {
  if (!skills || skills.length === 0) return null;
  return (
    <div className='flex flex-row flex-wrap'>
      {skills.map(function (skill) {
        return (
          <div
            key={skill}
            className='bg-surface-400 py-1 px-3 rounded-full text-xs mr-2 mb-2'
          >
            {skill}
          </div>
        );
      })}
    </div>
  );
}

function ExperienceItem(props) {
  const hasMultipleRoles = Array.isArray(props.roles) && props.roles.length > 0;

  if (hasMultipleRoles) {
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
            className='block font-medium mb-3 transition-all hover:underline'
          >
            {props.company}
          </a>
          <div className='flex flex-col'>
            {props.roles.map(function (role, index) {
              const roleDescription = Array.isArray(role.description)
                ? role.description
                : [role.description];
              const isLast = index === props.roles.length - 1;

              return (
                <div
                  key={`${role.title}-${role.employmentType}-${role.startDate}`}
                  className='relative pl-5'
                >
                  <span className='absolute left-0 top-2 h-2 w-2 rounded-full bg-surface-600' />
                  {!isLast && (
                    <span className='absolute left-[3px] top-4 bottom-0 w-px bg-surface-400' />
                  )}
                  <div className={isLast ? '' : 'pb-5'}>
                    <div className='font-medium'>{role.title}</div>
                    <div className='text-sm text-surface-600'>
                      {role.employmentType}
                    </div>
                    <div className='mb-2 text-sm text-surface-600'>
                      {role.startDate} – {role.endDate}
                    </div>
                    <ul className='text-surface-600 mb-3 list-disc pl-5 space-y-1'>
                      {roleDescription.map(function (item, i) {
                        return <li key={i}>{item}</li>;
                      })}
                    </ul>
                    <RoleSkills skills={role.skills} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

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
        <RoleSkills skills={props.skills} />
      </div>
    </div>
  );
}

export default ExperienceItem;
