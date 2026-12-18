import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <>
      <header className="nav wrap">
        <Wordmark href="/app" />
        <nav>
          <Link href="/app" className="nav-link">
            Campaigns
          </Link>
          <ThemeToggle />
          <form action="/auth/signout" method="post">
            <button type="submit" className="nav-link">
              Log out
            </button>
          </form>
        </nav>
      </header>
      <main className="pb-24">{children}</main>
    </>
  );
}
