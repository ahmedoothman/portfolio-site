import './globals.css';
import { Anybody, Hanken_Grotesk } from 'next/font/google';

const display = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--display' });
const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--body' });

export const metadata = {
  title: 'Ahmed Othman Youssef',
  description:
    'Ahmed Othman Youssef, software engineer building web and mobile apps with React, Next.js and React Native.',
};

export default function RootLayout({ children }) {
  return (
    <html lang='en' className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
