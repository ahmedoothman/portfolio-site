export default function Contact({ data }) {
  const { email, linkedin, github, behance, whatsapp, resume } = data.socials;
  const links = [
    ['LinkedIn', linkedin],
    ['GitHub', github],
    ['Behance', behance],
    ['WhatsApp', whatsapp && `https://wa.me/${whatsapp.replace(/\D/g, '')}`],
    ['Resume', resume],
  ].filter(([, url]) => url);

  return (
    <footer id='contact' className='band contact'>
      <h2>Have something to build?</h2>
      <a className='email' href={`mailto:${email}`}>{email}</a>
      <div className='contact-foot'>
        <nav aria-label='Profiles'>
          {links.map(([label, url]) => (
            <a key={label} href={url} target='_blank' rel='noopener noreferrer'>{label}</a>
          ))}
        </nav>
        <span>{data.name}, {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
