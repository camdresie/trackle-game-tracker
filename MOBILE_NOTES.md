# Things to consider

A running list of things noticed while building the iOS app. Nothing here is done yet unless it says so.

## Needed before a public App Store release

- **Deploy the `delete-account` edge function.** The code is in `supabase/functions/delete-account`. Apple requires working in-app account deletion; it has never worked on the web either.
- **Privacy policy and terms pages.** The app has neither, and App Store Connect requires a privacy policy URL.
- **Forgot-password flow.** There is no way to reset a password from the login screen. Inside the app, an emailed 6-digit code is simpler than a link, because a link opens the website rather than the app.
- **A proper app icon.** The current one is the wordmark on white, as a placeholder.
- **A native-feeling feature or two.** Apple can reject apps that are only a wrapped website (guideline 4.2). A daily "log your scores" reminder or a "your friend just posted" push notification would help, and would be useful to your parents anyway.

## Security and data

- **`send-support-email` can be abused as a mail relay.** It needs no sign-in, sends a confirmation to whatever address is in the request, and puts the name, subject and message into the email HTML unescaped. Worth requiring a signed-in user and escaping the fields.
- **`scores.user_id` has no `ON DELETE CASCADE`.** Every other table cascades when a user is deleted. The new edge function works around it; a migration would fix it properly.
- **`.env.example` lists `VITE_OPENAI_API_KEY`.** Nothing reads it now that insights run in an edge function, and any `VITE_` variable is shipped to browsers, so a real key put there would leak. Remove the line.
- **`ensureAvatarBucketExists` tries to create a storage bucket from the browser** on every avatar upload. The bucket should just exist; the call can go.
- **The `generate-insights` edge function is not in the repo.** `.gitignore` excludes `supabase/functions`, so only what was force-added is tracked. Worth un-ignoring so the deployed code is versioned.

## App experience on a phone

- **Bottom tab bar instead of the hamburger menu.** Home / Today / Leaderboard / Analytics as tabs is what iOS users expect and saves a tap on every navigation.
- **Pull to refresh** on Home, Today and Leaderboard.
- **Signup confirmation email opens the website, not the app.** It works (confirm on the web, then sign in in the app) but is a little confusing. Universal links would fix it later.
- **Dark-mode splash screen.** The splash is white only.
- **iPad.** It is supported, which means iPad screenshots are required for the App Store. Decide whether to keep it or go iPhone-only.

## Code health

- **Two Supabase clients** (`src/lib/supabase.ts` and `src/integrations/supabase/client.ts`) both manage the same session. Consolidating to one removes a class of sign-in/sign-out oddities.
- **The main JS bundle is over 500 kB.** Lazy-loading the Analytics page and charts would speed up first load on web and app start on iOS.
- **Lovable leftovers.** `lovable-tagger`, the `gptengineer.js` script and the `/lovable-uploads` paths can go if you no longer edit in Lovable.
- **AdSense is wired up with a placeholder ID** (`ca-pub-XXXXXXXXXXXXXXXX`), so it shows nothing. Either finish it for web or remove it.
- **`index.html` has a placeholder `al:ios:app_store_id`.** Fill it in after release; a Smart App Banner on the website can then point visitors to the app.
- **Both `bun.lockb` and `package-lock.json` are committed.** Keep whichever one you actually use.
- **Capacitor 7 → 9** once the project moves off Node 20.
- **Pre-existing lint and type errors** (mostly `any` types and test mocks); the tests themselves pass.

## Later

- **Android.** `@capacitor/android` is already installed; most of the iOS work carries over.
