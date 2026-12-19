# Sled: turning on GitHub and Google login

Do this **before** the buttons go live. Until a provider is on, its button leads to an error page.

Both providers need this callback address. It is the same for the live site and for local testing:

`https://vlhjozgsdiwlrqozxtds.supabase.co/auth/v1/callback`

Client secrets go into Supabase only. Never into the code, the docs or a chat.

## 1. Where people may come back to

Supabase > Authentication > URL Configuration:

- Site URL: `https://sled-wheat.vercel.app`
- Redirect URLs: `https://sled-wheat.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`

## 2. GitHub

1. https://github.com/settings/applications/new
2. Name `Sled`, homepage `https://sled-wheat.vercel.app`, callback address as above. Leave Device Flow off.
3. Register, then *Generate a new client secret*.
4. Supabase > Authentication > Sign In / Providers > GitHub: turn it on, paste the client ID and secret, save.

## 3. Google

1. https://console.cloud.google.com/auth/clients: make a project named `Sled` and fill in the consent screen (External).
2. Create a client of type *Web application*. Authorised redirect URI: the callback address above.
3. Supabase > Authentication > Sign In / Providers > Google: turn it on, paste the client ID and secret, save.
4. Under *Branding*, add the home page `https://sled-wheat.vercel.app` and the privacy page `https://sled-wheat.vercel.app/privacy`. Google needs both before it lets you publish.
5. Publish the app under *Audience*. While it is in testing, only listed test users can log in.

## 4. Check by hand, for each provider

1. Sign up with a site. You land on "Two things to paste.", with a campaign named after the site.
2. Log out, log in again. You land on `/app`, with no second campaign.
3. Press Cancel on the provider's page. You land on `/login`, with a message.

Email codes and password reset are built on the branch `email-codes-auth`. They need an email sender, so a domain first.
