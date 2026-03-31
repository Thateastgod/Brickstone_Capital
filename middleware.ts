import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/auth';
import { jwtVerify } from 'jose'; // Added for admin route protection

export async function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;

    // Protect /dashboard routes and /api/dashboard routes
    // Protect /dashboard routes and /api/dashboard routes
    // (Admin routes removed)

    // 2. Protected User Routes
    if (request.nextUrl.pathname.startsWith('/dashboard') || request.nextUrl.pathname.startsWith('/api/dashboard')) {
        const sessionCookie = request.cookies.get('session')?.value;

        if (!sessionCookie) {
            if (path.startsWith('/api/')) {
                return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
            }
            return NextResponse.redirect(new URL('/login', request.url));
        }

        const session = await decrypt(sessionCookie);
        if (!session) {
            if (path.startsWith('/api/')) {
                return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
            }
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    // 3. Protected Admin Routes
    if (request.nextUrl.pathname.startsWith('/superadmin') && !request.nextUrl.pathname.startsWith('/superadmin/login')) {
        const sessionCookie = request.cookies.get('session')?.value;

        if (!sessionCookie) {
            return NextResponse.redirect(new URL('/superadmin/login', request.url));
        }

        const session = await decrypt(sessionCookie);
        // Check for Session AND Super Admin Role
        if (!session || !session.user || session.user.role !== 'SUPER_ADMIN') {
            return NextResponse.redirect(new URL('/superadmin/login', request.url));
        }
    }

    // 4. Protected Officer Routes
    if (request.nextUrl.pathname.startsWith('/officer')) {
        const sessionCookie = request.cookies.get('session')?.value;

        if (!sessionCookie) {
            return NextResponse.redirect(new URL('/login', request.url));
        }

        const session = await decrypt(sessionCookie);
        // Check for Session AND Officer or Super Admin Role
        if (!session || !session.user || (session.user.role !== 'OFFICER' && session.user.role !== 'SUPER_ADMIN')) {
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/api/dashboard/:path*', '/superadmin/:path*', '/officer/:path*', '/api/officer/:path*'],
};
