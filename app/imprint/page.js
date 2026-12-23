import SiteHeader from '@/components/site-header';
import { getData } from '@/lib/portfolio';

export const metadata = { title: 'Imprint' };

export default async function Page() {
  const data = await getData();
  return (
    <>
      <SiteHeader data={data.general} />
      <main className='band'>
        <h1>Imprint</h1>
        {/* TODO: Insert your text here if you need it. */}
      </main>
    </>
  );
}
