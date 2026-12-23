import React from 'react';
import Image from 'next/image';

const MONTHS = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

function parseMonthYear(value) {
  if (!value) return null;
  const trimmed = value.trim().toLowerCase();
  if (trimmed === 'present') {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length < 2) return null;
  const monthKey = parts[0].slice(0, 3);
  const year = parseInt(parts[1], 10);
  if (!(monthKey in MONTHS) || Number.isNaN(year)) return null;
  return { year, month: MONTHS[monthKey] };
}

function getInclusiveMonths(start, end) {
  if (!start || !end) return 0;
  const diff = (end.year - start.year) * 12 + (end.month - start.month) + 1;
  return diff > 0 ? diff : 0;
}

function formatDuration(totalMonths) {
  if (totalMonths <= 0) return '';
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`);
  return parts.join(' ');
}

function getRangeDuration(startDate, endDate) {
  return formatDuration(
    getInclusiveMonths(parseMonthYear(startDate), parseMonthYear(endDate))
  );
}

function getRolesTotalDuration(roles) {
  let minStart = null;
  let maxEnd = null;
  for (const role of roles) {
    const start = parseMonthYear(role.startDate);
    const end = parseMonthYear(role.endDate);
    if (start) {
      const startIndex = start.year * 12 + start.month;
      if (!minStart || startIndex < minStart.year * 12 + minStart.month) {
        minStart = start;
      }
    }
    if (end) {
      const endIndex = end.year * 12 + end.month;
      if (!maxEnd || endIndex > maxEnd.year * 12 + maxEnd.month) {
        maxEnd = end;
      }
    }
  }
  return formatDuration(getInclusiveMonths(minStart, maxEnd));
}

function Role({ role }) {
  const description = [].concat(role.description || []);
  const duration = getRangeDuration(role.startDate, role.endDate);
  return (
    <div className='role'>
      <h4>{role.title}</h4>
      <p className='meta'>
        {[role.employmentType, `${role.startDate} – ${role.endDate}`, duration]
          .filter(Boolean)
          .join(' · ')}
      </p>
      <ul>
        {description.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {role.skills?.length > 0 && <p className='skills'>{role.skills.join(', ')}</p>}
    </div>
  );
}

function ExperienceItem(props) {
  const roles = props.roles?.length ? props.roles : [props];
  const total = roles.length > 1 ? getRolesTotalDuration(roles) : '';

  return (
    <article className='job'>
      <a href={props.href} target='_blank' rel='noopener noreferrer'>
        <Image src={props.logo} alt='' width={56} height={56} />
        <span>
          <h3>{props.company}</h3>
          {total && <small>{total}</small>}
        </span>
      </a>
      <div>
        {roles.map((role) => (
          <Role key={`${role.title}-${role.startDate}`} role={role} />
        ))}
      </div>
    </article>
  );
}

export default ExperienceItem;
