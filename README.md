# BriefReady

A Next.js workspace for reviewing client requests. Use Node 24 and npm ci, then npm run dev. Open http://localhost:3000. Run npm run build and npm start for the production version.

## Configuration

Copy .env.example to .env.local if needed. Restart after edits and rebuild production deployments. Leave keys blank for the guest workflow.

- GEMINI_API_KEY is read only by the server. GEMINI_MODEL selects the structured-output model. With no key, invalid output, or service failure, the review is a limited English keyword scan. Check suggestions manually, especially negations, dates, and alternatives.
- Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY for login. In Supabase Authentication enable Google, and enter the Google web client ID and secret there. Register the Supabase provider callback URL in Google Cloud and allow the app origin in Supabase redirect settings. Choose Continue with Google on the welcome page. Add test users if the OAuth consent screen is in testing.
- Use synthetic or redacted messages with Gemini. Review settings can force rules only. Guest history stays in local storage. Signed-in history uses the Supabase projects table and owner-only RLS policies. Pending changes are cached per user on this device until saved. Retry failed writes before switching devices. Simultaneous edits are last-write-wins.
- Before public hosting configure API quota limits and host rate limits for /api/review. This endpoint allows guest requests. Set the environment variables at the host, keep .env.local private, and use HTTPS.

## Demo

Continue as guest, choose Website redesign and Analyze request. Click a quoted phrase to highlight it, compare interpretations, edit the fields and checklist, and use Copy brief or Print / PDF. Sign in to open a prefilled Gmail compose window. Add to Calendar opens Google Calendar in a new tab for both guests and members. Review the date and click Save there. A guest can copy the questions directly. Previous chat is a preview only.

