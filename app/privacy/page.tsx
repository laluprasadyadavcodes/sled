import { Question } from "@/components/question";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";

export const metadata = {
  title: "What does Sled keep? · Sled",
  description: "What Sled stores about you and your visitors, and how to have it deleted.",
};

const CONTACT = "mailtosled@yahoo.com";

// Keep this true. If Sled starts storing something new, say so here first.
const SECTIONS = [
  {
    title: "If you have an account",
    points: [
      "Your email address.",
      "If you log in with GitHub or Google: the public profile they send along, such as your name, username and picture. Sled never sees that password, and can't read your code, your mail or your files.",
      "If you log in with a Sled password: a scrambled version of it, which can't be turned back.",
      "The time, IP address and browser of your logins, kept by our login provider to protect accounts.",
      "The campaigns and links you make.",
    ],
  },
  {
    title: "If you visit a site that uses Sled",
    points: [
      "Nothing, unless you arrive through a Sled link.",
      "If you do: which link it was, when you came, whether you signed up, and a random ID saved in your browser so you are counted once.",
      "Not your name, your email, or the pages you look at. Sled doesn't save your IP address with a visit.",
    ],
  },
  {
    title: "What stays in your browser",
    points: [
      "Cookies that keep you logged in, and one that remembers your site for up to 15 minutes while you sign up.",
      "The random ID and link described above, your choice of light or dark, and a note of which answers you have seen.",
      "Sled has no advertising cookies.",
    ],
  },
  {
    title: "Who else handles it",
    points: [
      "Supabase stores the data and runs the login. Vercel runs the site. Both may keep their own technical logs, which can include IP addresses.",
      "GitHub or Google, if you choose to log in with them.",
      "Sled doesn't sell your data or use it for ads.",
    ],
  },
  {
    title: "How to have it deleted",
    points: [
      "Deleting a campaign also deletes its links and counts.",
      "To delete your account, or to ask what Sled keeps about you, write to the address below.",
      "Clearing a site's data in your browser removes the random ID.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <header className="nav wrap">
        <Wordmark />
        <nav>
          <ThemeToggle />
        </nav>
      </header>
      <main className="wrap pt-[4vh] pb-16">
        <h1 className="big t1">
          <Question>What does Sled keep</Question>
        </h1>
        <p className="mt-6 max-w-[34em] text-[20px]">
          As little as it needs to tell which post brought someone. This page covers Sled itself and the sites that use it.
        </p>
        {SECTIONS.map((section) => (
          <section key={section.title} className="mt-12 max-w-[42em]">
            <h2 className="text-[24px] font-bold">{section.title}</h2>
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5">
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        ))}
        <section className="mt-12 max-w-[42em]">
          <h2 className="text-[24px] font-bold">If you add Sled to your site</h2>
          <p className="mt-3">
            Some countries, including those in the EU and the UK, may ask you to mention the random ID in your own privacy
            notice, or to get consent for it first.
          </p>
        </section>
        <section className="mt-12 max-w-[42em]">
          <h2 className="text-[24px] font-bold">Who to ask</h2>
          <p className="mt-3">
            Write to{" "}
            <a href={`mailto:${CONTACT}`} className="act">
              {CONTACT}
            </a>
            . Last changed on 19 December 2026.
          </p>
        </section>
      </main>
    </>
  );
}
