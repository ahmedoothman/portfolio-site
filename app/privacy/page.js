import SiteHeader from '@/components/site-header';
import { getData } from '@/lib/portfolio';

export const metadata = { title: 'Privacy statement' };

export default async function Page() {
  const data = await getData();
  return (
    <>
      <SiteHeader data={data.general} />
      <main className='band'>
        <h1>Privacy statement</h1>
        {/* TODO: Insert your text here if you need it. */}
      </main>
    </>
  );
}
