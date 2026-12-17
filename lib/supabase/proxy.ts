// Refreshes the login session on each request, so it does not expire.
// Called from the root proxy.ts. Also guards /app and the login pages.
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
  const isSignedIn = !!data?.claims;

  const path = request.nextUrl.pathname;
  const isPrivatePage = path === "/app" || path.startsWith("/app/");
  const isLoginPage = path === "/login" || path === "/signup";

  // Everything under /app needs a signed-in user (A1).
  if (!isSignedIn && isPrivatePage) return redirectKeepingCookies(request, response, "/login");
  // Someone already signed in has nothing to do on the login pages.
  if (isSignedIn && isLoginPage) return redirectKeepingCookies(request, response, "/app");

  // Return this exact response, so the refreshed cookies reach the browser.
  return response;
}

/** Redirect to `pathname`, carrying over cookie changes such as a cleared expired session. */
function redirectKeepingCookies(request: NextRequest, response: NextResponse, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}
