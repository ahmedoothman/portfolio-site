import './globals.css';
import { Anybody, Hanken_Grotesk } from 'next/font/google';

const display = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--display' });
const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--body' });

export const metadata = {
  title: 'Ahmed Othman Youssef',
  description:
    'Ahmed Othman Youssef, full-stack MERN engineer building web, mobile and backend products with React, React Native, Node.js and NestJS.',
};

export default function RootLayout({ children }) {
  return (
    <html lang='en' className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
