# Seaview Sails & Rigging — preview site

This folder is a self-contained copy of Option B, ready to upload as a static site. All paths are relative, so it works at the domain root or under a subpath such as `username.github.io/repo/`.

**This is a design preview, not the live website.** The business site remains [seaviewsails.co.nz](https://seaviewsails.co.nz/). This preview is excluded from search engines (`robots` meta `noindex, nofollow` on every page, and `robots.txt` `Disallow: /`). Please do not treat this URL as the public listing.

A public GitHub Pages showcase lives at:

- Site: https://claudiosaccomandi.github.io/seaview-sails-preview/
- Repository: https://github.com/ClaudioSaccomandi/seaview-sails-preview

## Free showcase (no custom DNS needed)

Upload **the contents of this folder** (the files next to this README, not a zip of a parent directory):

- **GitHub Pages**: put these files at the repo root (include the empty `.nojekyll` file) and enable Pages from the default branch root. This is how the showcase above is published.
- **Cloudflare Pages** or **Netlify**: drag this folder onto their “deploy a folder” / drop zone, or connect a Git repo and set the publish directory to `site-b`.

Do not point a host at `concepts/b` if you can use this folder: the old logo files and unused assets have been left out.

To preview locally:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open http://127.0.0.1:8000/

The quote form opens a mail to `todd@seaviewsails.co.nz`. Call and email buttons are on every page (021 612 004).
