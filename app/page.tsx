import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import { Ending } from "./ending";
import { Hero } from "./hero";
import { LinkDemo } from "./link-demo";
import { Ranking } from "./ranking";
import { Trip } from "./trip";
import "./landing.css";

export default function Home() {
  return (
    <>
      <header className="nav wrap">
        <Wordmark />
        <nav>
          <a href="#how" className="nav-link nav-extra">
            How it works
          </a>
          <ThemeToggle />
          <Link href="/login" className="nav-link">
            Log in
          </Link>
          <Link href="/signup" className="nav-link nav-extra text-link">
            Start free
          </Link>
        </nav>
      </header>
      <main>
        <Hero />
        <LinkDemo />
        <Trip />
        <Ranking />

        <section className="wrap deeper" aria-labelledby="deeper-title">
          <h2 id="deeper-title" className="big t2">
            &ldquo;From Reddit&rdquo; isn&rsquo;t an answer. &ldquo;From that post&rdquo; is.
          </h2>
          <dl>
            <div>
              <dt>Which site?</dt>
              <dd>reddit.com</dd>
            </div>
            <div>
              <dt>Which community?</dt>
              <dd>r/webdev</dd>
            </div>
            <div className="text-link">
              <dt>Which post, and did they sign up?</dt>
              <dd>
                <span className="hl">webdev-3, 9 signups</span>
              </dd>
            </div>
          </dl>
          <div className="thirds">
            <div>
              <h3>Chats count too</h3>
              <p>Discord and WhatsApp often don&rsquo;t say who sent a visitor. The link does.</p>
            </div>
            <div>
              <h3>Your own domain</h3>
              <p>No short links and no redirects for a moderator to distrust.</p>
            </div>
            <div>
              <h3>One post, one link, for good</h3>
              <p>Delete a link and its name is never given to another post.</p>
            </div>
          </div>
        </section>

        <section className="wrap deeper" aria-labelledby="cannot-title">
          <h2 id="cannot-title" className="big t2">
            What we can&rsquo;t answer
          </h2>
          <div className="thirds">
            <p>Someone who clicks on a phone and signs up on a laptop.</p>
            <p>Someone who reads the post and types your address later.</p>
            <p>Anyone whose ad blocker stops Sled.</p>
          </div>
          <p className="keeps">
            What we keep: a random ID in the visitor&rsquo;s browser, only after they open one of
            your links. No names, emails or IP addresses.
          </p>
        </section>
      </main>
      <Ending />
      <footer className="wrap py-8">
        <Link href="/privacy" className="act">
          Privacy: what does Sled keep?
        </Link>
      </footer>
    </>
  );
}
