// Small jokes on the landing page. They never appear in the signed-in app.

const REF = /^[a-z0-9][a-z0-9-]{0,39}$/i;

/** The ref in this page's own address, when it looks like one of ours. */
export function readRef(search: string): string | null {
  const ref = new URLSearchParams(search).get("ref");
  return ref && REF.test(ref) ? ref.toLowerCase() : null;
}

const REPLIES: Record<string, string> = {
  mom: "Mom is an underrated channel.",
  mum: "Mum is an underrated channel.",
  me: "Sending yourself traffic. We’ve all done it.",
  nobody: "Nobody brought you. And yet, here you are.",
  test: "It works. You can stop testing.",
  sled: "That’s us. Suspicious.",
};

/** What the page says to someone who arrived with a ref, or typed one in. */
export function replyToRef(ref: string): string {
  return REPLIES[ref.replace(/-\d+$/, "")] ?? "That’s the post you came from. Sled does this for every post you write.";
}

const OPINIONS: [RegExp, string][] = [
  [/^linked ?in$/, "Agree?"],
  [/^(x|twitter)$/, "Good luck."],
  [/^(hacker ?news|hn|show hn)$/, "Someone will say they could build this in a weekend."],
  [/^product ?hunt$/, "See you at 12:01 am Pacific."],
  [/^indie ?hackers$/, "Post the revenue screenshot."],
  [/^(r\/|reddit)/, "Read the rules in the sidebar first."],
  [/^(my )?(mom|mum)$/, "She already signed up."],
];

export function opinionOn(place: string): string | null {
  const key = place.trim().toLowerCase();
  return OPINIONS.find(([pattern]) => pattern.test(key))?.[1] ?? null;
}
