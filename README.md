# barrylab.ca

The landing page of the Barry Lab sites: a photo of the lab window, with the logo and three links on the dark panel below it. It is plain HTML and CSS in `src/`, with no build step. GitHub Pages publishes `src/` on every push to `main`.

- **Words and links:** `src/index.html`
- **Layout and fade timing:** `src/landing.css`
- **Photo:** `src/window.jpg`, and a half-size copy for phones, `src/window-small.jpg`

To preview it, open `src/index.html` in a browser.

## First launch, in this order

1. Settings → Pages: set the source to GitHub Actions.
2. In your GitHub account settings → Pages, verify `barrylab.ca` (one TXT record at Rebel). This also stops anyone else claiming a subdomain.
3. Settings → Pages: set the custom domain to `barrylab.ca`.
4. At Rebel, delete the existing `A` records for `@` and `www`, then add:
   - `A` for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www`: `seanbarry-chem.github.io`
5. Tick Enforce HTTPS once the certificate is issued.

Each other subdomain has its own repository, a custom domain set there first, then a `CNAME` to `seanbarry-chem.github.io`. Don't use a wildcard (`*`) record.

## Shared look

`src/barrylab.css` holds the type, colours and menu that every barrylab.ca site shares. This page uses only its type and colours.

## Logo

The logo and icons in `src/` are the shared Barry Lab brand files. Use them unchanged, and replace them on every barrylab.ca site together.
