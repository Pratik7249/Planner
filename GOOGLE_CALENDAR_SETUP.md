# Google Calendar setup for this Next.js planner

## No-setup option

Enter a dated thought in Clear your head, press Add, then use **Add to Google Calendar** on the capture card. The Google event form opens with the title/date/time prefilled. **Press Save there** to create the event. Opening the form alone is not confirmation that it was saved.

## Automatic sync and reading the current week

This app needs its own Google OAuth web client ID. ChatGPT’s Google Calendar connection cannot be embedded into the downloaded project. A client ID is public; do not paste a client secret.

1. Create/select a Google Cloud project and enable Google Calendar API.
2. Configure the Google Auth Platform consent screen. If using Testing, add your Google account as a test user.
3. Create a Web application OAuth client.
4. Add the real app origin to Authorized JavaScript origins. With the existing default Next.js server, use both:

   ```text
   http://localhost
   http://localhost:3000
   ```

   For deployment or a different port, add that exact origin too. The preview connection dialog displays its actual origin. No redirect URI or client secret is used by this token-popup flow.

5. Request/permit these scopes:

   ```text
   https://www.googleapis.com/auth/calendar.events.owned
   https://www.googleapis.com/auth/calendar.calendarlist.readonly
   ```

6. Run the planner, click Connect Google Calendar in Today, paste the client ID ending in `.apps.googleusercontent.com`, and press Sign in with Google.
7. Choose an owned calendar. Enable automatic sending for newly captured dated thoughts if desired.

Once authenticated, new captures create real Google events. Refresh week imports the selected calendar into Today’s timeline. Imported Google events open in Google for editing. Already-synced local captures can send edits back when connected. Expired access requires reconnecting; the token stays in memory only, and is not saved in localStorage or backups.

Deleting a local block does not silently delete its Google event; the UI explains that. Reference sample blocks and existing local blocks are not bulk-uploaded on connection. The browser-only connection does not run or refresh tokens while the app is closed, and it is lost when the Today view is unloaded.

The date parser supports `24th Jan 2 pm`, month-first dates, explicit years, numeric DD/MM dates, ISO dates, weekdays, today and tomorrow. Without an explicit year it chooses the next occurrence. All event times in this version use Asia/Kolkata. Undated thoughts remain in the inbox. Calendar blocks use 60 minutes by default; edit to change the duration.

Official references:

- https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid
- https://developers.google.com/identity/oauth2/web/guides/use-token-model
- https://developers.google.com/workspace/calendar/api/v3/reference/events/insert

## Original Week view

Events imported through Today’s Google Calendar connection are passed to the original Week calendar as read-only external events. Its Google connection button returns to Today, where the supported OAuth connection is configured. Calendar file import from the original view is also preserved.
