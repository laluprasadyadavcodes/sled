// Refreshes the login session on each request, so it does not expire.
// Called from the root proxy.ts. Protecting /app comes in T1.4.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // Supabase's guide: run no code between creating the client and this call,
  // or users can be signed out at random. getClaims() also checks the token.
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims;

  // Everything under /app needs a signed-in user (A1).
  const path = request.nextUrl.pathname;
  if (!signedIn && (path === "/app" || path.startsWith("/app/"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    const redirect = NextResponse.redirect(url);
    // Keep any cookie changes, such as a cleared expired session.
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }

  // Return this exact response, so the refreshed cookies reach the browser.
  return response;
}
