import { type NextRequest } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

export async function middleware(request: NextRequest) {
  // This updates the user session and checks if they are logged in
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - verify (Public verification page)
     * - login (Public login page)
     * - signup (Public signup page)
     * - auth (Supabase auth endpoints)
     */
    '/((?!_next/static|_next/image|favicon.ico|verify|login|signup|auth).*)',
  ],
}