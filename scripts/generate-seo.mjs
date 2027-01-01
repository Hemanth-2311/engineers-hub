import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const rawSiteUrl = (process.env.SITE_URL || '').trim();
const verificationCode = (process.env.GOOGLE_SITE_VERIFICATION || '').trim();

if (!fs.existsSync(distDir)) {
  console.error('generate-seo: dist/ directory not found; run npm run build first.');
  process.exit(1);
}

const normalizeBaseUrl = (input) => {
  if (!input) return '';
  try {
    const u = new URL(input);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return `${u.origin}${u.pathname}`.replace(/\/+$/, '') + '/';
  } catch {
    return '';
  }
};

const escapeAttr = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const siteUrl = normalizeBaseUrl(rawSiteUrl);
const today = new Date().toISOString().slice(0, 10);

// 1. Always write a valid robots.txt (adding exact Sitemap line when SITE_URL is known)
const robotsLines = ['User-agent: *', 'Allow: /'];
if (siteUrl) {
  robotsLines.push(`Sitemap: ${siteUrl}sitemap.xml`);
}
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsLines.join('\n') + '\n', 'utf8');

// 2. Write sitemap.xml when SITE_URL is known
if (siteUrl) {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeAttr(siteUrl)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');
}

// 3. Inject static canonical, og:url, og:image, twitter:image, JSON-LD url, and optional Google verification into dist/index.html
const indexPath = path.join(distDir, 'index.html');
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf8');
  let htmlChanged = false;
  const additions = [];

  if (siteUrl) {
    const safeUrl = escapeAttr(siteUrl);
    const ogImg = escapeAttr(`${siteUrl}og-image.jpg`);
    if (!html.includes('rel="canonical"')) {
      additions.push(`    <link rel="canonical" href="${safeUrl}" />`);
    }
    if (!html.includes('property="og:url"')) {
      additions.push(`    <meta property="og:url" content="${safeUrl}" />`);
    }
    if (!html.includes('property="og:image"')) {
      additions.push(`    <meta property="og:image" content="${ogImg}" />`);
    }
    if (!html.includes('name="twitter:image"')) {
      additions.push(`    <meta name="twitter:image" content="${ogImg}" />`);
    }
    // Inject "url" and "image" properties into the WebApplication JSON-LD block once
    const safeJsonUrl = JSON.stringify(siteUrl).replace(/</g, '\\u003c');
    const safeJsonImg = JSON.stringify(`${siteUrl}og-image.jpg`).replace(/</g, '\\u003c');
    if (html.includes('"@type": "WebApplication",') && !html.includes('"url":')) {
      const jsonAdditions = [`"url": ${safeJsonUrl}`];
      if (!html.includes('"image":')) {
        jsonAdditions.push(`"image": ${safeJsonImg}`);
      }
      html = html.replace(
        '"@type": "WebApplication",',
        `"@type": "WebApplication",\n        ${jsonAdditions.join(',\n        ')},`
      );
      htmlChanged = true;
    }
  }

  if (verificationCode && !html.includes('name="google-site-verification"')) {
    const safeToken = escapeAttr(verificationCode.replace(/^google-site-verification=/, ''));
    additions.push(`    <meta name="google-site-verification" content="${safeToken}" />`);
  }

  if (additions.length > 0) {
    html = html.replace('</head>', `${additions.join('\n')}\n  </head>`);
    htmlChanged = true;
  }

  if (htmlChanged) {
    fs.writeFileSync(indexPath, html, 'utf8');
  }
}

console.log(
  `generate-seo: done (siteUrl=${siteUrl || 'not set'}, verification=${verificationCode ? 'set' : 'not set'})`
);
