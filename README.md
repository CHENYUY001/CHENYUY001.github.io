# Chenyu Yuan's academic homepage

Edit content in `_content/*.md` and site labels in `_content/config.yml`.
The page layout is `_templates/index.html`; styling is `static/css/main.css`.

After edits, regenerate and commit the output along with the sources:

```sh
node scripts/build.cjs
node scripts/build.cjs --check
```

The generator uses the bundled Markdown/YAML libraries, with no package installation.
GitHub Pages publishes from `main`. `_config.yml` excludes authoring sources.
The generated `index.html` contains all text and links without JavaScript, so
search engines and visitors with JavaScript disabled can read the full page.
JavaScript only provides navigation and optional math rendering.

Preview with `python3 -m http.server 8000 --bind 127.0.0.1`.
Local Python serves authoring files too; GitHub Pages excludes them.

Legacy `/contents/*.md` URLs are directories containing HTML redirects to their
homepage sections. Keep them crawlable so search engines can follow the redirects.
Do not replace them with raw Markdown or block them in robots.txt.

The homepage provides the canonical URL, WebSite/Person structured data and
preferred name `Chenyu Yuan（苑晨宇）`. Search engines choose their own result
labels and update them after recrawling. `sitemap.xml` lists the canonical homepage.
