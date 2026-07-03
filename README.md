# Brochi — Agency Website

A cinematic, glassmorphism-styled site for **Brochi** (AI Integration · No-Code
Development · Cybersecurity Marketing), built in plain HTML/CSS/JS — no
framework, no build step, no backend required.

```
brochi-website/
├── index.html
├── css/styles.css
├── js/main.js
├── assets/            ← put your real images/videos here
├── .gitignore
└── README.md
```

## 1. Run it locally

No build tools needed. Just open `index.html` in a browser, or serve it:

```bash
npx serve .
```

## 2. Publish on GitHub Pages

1. Create a new repository on GitHub.
2. Upload the contents of this folder (`index.html`, `css/`, `js/`,
   `README.md`) via **Add file → Upload files** in the repo's browser UI —
   or push it with `git` if you prefer the command line.
3. Go to the repo's **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**, pick `main` and
   `/ (root)`, then **Save**.
5. Your site goes live at `https://<your-username>.github.io/<repo-name>/`
   within a minute or two.

## 3. How leads reach you (no backend)

The contact form and newsletter signup don't call any server. When someone
submits either form, the site opens **their own email app** with a message
already addressed and filled in to `brochiagen@gmail.com` — they just hit
send. This means:

- Nothing to deploy, host, or pay for.
- No database, no server, nothing that can be hacked on your end for this
  feature specifically.
- The trade-off: it only works if the visitor has an email app configured
  on their device (desktop mail apps, or a phone with Mail/Gmail set up).
  Someone browsing on a device with no mail client configured (rare, but it
  happens) would need to email you manually instead — the visible contact
  email in the footer and hero-adjacent contact section covers that case.

If you later want form submissions collected automatically into an inbox or
spreadsheet without visitors needing a mail client, a service like
Formspree or Web3Forms can be dropped in without you having to run your own
server — ask if you'd like that wired in.

## 4. Payments

- **PayPal**: buttons use real monthly subscription Plan IDs created in the
  PayPal dashboard, wired into `PAYPAL_PLAN_IDS` in `js/main.js`. The
  client ID in `CONFIG.PAYPAL_CLIENT_ID` is a *public* identifier — safe to
  have in frontend code.
- If a PayPal button ever shows an error, it's almost always an ad
  blocker/privacy extension in the visitor's browser blocking PayPal's
  script — this is common and not something you can fully prevent, though
  the visible contact email is always there as a fallback so a lead is
  never lost. Open the browser console (F12) on the live site to see the
  logged reason if you want to double-check.
- **Never** put your PayPal **Secret** (different from the Client ID)
  anywhere in this frontend code.

## 5. Security — what's already built in

- Strict `Content-Security-Policy` meta tag restricting which domains can
  load scripts, styles, fonts, frames and connections.
- `X-Content-Type-Options: nosniff` and a conservative `Referrer-Policy`.
- No third-party animation/scroll libraries — every effect (smooth scroll,
  particles, reveals, magnetic buttons, tilt) is hand-written vanilla JS,
  minimising supply-chain risk from external packages.
- All user input is escaped/encoded before use and never inserted via
  `innerHTML`.
- A honeypot field on the lead form to filter basic bots.

No website can be made "unhackable" — be wary of anyone who promises that.
With no backend and no database, this site's attack surface is about as
small as a real business site gets: there's no server to compromise, no
credentials to leak, and no database to breach. The main thing worth doing
over time is enabling GitHub's **Dependabot alerts** and **secret
scanning** on the repo (Settings → Security), and keeping an eye on your
PayPal dashboard for anything unexpected.

## 6. Customizing

- Replace the gradient placeholder media (`.gallery-card-media`,
  `.masonry-media`) with real photography/video in `assets/` — swap the CSS
  background for `background-image` or drop in an `<img>`/`<video>` tag.
- Swap the case-study and testimonial copy in `index.html` for real client
  results once you have them.
- Brand colors, fonts and spacing all live as CSS custom properties at the
  top of `css/styles.css` under `:root`.
