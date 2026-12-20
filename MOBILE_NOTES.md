# Things to consider

A running list of things noticed while building the iOS app. Nothing here is done yet unless it says so.

## Needs action from you

- **Add the reset-password redirect URL in Supabase.** In the dashboard under Authentication → URL Configuration, add `https://www.ontrackle.com/reset-password` to the redirect URLs. Without it the reset link lands on the home page instead; the app still catches that and shows the new-password screen, so this is a polish item.
- **Deploy two edge functions, after the web app is deployed:** `delete-account` (new) and `send-support-email` (now requires a signed-in user). Deploying `send-support-email` before the new web code is live would break the contact form on the old site.
- **Read the Privacy Policy and Terms of Use** (`/privacy`, `/terms`). They describe what the code does today, but they are a starting draft, not legal advice. Check the list of providers and the "OpenAI receives summary statistics" line against what `generate-insights` actually sends.

## Needed before a public App Store release

- **A proper app icon.** The current one is the wordmark on white, as a placeholder.
- **"Friend posted a score" push notifications.** These need an Apple Developer account and a push key, so they wait until you have enrolled. The daily reminder is already built.
- **Privacy policy URL** for App Store Connect: `https://www.ontrackle.com/privacy` once deployed.

## Security and data

- **`scores.user_id` has no `ON DELETE CASCADE`.** Every other table cascades when a user is deleted. The new edge function works around it; a migration would fix it properly.
- **`ensureAvatarBucketExists` tries to create a storage bucket from the browser** on every avatar upload. The bucket should just exist; the call can go.
- **The `generate-insights` edge function is not in the repo.** `.gitignore` excludes `supabase/functions`, so only what was force-added is tracked. Worth un-ignoring so the deployed code is versioned.

## App experience on a phone

- **The Settings page has no tab bar or nav bar**, only a "Back to Profile" button. Fine for now, but it is the one screen that feels different.
- **Notification badge on the Profile tab** for pending friend requests and group invitations (it currently only shows on the home header).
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

- **`Settings.tsx` duplicates its whole layout for mobile and desktop** (about 900 lines). Any settings change has to be made twice.

## Later

- **Android.** `@capacitor/android` is already installed; most of the iOS work carries over.
