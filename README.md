# mulyak-site — www.mulyak.com waitlist (GitHub Pages)

Static site: `index.html`, `privacy.html`, `app.js`, `styles.css`, `fonts/`, `img/`, `CNAME` (www.mulyak.com), `.nojekyll`.

- Meta Pixel 1674580934172708 loads only after the visitor taps **Agree** on the consent banner (DPDP). `Lead` fires only after a successful submit, and only for visitors who agreed.
- Leads are POSTed (text/plain JSON) to a Google Apps Script web app that appends rows to a private Google Sheet. Paste its `/exec` URL into `app.js` → `var ENDPOINT = "APPS_SCRIPT_URL";`. Script: `../mulyak-leads-apps-script/Code.gs`.
- Canonical / OG tags point at https://www.mulyak.com.
