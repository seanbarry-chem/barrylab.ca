# barrylab.ca

The front page of the Barry Lab sites: one layer per site, with a search over every chapter and section. Plain HTML, built by one Node script with no packages. GitHub Pages rebuilds it on every push to `main` and once a day.

## Change what it shows

Everything is in `sites.json`. Order in the file is order on the page.

- **Add a site:** copy an entry and change `id`, `title`, `url`, `status` and `about`. Give the new `id` a colour in `src/style.css`, beside the others (`.group{--bg:...}`).
- **Launch a site:** change its `status` from `building` to `live`. Its address and chapters become links. For entries in `pages`, also add a `path`, such as `"path": "people/"`.
- **`status`** is `live`, `building` or `planned`. It also sets how full the row of atoms is.
- **`index`: "search.json"** marks a Quarto book. Once it is live, its chapter list is read from the book at every build, so new chapters appear within a day. If the book can't be reached, the saved list in `catalog.json` is used.

GitHub pauses the daily build after 60 days without a commit to this repository. Any push, or the Enable button under Actions, starts it again.

## Preview

`node tools/build.mjs`, then open `_site/index.html`.

## First launch, in this order

1. Settings → Pages: set the source to GitHub Actions.
2. In your GitHub account settings → Pages, verify `barrylab.ca` (one TXT record at Rebel). This also stops anyone else claiming a subdomain.
3. Settings → Pages: set the custom domain to `barrylab.ca`.
4. At Rebel, delete the existing `A` records for `@` and `www`, then add:
   - `A` for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www`: `seanbarry-chem.github.io`
5. Tick Enforce HTTPS once the certificate is issued.

Each other subdomain has its own repository, a custom domain set there first, then a `CNAME` to `seanbarry-chem.github.io`. Don't use a wildcard (`*`) record.

## Logo

The wordmark and icons in `src/` are the shared Barry Lab brand files. Use them unchanged, and replace them on every barrylab.ca site together.
