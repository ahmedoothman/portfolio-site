import Link from 'next/link';

export default function SiteHeader({ data }) {
  return (
    <header className='site-header'>
      <Link href='/' className='brand'>{data.name}</Link>
      <nav aria-label='Main'>
        <Link href='/#work'>Work</Link>
        <Link href='/#experience'>Experience</Link>
        <a href={data.socials.resume} target='_blank' rel='noopener noreferrer'>Resume</a>
        <Link href='/#contact' className='pill'>Contact</Link>
      </nav>
    </header>
  );
}
