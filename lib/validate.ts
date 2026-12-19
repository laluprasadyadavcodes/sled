// Checks for what users type. The database has the same rules as a backstop.

export type CampaignInput = { name: string; url: string };
export type CampaignErrors = { name?: string; url?: string };

export function checkCampaign(rawName: unknown, rawUrl: unknown) {
  const name = typeof rawName === "string" ? rawName.trim() : "";
  let url = typeof rawUrl === "string" ? rawUrl.trim() : "";
  const errors: CampaignErrors = {};

  if (!name) errors.name = "Give the campaign a name.";
  else if (name.length > 80) errors.name = "Keep the name under 80 characters.";

  if (!url) {
    errors.url = "Add your project's address, such as https://myapp.com.";
  } else {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error();
      if (!parsed.hostname.includes(".") && parsed.hostname !== "localhost") throw new Error();
      if (parsed.username || parsed.password) throw new Error(); // an email address, not a site
      url = parsed.toString();
    } catch {
      errors.url = "Use a full web address that starts with https://, such as https://myapp.com.";
    }
  }

  return Object.keys(errors).length
    ? { ok: false as const, errors }
    : { ok: true as const, value: { name, url } };
}

/** At sign up people type "myapp.com". Adds the https:// they left out. */
export function withScheme(raw: unknown): string {
  const url = typeof raw === "string" ? raw.trim() : "";
  if (!url || /^[a-z][a-z0-9+.-]*:\/\//i.test(url)) return url;
  return `${/^localhost(:|\/|$)/i.test(url) ? "http" : "https"}://${url}`;
}

/** The site typed at sign up: its address, and its host as the first campaign's name. */
export function checkSite(raw: unknown) {
  const url = withScheme(raw);
  let name = "My site"; // if the address is bad, checkCampaign says so
  try {
    name = new URL(url).host.replace(/^www\./, "").slice(0, 80) || name;
  } catch {}
  return checkCampaign(name, url);
}

export function checkPlace(raw: unknown) {
  const place = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ") : "";
  if (!place) return { ok: false as const, error: "Type where you are posting, such as r/webdev." };
  if (place.length > 80) return { ok: false as const, error: "Keep the place under 80 characters." };
  return { ok: true as const, place };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && UUID.test(value);

export type CredentialErrors = { email?: string; password?: string };
export const MIN_PASSWORD = 8;

/** Email and password for log in and sign up. */
export function checkCredentials(rawEmail: unknown, rawPassword: unknown) {
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const password = typeof rawPassword === "string" ? rawPassword : "";
  const errors: CredentialErrors = {};

  if (!email) errors.email = "Type your email address.";
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "That doesn't look like an email address. Check it for typos.";

  if (!password) errors.password = "Type a password.";
  else if (password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters.`;
  else if (password.length > 72) errors.password = "Keep the password under 72 characters.";

  return Object.keys(errors).length
    ? { ok: false as const, errors }
    : { ok: true as const, value: { email, password } };
}
