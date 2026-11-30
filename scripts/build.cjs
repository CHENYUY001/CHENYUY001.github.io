// Run after editing _content or _templates; no package installation required.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const marked = require('../static/js/marked.min.js');
const yaml = require('../static/js/js-yaml.min.js');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const config = yaml.load(read('_content/config.yml'));
const site = 'https://chenyuy001.github.io/';
const sections = ['home', 'educations', 'publications', 'awards'];
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const values = Object.fromEntries(Object.entries(config).map(([key, value]) => [key, escape(value)]));
// This existing config field intentionally contains the copyright HTML entity.
values['copyright-text'] = config['copyright-text'];
marked.use({ mangle: false, headerIds: false });
for (const section of sections) values[section] = '\n' + marked.parse(read(`_content/${section}.md`));
values['script-version'] = crypto.createHash('sha256').update(read('static/js/scripts.js')).digest('hex').slice(0, 12);
values['structured-data'] = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
        { '@type': 'WebSite', '@id': site + '#website', url: site, name: config.title, alternateName: ['Chenyu Yuan', '苑晨宇'] },
        { '@type': 'Person', '@id': site + '#person', name: config.title, url: site,
          sameAs: ['https://github.com/CHENYUY001', 'https://scholar.google.com/citations?user=wGlADkwAAAAJ&hl=zh-CN'] },
    ],
}).replaceAll('<', '\\u003c');
const output = new Map();
output.set('index.html', read('_templates/index.html').replace(/\{\{([\w-]+)\}\}/g, (_, key) => {
    if (!(key in values)) throw new Error(`Unknown template field: ${key}`);
    return values[key];
}));
// Directories preserve old .md URLs: the host adds a slash and serves real HTML,
// instead of treating an HTML file with a .md extension as plain text.
for (const section of sections) {
    const target = site + '#' + section;
    output.set(`contents/${section}.md/index.html`, `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<title>${escape(config.title)}</title>
<link rel="canonical" href="${site}">
<meta http-equiv="refresh" content="0; url=${target}">
</head><body><p>This content is now on <a href="${target}">${escape(config.title)}</a>.</p></body></html>
`);
}
output.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}</loc></url></urlset>
`);
let stale = false;
for (const [file, text] of output) {
    if (process.argv.includes('--check')) {
        if (!fs.existsSync(path.join(root, file)) || read(file) !== text) { console.error(`Needs rebuild: ${file}`); stale = true; }
    } else {
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
        fs.writeFileSync(path.join(root, file), text);
    }
}
if (stale) process.exitCode = 1;
else console.log(process.argv.includes('--check') ? 'Generated pages are current.' : 'Built static homepage, legacy redirects, and sitemap.');
