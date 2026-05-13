import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/session'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const session = await getSessionFromRequest(request)

  if (pathname.startsWith('/giris')) {
    if (session) {
      const dest = session.rol === 'ADMIN' ? '/admin' : '/temsilci'
      return NextResponse.redirect(new URL(dest, request.url))
    }
    return NextResponse.next()
  }

  if (!session) {
    return NextResponse.redirect(new URL('/giris', request.url))
  }

  if (pathname.startsWith('/admin') && session.rol !== 'ADMIN') {
    return NextResponse.redirect(new URL('/temsilci', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
