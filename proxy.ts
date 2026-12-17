import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // Skip static files, images, the tracking script and the tracking
    // endpoints. Visitors on other sites have no Sled session.
    "/((?!_next/static|_next/image|favicon.ico|sled\\.js|api/visit|api/signup|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
