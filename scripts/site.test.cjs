const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const site = 'https://chenyuy001.github.io/';

test('search crawlers receive the paper and profile without executing JavaScript', () => {
    const body = html.split('<body')[1];
    assert.match(body, /Glaive: Cleaving Bandwidth and Latency Scheduling for Efficient Non-uniform All-to-All Collective Communication/);
    assert.match(body, /Optimizing Depthwise Separable Convolution on DCU/);
    assert.match(body, /I am an MPhil student/);
    assert.match(body, /Ascend Operator Challenge S9/);
    assert.match(body, /Seoul National University/);
    assert.doesNotMatch(body, /aria-busy="true"|JavaScript is needed|href="contents\//);
    assert.doesNotMatch(read('static/js/scripts.js'), /fetch\(|innerHTML/);
});

test('canonical and site name metadata identify the HTML homepage', () => {
    assert.match(html, /<title[^>]*>Chenyu Yuan（苑晨宇）<\/title>/);
    assert.ok(html.includes(`<link rel="canonical" href="${site}"`));
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    const website = data['@graph'].find(item => item['@type'] === 'WebSite');
    assert.equal(website.name, 'Chenyu Yuan（苑晨宇）');
    assert.equal(website.url, site);
    assert.doesNotMatch(read('sitemap.xml'), /\.md/);
});

test('all old Markdown addresses serve HTML redirects to valid page sections', () => {
    for (const name of ['home', 'educations', 'publications', 'awards']) {
        assert.ok(fs.statSync(path.join(root, `contents/${name}.md`)).isDirectory());
        const redirect = read(`contents/${name}.md/index.html`);
        assert.ok(redirect.includes(`http-equiv="refresh" content="0; url=${site}#${name}"`));
        assert.ok(html.includes(`id="${name}"`));
    }
    assert.doesNotMatch(read('robots.txt'), /Disallow:.*contents/);
    assert.match(read('_config.yml'), /- _content/);
});
