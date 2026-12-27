"""Build a static release directory without changing the running preview."""
import json
import os
import re
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from public_site import (COMMON, demo_policy, DEV_KEY, FILES, ROOT, SOURCE_POLICY,
                         app_policy, clerk_domain, content)

LOCAL = 'http://127.0.0.1:5204'
HOST = re.compile(r'https://(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}')
REPO = re.compile(r'https://github\.com/[a-zA-Z0-9-]+/[a-zA-Z0-9_][a-zA-Z0-9_.-]*')


def config(env):
    env = {"INLAY_ORIGIN": "https://inlay.lol", **env}
    names = ('INLAY_ORIGIN', 'INLAY_REPOSITORY', 'CLERK_PUBLISHABLE_KEY')
    missing = [key for key in names if not env.get(key)]
    if missing:
        raise ValueError('Missing release configuration: ' + ', '.join(missing))
    origin, repo, key = (env[key] for key in names)
    if not HOST.fullmatch(origin) or origin.endswith(('.local', '.localhost', '.test', '.invalid', '.example')):
        raise ValueError('INLAY_ORIGIN must be a public HTTPS origin without a path')
    if not REPO.fullmatch(repo):
        raise ValueError('INLAY_REPOSITORY must identify a GitHub repository')
    if not re.fullmatch(r'pk_live_[a-zA-Z0-9_-]+={0,2}', key):
        raise ValueError('A production Clerk browser publishable key is required')
    try:
        domain = clerk_domain(key)
    except ValueError:
        raise ValueError('Invalid Clerk publishable key encoding') from None
    if domain.endswith('.clerk.accounts.dev') or not HOST.fullmatch('https://' + domain):
        raise ValueError('Invalid production Clerk host')
    return origin, repo, key


def headers(key):
    # Static host redirects and header precedence must be checked before launch.
    rules = ['/*', *[f'  {name}: {value}' for name, value in COMMON.items()],
             '  Cache-Control: no-cache', '  Strict-Transport-Security: max-age=31536000']
    # Keep edge-injected scripts out of previews and downloadable HTML.
    rules.extend(['/demos/*', '  Cache-Control: no-transform'])
    for path in ('/', '/index.html', '/404*', '/account/*', '/auth/*', '/community/*',
                 '/components/*', '/docs/*', '/fonts/*', '/privacy/*'):
        rules.extend([path, '  Content-Security-Policy: ' + app_policy(key)])
    for file in sorted(FILES):
        if file.startswith('demos/') and file.endswith('/index.html'):
            route = '/' + file.removesuffix('index.html')
            for path in (route, '/' + file):
                rules.extend([path, '  Content-Security-Policy: ' + demo_policy(file)])
    rules.extend(['/react/*', '  Content-Security-Policy: ' + SOURCE_POLICY,
                  '  Content-Disposition: attachment',
                  '/source/*', '  Cache-Control: no-transform', '  Content-Security-Policy: ' + SOURCE_POLICY,
                  '  Content-Disposition: attachment'])
    return '\n'.join(rules) + '\n'


def build(output, settings):
    origin, repo, key = settings
    output.mkdir(parents=True, exist_ok=False)
    for path in sorted(FILES):
        data = content(path)
        if (os.environ.get('INLAY_COUNTS') == '1' and path.endswith('index.html')
                and not path.startswith(('account/', 'auth/', 'demos/'))):
            data = data.replace(b'</body>', b'<script type="module" src="/assets/js/metrics.js"></script></body>')
        if path == 'assets/js/session.js':
            if data.count(DEV_KEY.encode()) != 1:
                raise ValueError('Unexpected Clerk configuration')
            data = data.replace(DEV_KEY.encode(), key.encode())
        if path == 'registry.json':
            registry = json.loads(data)
            registry['homepage'] = origin
            data = (json.dumps(registry, indent=2, ensure_ascii=False) + '\n').encode()
        if path == 'CONTRIBUTING.md':
            data = data.replace(LOCAL.encode(), origin.encode()).replace(b'Open [the preview]', b'Open [the site]')
        if path in ('skills/inlay-components/SKILL.md', 'r/inlay-skill.json') or path.endswith('index.html'):
            data = data.replace(b'https://inlay.lol', origin.encode())
        if path == 'assets/js/session.js':
            data = data.replace(b'selected development instance', b'configured production instance')
        if path.endswith(('.html', '.md')):
            data = data.replace(b'https://github.com/pranavgawaii/inlay', repo.encode())
        if path.endswith('.html') and b'class="github-link"' in data:
            data = data.replace(b'class="github-link" href="https://github.com/pranavgawaii"',
                                f'class="github-link" href="{repo}"'.encode())
            data = data.replace(b'Pranav on GitHub', b'Inlay on GitHub').replace(b'Pranav Gawai on GitHub', b'Inlay on GitHub')
            if f'class="github-link" href="{repo}"'.encode() not in data:
                raise ValueError('Incorrect repository link in ' + path)
        if path.endswith(('.js', '.md', '.html', '.json', '.css')) and re.search(
                rb'pk_test_|sk_(?:live|test)_|https?://(?:127\.0\.0\.1|localhost)[:/]', data):
            raise ValueError('Development URL or disallowed key in ' + path)
        if path.endswith(('.js', '.md', '.html', '.json', '.css')) and re.search(
                rb'/(?:Users|home)/[^/\s]+/|[A-Za-z]:[\\/]+Users[\\/]+', data):
            raise ValueError('Local user directory in ' + path)
        target = output / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    # The directory requires registry.json beside its installable items.
    (output / 'r/registry.json').write_bytes((output / 'registry.json').read_bytes())
    (output / '_headers').write_text(headers(key))
    (output / '_routes.json').write_text(json.dumps({
        'version': 1,
        'include': ['/api/*', '/admin/*'],
        'exclude': [],
    }, separators=(',', ':')) + '\n')
    (output / '_redirects').write_text(
        '/components/partyhat/ /components/potterhead/ 301\n'
        '/r/partyhat.json /r/potterhead.json 301\n'
        '/r/partyhat-react.json /r/potterhead-react.json 301\n'
        '/react/partyhat.tsx /react/potterhead.tsx 301\n'
    )
    (output / 'robots.txt').write_text('User-agent: *\nDisallow: /auth/\nDisallow: /account/\n'
                                       'Disallow: /source/\nDisallow: /demos/\nSitemap: '+origin+'/sitemap.xml\n')
    routes = sorted('/' + path.removesuffix('index.html') for path in FILES
                    if path.endswith('index.html') and not path.startswith(('auth/', 'account/', 'demos/')))
    urls = ''.join(f'  <url><loc>{origin}{route}</loc></url>\n' for route in routes)
    (output / 'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                        + urls + '</urlset>\n')


if __name__ == '__main__':
    try:
        settings = config(os.environ)
        with TemporaryDirectory(dir=ROOT) as temp:
            stage = Path(temp) / 'site'
            build(stage, settings)
            dest = ROOT / 'dist'
            if dest.exists():
                if dest.is_symlink() or not (dest / '_headers').is_file():
                    raise ValueError('Review existing dist directory before replacing it')
                backup = Path(temp) / 'previous'
                dest.rename(backup)
                try:
                    stage.rename(dest)
                except OSError:
                    backup.rename(dest)
                    raise
            else:
                stage.rename(dest)
        print('Built local dist/ only. No external deployment was performed.')
    except ValueError as error:
        sys.exit(str(error))
