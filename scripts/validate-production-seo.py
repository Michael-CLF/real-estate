
#!/usr/bin/env python3
"""Validate the live NavStreet website after production deployment."""

import concurrent.futures
import pathlib
import subprocess
import sys
import tempfile
import time
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET

ORIGIN = 'https://navstreet.com'
ROOT = pathlib.Path('dist/template/browser')
SNAPSHOT = pathlib.Path('.navstreet-public-listings-snapshot.json')
NS = '{http://www.sitemaps.org/schemas/sitemap/0.9}'


class TrackRedirects(urllib.request.HTTPRedirectHandler):
    def __init__(self):
        self.redirects = []

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        self.redirects.append((code, newurl))
        return super().redirect_request(
            req, fp, code, msg, headers, newurl
        )


def fetch(url):
    for attempt in range(3):
        tracker = TrackRedirects()
        opener = urllib.request.build_opener(tracker)

        request = urllib.request.Request(
            url,
            headers={
                'User-Agent': 'NavStreet-Production-SEO-Validator/1.0',
                'Cache-Control': 'no-cache'
            }
        )

        try:
            with opener.open(request, timeout=30) as response:
                return (
                    response.status,
                    response.geturl(),
                    response.headers,
                    response.read(),
                    tracker.redirects
                )

        except urllib.error.HTTPError as exc:
            if exc.code < 500 and exc.code != 429:
                return (
                    exc.code,
                    exc.geturl(),
                    exc.headers,
                    exc.read(),
                    tracker.redirects
                )

            if attempt == 2:
                raise

        except (OSError, urllib.error.URLError):
            if attempt == 2:
                raise

        time.sleep(3 * (attempt + 1))


def sitemap_urls(data):
    root = ET.fromstring(data)

    if root.tag != NS + 'urlset':
        raise ValueError('Invalid sitemap root')

    return [
        (entry.findtext(NS + 'loc') or '').strip()
        for entry in root.findall(NS + 'url')
    ]


def validate():
    errors = []

    local_sitemap = (ROOT / 'sitemap.xml').read_bytes()
    expected = sitemap_urls(local_sitemap)

    status, final, headers, live_sitemap, redirects = fetch(
        ORIGIN + '/sitemap.xml'
    )

    if status != 200 or redirects:
        print('ERROR: Production sitemap response is incorrect')
        return False

    actual = sitemap_urls(live_sitemap)

    if sorted(expected) != sorted(actual):
        print('ERROR: Production sitemap inventory differs from build')
        print('Missing:', sorted(set(expected) - set(actual)))
        print('Unexpected:', sorted(set(actual) - set(expected)))
        return False

    print(f'PASS: Production sitemap matches {len(expected)} URLs')

    with tempfile.TemporaryDirectory(
        prefix='navstreet-production-seo-'
    ) as directory:

        target = pathlib.Path(directory)
        (target / 'sitemap.xml').write_bytes(live_sitemap)

        def check_page(url):
            try:
                status, final, headers, body, redirects = fetch(url)

                if status != 200:
                    return f'HTTP {status}: {url}'

                if final != url or redirects:
                    return f'Unexpected redirect: {url} -> {final}'

                robots = headers.get('X-Robots-Tag', '').lower()

                if 'noindex' in robots or 'none' in robots:
                    return f'Unexpected X-Robots-Tag: {url}'

                relative = url[len(ORIGIN):].strip('/')
                destination = target / relative / 'index.html'
                destination.parent.mkdir(parents=True, exist_ok=True)
                destination.write_bytes(body)

                return None

            except Exception as exc:
                return f'Request failed: {url}: {exc}'

        with concurrent.futures.ThreadPoolExecutor(
            max_workers=4
        ) as executor:

            for result in executor.map(check_page, expected):
                if result:
                    errors.append(result)

        print(
            f'Production HTTP checks: {len(expected)} URLs; '
            f'{len(errors)} errors'
        )

        if not errors:
            result = subprocess.run([
                sys.executable,
                'scripts/validate-seo.py',
                '--root', str(target),
                '--snapshot', str(SNAPSHOT)
            ])

            if result.returncode != 0:
                errors.append('Production HTML SEO validation failed')

    tests = [
        ('/professionals', 200, 1, '/find-a-pro'),
        ('/professionals/', 200, 1, '/find-a-pro'),
        ('/professionals/register/', 200, 0, '/professionals/register/'),
        ('/accessibility/', 200, 0, '/accessibility/'),
        ('/best-fsbo-websites/', 200, 0, '/best-fsbo-websites/'),
        ('/homes/page/1/', 200, 1, '/homes/'),
        ('/homes/page/0/', 404, 0, '/homes/page/0/'),
        ('/homes/page/abc/', 404, 0, '/homes/page/abc/'),
        ('/blog/navstreet-seo-invalid-test/', 404, 0,
         '/blog/navstreet-seo-invalid-test/'),
        ('/navstreet-seo-invalid-test/', 404, 0,
         '/navstreet-seo-invalid-test/'),
    ]

    for path, wanted_status, wanted_redirects, wanted_final in tests:
        try:
            status, final, headers, body, redirects = fetch(ORIGIN + path)

            if (
                status != wanted_status
                or len(redirects) != wanted_redirects
                or final != ORIGIN + wanted_final
            ):
                errors.append(
                    f'Routing mismatch: {path}; '
                    f'HTTP {status}; redirects={len(redirects)}; '
                    f'final={final}'
                )
            else:
                print(f'PASS: {path} -> HTTP {status}')

        except Exception as exc:
            errors.append(f'Routing request failed: {path}: {exc}')

    for origin in (
        'http://navstreet.com',
        'http://www.navstreet.com',
        'https://www.navstreet.com'
    ):
        for path in ('/homes', '/blog', '/accessibility'):
            url = origin + path

            try:
                status, final, headers, body, redirects = fetch(url)

                if (
                    status != 200
                    or len(redirects) != 1
                    or redirects[0][0] != 301
                    or final != ORIGIN + path + '/'
                ):
                    errors.append(f'Domain normalization failed: {url}')
                else:
                    print(f'PASS: Domain normalization: {url}')

            except Exception as exc:
                errors.append(f'Domain request failed: {url}: {exc}')

    for query in ('state=California', 'state=InvalidState'):
        url = ORIGIN + '/homes/?' + query

        try:
            status, final, headers, body, redirects = fetch(url)
            robots = headers.get('X-Robots-Tag', '').lower()

            if status != 200 or 'noindex' not in robots:
                errors.append(f'Filtered marketplace indexing: {url}')
            else:
                print(f'PASS: Filtered marketplace noindex: {url}')

        except Exception as exc:
            errors.append(f'Filtered marketplace request failed: {exc}')

    for error in errors:
        print('ERROR:', error)

    print(
        f'Production SEO validation: '
        f'{len(expected)} sitemap URLs; {len(errors)} errors'
    )

    return not errors


if __name__ == '__main__':
    sys.exit(0 if validate() else 1)
