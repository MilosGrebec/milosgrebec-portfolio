# Miloš Grebec · Portfolio

Personal portfolio built with React and Vite. Content lives in `src/App.jsx`, styles in `src/styles.css`, and the public CV in `public/Milos_Grebec_CV.pdf`.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

## Deploy

```sh
npm run build
```

Publish the contents of `dist/` to the web root. Existing URLs such as `/projects`, `/about`, and `/newproject` have lightweight redirects to the corresponding sections. Email is a direct mail link and needs no service credentials.

## CV download notifications on Cloudflare Pages

Use the repository root as the Pages project root, `npm run build` as the build command, and `dist` as the output directory. The Git deployment includes the root `functions/` folder and the build copies `public/_routes.json` into `dist`. Deploying only the static output serves the PDF but skips the email endpoint.

1. Verify a sending domain in Resend and create an API key with sending access.
2. In the Pages project's **Settings → Variables and Secrets**, add the following in **Production**.

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | Resend API key. Set the type to **Secret**. |
   | `CV_ALERT_FROM` | An address on the verified domain, for example `portfolio@milosgrebec.com`. |
   | `CV_ALERT_TO` | `grebecmilos0@gmail.com` or your preferred recipient. |
   | `CV_ALERT_ORIGIN` | Optional. Defaults to `https://milosgrebec.com`. Set this if using a different canonical origin, without a trailing slash. |

3. Add a Cloudflare WAF rate limiting rule covering `/api/cv-download` and `/api/visit`, counted by source IP, with a Block action. For example, allow three requests per ten seconds per IP if your plan supports that setting. These rules protect the email notification endpoints and leave the static site and PDF available. Origin checks reject cross-site browser requests but do not replace rate limiting against direct scripted requests.
4. Deploy and click a CV link on the production domain. The PDF should download and a notification should arrive. In DevTools, a `204` from `/api/cv-download` means Resend accepted the notification or the browser requested privacy. `503` means settings are missing and `502` indicates a delivery API failure.

Each notification represents a click on a CV link. Direct links to the PDF bypass analytics. Time counts while the portfolio tab is visible, from the start of the page tracker to the click. Location is estimated from the connection by Cloudflare. No IP address, full referrer URL, raw user agent or persistent visitor ID is included in the message. Global Privacy Control and Do Not Track disable the notification. Repeated clicks within three seconds generate a single event.

For campaign attribution use `?utm_source=linkedin`, `upwork`, `github`, `google`, `wellfound` or `email`. The site sends the source category only. Untagged traffic may show as direct or unknown if a referrer is unavailable.

## Visit notifications

The portfolio also posts to `/api/visit` once when each production page first becomes visible. It uses the same `RESEND_API_KEY`, `CV_ALERT_FROM`, `CV_ALERT_TO` and optional `CV_ALERT_ORIGIN` settings as CV notifications. No new service or environment variable is required. Set `VISIT_ALERT_ENABLED=false` in Cloudflare and redeploy to disable visit and interaction emails while keeping CV notifications.

The message includes the time in Europe/Belgrade, Cloudflare's approximate city/country, the source category, the referring hostname when provided, and browser/device categories. Full referrer paths and query strings, raw IP addresses and raw user-agent strings are not emailed. Referrer hostnames that are literal IP addresses are omitted. For a tagged link such as `https://milosgrebec.com/?utm_source=linkedin`, the category is LinkedIn even if the referring hostname is unavailable. Unknown or privacy-filtered referrals appear as direct/unavailable or another website. Location, referrers and UTM tags are approximate/unverified signals, not a visitor's identity.

This feature uses no cookies, localStorage or sessionStorage. The event UUID exists only for the page opening and Resend deduplication. Switching sections or returning to the visible tab does not trigger another email. A full reload or a new tab is a new opening and can send another email. Global Privacy Control and Do Not Track suppress notifications on both client and server. Recognized bot/preview user agents and Cloudflare-verified bots are ignored where those signals are available; this is not complete bot detection. Direct PDF visits and visitors without JavaScript do not trigger this endpoint. Network failures, blocking tools, privacy preferences and rate limits can prevent an email, so this is not an exact visitor count.

The existing footer disclosure describes visits, project interactions, video playback and CV notifications. Emails are delivered to the configured private inbox; mailbox retention and handling privacy requests remain the site owner's responsibility.

Test on the deployed production domain: open the site and inspect the POST to `/api/visit`. `204` means accepted or intentionally suppressed, `400` means invalid event data, `403` means origin mismatch, `503` means missing email settings and `502` means a Resend failure. `npm run dev` never sends visit notifications; Vite alone does not serve Pages Functions.

Run the notification handler checks with `node --test tests/visit-notifications.test.js`.

## Project and video notifications

The same `/api/visit` endpoint accepts three additional actions, each with its own email subject:

- `video-play`: the introduction video first starts actual playback. The `playing` event is used, so clicking a control without playback does not count. Pausing, resuming, seeking and buffering do not send additional video emails for the same page opening.
- `project-select`: a visitor clicks a project button, including an already-selected project. The default IQOSYS selection on page load is not reported as a project interaction.
- `project-link`: a visitor opens a project's source or external site link. The email names the project and exact allowed destination, including which G Stake repository was opened. Standard clicks, Ctrl/Cmd-clicks and middle-clicks are supported without delaying navigation.

The client ignores untrusted synthetic events, hidden-page events and repeated identical actions within three seconds. The same production-only, DNT/GPC and recognized-bot rules apply. No play/pause, seek, watch-duration, screenshot or scroll tracking is added. These are action notifications, not proof of a visitor's identity or intent.

The server accepts only known action/project/destination combinations. When a project or link is changed in `src/App.jsx`, update the allowlist in `functions/api/visit.js` as well. Keep the existing `/api/visit` WAF rule enabled; rapid browsing can reach a restrictive rate limit and suppress some notifications. No new endpoint or secret is required. Build/dev-only previews do not send interaction emails.

Run all notification checks with `node --test tests/*.test.js`. These tests mock the email API and send no real mail. After deploying, check the first video playback, project selection and both G Stake source links on the canonical production domain. A `204` means accepted or intentionally suppressed, not confirmed inbox delivery.