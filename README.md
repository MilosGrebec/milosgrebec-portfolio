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

3. Add a Cloudflare WAF rate limiting rule for the exact path `/api/cv-download`, counted by source IP, with a Block action. For example, allow three requests per ten seconds per IP if your plan supports that setting. The rule protects the dedicated notification endpoint and leaves the static PDF URL available.
4. Deploy and click a CV link on the production domain. The PDF should download and a notification should arrive. In DevTools, a `204` from `/api/cv-download` means Resend accepted the notification or the browser requested privacy. `503` means settings are missing and `502` indicates a delivery API failure.

Each notification represents a click on a CV link. Direct links to the PDF bypass analytics. Time counts while the portfolio tab is visible, from the start of the page tracker to the click. Location is estimated from the connection by Cloudflare. No IP address, full referrer URL, raw user agent or persistent visitor ID is included in the message. Global Privacy Control and Do Not Track disable the notification. Repeated clicks within three seconds generate a single event.

For campaign attribution use `?utm_source=linkedin`, `upwork`, `github`, `google`, `wellfound` or `email`. The site sends the source category only. Untagged traffic may show as direct or unknown if a referrer is unavailable.

## IQOSYS project note

The public project description identifies IQOSYS SAS with the client’s permission and covers only high-level responsibilities. Private code, internal architecture and operational details are intentionally excluded.
