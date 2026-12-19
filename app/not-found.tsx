import Link from "next/link";
import { Question } from "@/components/question";
import { Wordmark } from "@/components/wordmark";

export const metadata = { title: "Which page? · Sled" };

export default function NotFound() {
  return (
    <>
      <header className="nav wrap">
        <Wordmark />
      </header>
      <main className="wrap flex flex-col items-start gap-8 py-[8vh]">
        <h1 className="big text-[min(17vw,36vh)]">
          <Question>Which page</Question>
        </h1>
        <p className="text-[22px]">There&rsquo;s nothing at this address.</p>
        <Link href="/" className="btn">
          Go to the start
        </Link>
      </main>
    </>
  );
}
