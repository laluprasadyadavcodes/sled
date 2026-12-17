import Link from "next/link";

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-5 pb-16 sm:px-8">
      <header className="flex items-center justify-between gap-4 py-6 text-[16px] font-medium">
        <Link href="/app" className="text-[20px] font-bold">
          sled
        </Link>
        <nav className="flex items-center gap-5">
          <Link href="/app">Campaigns</Link>
          <form action="/auth/signout" method="post">
            <button type="submit" className="min-h-11 cursor-pointer">
              Log out
            </button>
          </form>
        </nav>
      </header>
      <main className="flex flex-1 flex-col gap-6">{children}</main>
    </div>
  );
}
