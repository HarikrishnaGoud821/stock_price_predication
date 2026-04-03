import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function middleware(request: NextRequest) {
    const sessionCookie = getSessionCookie(request);
    const isAuthPage = request.nextUrl.pathname.startsWith('/sign-in') || 
                       request.nextUrl.pathname.startsWith('/sign-up');

    // If no session and not on auth page, redirect to sign-in
    if (!sessionCookie && !isAuthPage) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|assets).*)',
    ],
}
