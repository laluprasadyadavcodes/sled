import Link from "next/link";
import { Suspense } from "react";
import { GitHubButton } from "./github-button";
import { testLogin } from "./test-login";

export const metadata = { title: "Log in to Sled" };

async function CallbackError({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <p role="alert" className="text-[16px]">
      Login did not finish. Please try again.
    </p>
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 px-6 py-16">
      <Link href="/" className="text-[16px] font-medium">
        <span className="text-[22px] font-bold tracking-[-0.03em]">sled</span>
      </Link>
      <div className="panel flex flex-col gap-5 p-8">
        <h1 className="text-[46px] font-semibold leading-none tracking-[-0.04em]">
          Log in
        </h1>
        <p>Sled uses your GitHub account. We only read your name and email.</p>
        <GitHubButton />
        {process.env.NODE_ENV !== "production" && (
          <form action={testLogin} className="flex flex-col gap-2 border-t border-ink/15 pt-5">
            <button type="submit" className="btn-quiet self-start">
              Use the test account
            </button>
            <p className="text-[14px]">Only on your computer. Skips GitHub so you can try everything.</p>
          </form>
        )}
        <Suspense>
          <CallbackError {...props} />
        </Suspense>
      </div>
    </main>
  );
}
