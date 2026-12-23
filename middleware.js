import { NextResponse } from 'next/server';

// The image studio is a local tool: the deployed site answers 404 for it.
export function middleware() {
  if (process.env.NODE_ENV === 'development') return NextResponse.next();
  return new NextResponse('Not found', { status: 404 });
}

export const config = { matcher: ['/studio/:path*', '/api/studio/:path*'] };
