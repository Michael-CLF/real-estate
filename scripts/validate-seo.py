"""Validate generated public HTML before upload; no network or credentials required."""
import argparse
import collections
import datetime
import json
import pathlib
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit

ORIGIN = 'https://navstreet.com'
NS = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
REQUIRED = ['/', '/homes/', '/blog/', '/accessibility/', '/professionals/register/',
            '/best-fsbo-websites/', '/homes-for-sale-by-owner/', '/list-house-for-sale-by-owner/']

class Page(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.head = self.in_title = self.in_h1 = False
        self.h1s = []
        self.titles, self.canonicals, self.descriptions, self.robots, self.links = [], [], [], [], []
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'head': self.head = True
        if self.head:
            if tag == 'title':
                self.in_title = True
                self.titles.append('')
            if tag == 'link' and 'canonical' in (a.get('rel') or '').lower().split():
                self.canonicals.append(a.get('href') or '')
            if tag == 'meta':
                name = (a.get('name') or '').lower()
                if name == 'description': self.descriptions.append(a.get('content') or '')
                if name in ('robots', 'googlebot'): self.robots.append(a.get('content') or '')
        if tag == 'a' and a.get('href'): self.links.append(a['href'])
        if tag == 'h1':
            self.in_h1 = True
            self.h1s.append('')

    def handle_endtag(self, tag):
        if tag == 'head': self.head = False
        if tag == 'title': self.in_title = False
        if tag == 'h1': self.in_h1 = False

    def handle_data(self, data):
        if self.in_title: self.titles[-1] += data
        if self.in_h1: self.h1s[-1] += data


def validate(root, snapshot):
    errors, warnings = [], []
    pages = {}
    urls = []
    tree = ET.parse(root / 'sitemap.xml').getroot()
    if tree.tag != NS + 'urlset': errors.append('Invalid sitemap root')
    for entry in tree.findall(NS + 'url'):
        locs = entry.findall(NS + 'loc')
        if len(locs) != 1:
            errors.append('Sitemap entry must have exactly one loc')
            continue
        url = (locs[0].text or '').strip()
        urls.append(url)
        u = urlsplit(url)
        if (u.scheme != 'https' or u.netloc != 'navstreet.com' or u.query or u.fragment
                or not re.fullmatch(r'/(?:[A-Za-z0-9_-]+/)*', u.path)):
            errors.append(f'Invalid sitemap URL: {url}')
            continue
        for date in entry.findall(NS + 'lastmod'):
            try:
                value = datetime.date.fromisoformat((date.text or '')[:10])
                if value > datetime.datetime.now(datetime.timezone.utc).date(): raise ValueError()
            except ValueError: errors.append(f'Invalid lastmod: {url}')
        file = root / u.path.strip('/') / 'index.html'
        if not file.is_file():
            errors.append(f'Missing HTML: {url}')
            continue
        p = Page(file.read_text(encoding='utf-8-sig'))
        pages[url] = p
        if p.canonicals != [url]: errors.append(f'Canonical mismatch: {url}: {p.canonicals}')
        if len(p.titles) != 1 or not p.titles[0].strip(): errors.append(f'Missing/duplicate title: {url}')
        if not any(h.strip() for h in p.h1s):
            errors.append(f'Missing H1 heading: {url}')
        if len(p.h1s) > 1:
            warnings.append(f'Multiple H1 headings: {url}')
        if len(p.descriptions) != 1 or not p.descriptions[0].strip(): errors.append(f'Missing/duplicate description: {url}')
        if any(re.search(r'\b(?:noindex|none)\b', x, re.I) for x in p.robots): errors.append(f'Noindex in sitemap: {url}')
    counts = collections.Counter(urls)
    errors.extend(f'Duplicate sitemap URL: {u}' for u,n in counts.items() if n > 1)
    for path in REQUIRED:
        if ORIGIN + path not in counts: errors.append(f'Missing required URL: {path}')
    data = json.loads(snapshot.read_text(encoding='utf-8-sig'))
    ids = [x['id'] for x in data['listings']]
    if not ids or len(set(ids)) != len(ids) or data['count'] != len(ids): errors.append('Invalid snapshot inventory')
    expected = {f'{ORIGIN}/listings/{i}/' for i in ids}
    actual = {u for u in urls if u.startswith(ORIGIN + '/listings/')}
    if actual != expected: errors.append(f'Listing sitemap mismatch: missing={sorted(expected-actual)}, extra={sorted(actual-expected)}')
    n = (len(ids)+11)//12
    pagination = [ORIGIN+'/homes/'] + [f'{ORIGIN}/homes/page/{i}/' for i in range(2,n+1)]
    if set(pagination[1:]) != {u for u in urls if u.startswith(ORIGIN+'/homes/page/')}:
        errors.append('Pagination sitemap mismatch')
    seen = []
    for i,url in enumerate(pagination):
        p = pages.get(url)
        if not p: continue
        links = {urljoin(url,h).split('?')[0].split('#')[0].rstrip('/')+'/' for h in p.links}
        found = {h for h in links if re.fullmatch(re.escape(ORIGIN)+r'/listings/[A-Za-z0-9_-]+/',h)}
        if len(found) != min(12,len(ids)-12*i): errors.append(f'Unexpected listing count: {url}: {len(found)}')
        seen.extend(found)
    if set(seen) != expected or len(seen) != len(expected): errors.append('Marketplace listing coverage or duplicate mismatch')
    for field in ('titles','descriptions'):
        groups = collections.defaultdict(list)
        for url,p in pages.items():
            for value in getattr(p,field): groups[value.strip()].append(url)
        for value,group in groups.items():
            if value and len(group)>1: warnings.append(f'Duplicate {field}: {", ".join(group)}')
    legacy = {'/mortgage/calculator','/blog/california-home-showing-tips','/blog/how-to-market-your-home-for-sale-without-a-realtor','/blog/where-to-list-house-for-sale-by-owner-2027'}
    for url,p in pages.items():
        for h in set(p.links):
            dest = urlsplit(urljoin(url,h))
            if dest.netloc not in ('navstreet.com', 'www.navstreet.com'):
                continue
            path = dest.path.rstrip('/')
            preferred = ORIGIN + path + '/'
            if preferred in counts:
                if dest.scheme != 'https' or dest.netloc != 'navstreet.com' or (dest.path or '/') != path + '/':
                    warnings.append(
                        f'Nonpreferred public link: {url} -> {dest.geturl()}'
                    )
            if path in legacy: warnings.append(f'Legacy link: {url} -> {dest.path}')
            elif re.fullmatch(r'/(?:blog|listings|states)/[^/]+|/homes/page/[^/]+',path):
                if path in {'/states/hawaii','/states/massachusetts','/states/new-jersey','/states/new-york'}: continue
                if ORIGIN+path+'/' not in counts: errors.append(f'Missing public link destination: {url} -> {dest.path}')
    for warning in sorted(set(warnings)): print('WARNING:',warning)
    for error in sorted(set(errors)): print('ERROR:',error)
    print(f'SEO validation: {len(urls)} URLs, {len(ids)} listings, {n} marketplace pages; {len(set(errors))} errors, {len(set(warnings))} warnings')
    return not errors

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=pathlib.Path, default=pathlib.Path('dist/template/browser'))
    parser.add_argument('--snapshot', type=pathlib.Path, default=pathlib.Path('.navstreet-public-listings-snapshot.json'))
    args = parser.parse_args()
    try: sys.exit(0 if validate(args.root,args.snapshot) else 1)
    except (OSError, ValueError, KeyError, TypeError, ET.ParseError) as exc:
        sys.exit(f'SEO validation failed: {exc}')
