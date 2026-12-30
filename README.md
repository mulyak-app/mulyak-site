# mulyak-site — www.mulyak.com

Hugo site for the Mulyak waitlist, published on Cloudflare Pages. English (`en-IN`) is served at `/`. Hindi (`hi-IN`) is a real page at `/hi/`.

## Cloudflare Pages

| Setting | Value |
| --- | --- |
| `HUGO_VERSION` | `0.172.1` |
| Build command | `hugo --minify` |
| Output directory | `public` |

`HUGO_VERSION` is the Hugo Extended release this repo was built and checked with (`hugo_extended_0.172.1_linux-amd64`). Set that environment variable on the Pages project so the build uses this release.

## What Hugo generates

- `/` and `/hi/` — waitlist. Hindi text is in the HTML, not injected by JavaScript.
- `/privacy.html` — the full Privacy Policy, at that exact URL. Cloudflare Pages serves it extensionless at `/privacy`; front matter `url` keeps it a file, not `/privacy/`.
- `/delete-account.html` and `/hi/delete-account.html` — web account deletion, `noindex`. The form talks to `params.accountApiBase`. An empty Google client id hides only the Google option.
- `/terms.html` — the Terms of Use, at that exact URL. Served extensionless at `/terms`. Both legal pages share `layouts/privacy.html` and render their Markdown body into `.prose`.
- `/blog/` and `/hi/blog/` — article templates. Empty sections are `noindex` and omitted from the sitemap until a non-draft article exists.
- `/compare/` and `/compare/mulyak-vs-<app>/` — comparison templates. Same noindex rule while every comparison is a draft.
- `/sitemap.xml` — only indexable URLs. Drafts, the 404, and empty blog/compare sections are left out.
- `/404.html` — branded not-found page, `noindex`, root-absolute asset paths.

`static/robots.txt` and `static/llms.txt` are copied through unchanged. `static/app-ads.txt` is the authorised Google AdMob seller line for the Android app, copied to `/app-ads.txt`.

## Blog and comparison content

- Blog posts: `content/en/blog/<slug>.md` and `content/hi/blog/<slug>.md`. Pair translations with the same `translationKey`. The body opens with the answer, then short sections, then a "Short answers" list of `###` questions. The same questions and answers are the front matter `faq` list (`q`, `a`), which feeds the FAQPage JSON-LD. Byline (`author`) and `sources` are rendered from front matter.
- Comparisons: `content/en/compare/_index.md` (all-apps matrix) and `mulyak-vs-<app>.md`. Table cells live in front matter `rows`; the body places them with the `compare-matrix` and `vs-table` shortcodes. Do not add ratings, store badges, or a price that is not publicly listed.
- `draft: false` publishes a page. Published comparisons are indexable. `robots: "noindex"` still keeps a page out of the index and the sitemap when that field is set.
- Breadcrumb labels (Home, Blog, Compare) come from `partials/crumb-data.html`; the `breadcrumbs` front matter in Marketing's drafts is not used.

## Waitlist behavior

- Meta Pixel `1674580934172708` loads only after **Agree** on the consent banner. `Lead` fires only after a successful submit, and only for visitors who agreed.
- Leads are POSTed (`text/plain` JSON) to the Google Apps Script web app in `static/app.js` (`ENDPOINT`). The recorded language is `lang`: `en` on `/`, `hi` on `/hi/`.
- `/?lang=hi` redirects to `/hi/` and keeps UTM parameters. The redirect is `static/lang-redirect.js` (the Content-Security-Policy does not allow inline scripts).
- The consent banner writes its height to `--banner-height` so the footer can scroll clear of it.

## Website messages (B3)

`params.messagesApiBase` in `hugo.toml` is empty by default. The default `hugo --minify` build does not load the messages client, does not change the Content-Security-Policy, and does not request `/v1`.

## Web account deletion

`params.accountApiBase` defaults to `https://api.mulyak.com`. `params.googleClientId` is empty until the Web client id is issued; the page then offers SMS only. If the API URL is empty, config cannot be loaded, or no method is usable, the page shows the unavailable message and keeps the support fallback.

To turn the client on, set a bare `https` origin (no path, query, or trailing slash), for example:

```sh
HUGO_PARAMS_MESSAGESAPIBASE=https://api.example.mulyak.com hugo --minify
```

That build appends only that origin to `connect-src`, emits `<meta name="mulyak-messages-api">`, and loads `/messages.js` plus `/messages.css`. Invalid values are ignored and treated as off.

Local check:

```sh
hugo --minify
```

Draft blog and comparison pages stay out of `public/` unless you pass `-D`. Preview those into another directory, not the committed output:

```sh
hugo -D --minify -d /tmp/mulyak-draft
```
