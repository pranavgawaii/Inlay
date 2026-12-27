"""Exercise packaging with non-routable fixtures and no external service calls."""
import os
from unittest.mock import patch
from base64 import b64encode
from pathlib import Path
from zipfile import ZipFile
import json
from tempfile import TemporaryDirectory
from xml.etree import ElementTree
from release import FILES, build, config, DEV_KEY

origin = 'https://inlay.example.org'
repo = 'https://github.com/example/inlay'
key = 'pk_live_' + b64encode(b'clerk.inlay.example.org$').decode().rstrip('=')
env = dict(INLAY_ORIGIN=origin, INLAY_REPOSITORY=repo, CLERK_PUBLISHABLE_KEY=key)
for bad in [{'INLAY_ORIGIN': ''}, {'INLAY_ORIGIN': 'http://localhost:5204'},
            {'INLAY_REPOSITORY': 'https://github.com/example'}, {'CLERK_PUBLISHABLE_KEY': DEV_KEY}]:
    try:
        config(env | bad)
    except ValueError:
        continue
    raise AssertionError('Rejected input was accepted')

with TemporaryDirectory() as tmp:
    for index, sample in enumerate((b'/Users/example/app', b'/home/example/app', br'C:\Users\example\app')):
        with patch('release.FILES', {'example.js'}), patch('release.content', return_value=sample):
            try:
                build(Path(tmp) / ('blocked-' + str(index)), config(env))
            except ValueError as error:
                assert 'Local user directory' in str(error)
            else:
                raise AssertionError('Local path leaked into release')
    output = Path(tmp) / 'site'
    with patch.dict(os.environ, INLAY_COUNTS='0'):
        build(output, config(env))
    assert 'metrics.js' not in (output/'components/halftone/index.html').read_text()
    measured = Path(tmp) / 'measured'
    with patch.dict(os.environ, INLAY_COUNTS='1'):
        build(measured, config(env))
    for page in ['components/halftone/', 'docs/', 'privacy/']:
        assert '/assets/js/metrics.js' in (measured/page/'index.html').read_text()
    for page in ['account/', 'auth/callback/', 'demos/halftone/']:
        assert '/assets/js/metrics.js' not in (measured/page/'index.html').read_text()
    files = {p.relative_to(output).as_posix() for p in output.rglob('*') if p.is_file()}
    assert files == FILES | {'r/registry.json', '_headers', '_routes.json', '_redirects', 'robots.txt', 'sitemap.xml'}
    assert json.loads((output / '_routes.json').read_text()) == {
        'version': 1, 'include': ['/api/*', '/admin/*'], 'exclude': []}
    assert repo in (output / 'index.html').read_text()
    assert key in (output / 'assets/js/session.js').read_text()
    assert origin in (output / 'registry.json').read_text()
    assert origin in (output / 'skills/inlay-components/SKILL.md').read_text()
    assert origin in (output / 'r/inlay-skill.json').read_text()
    assert 'document.head.append(surface)' in (output / 'demos/halftone/index.html').read_text()
    assert 'document.head.append(surface)' not in (output / 'source/halftone.html').read_text()
    rules = (output / '_headers').read_text()
    assert 'sandbox allow-scripts' in rules and 'allow-same-origin' not in rules
    assert 'https://clerk.inlay.example.org' in rules
    for face in json.loads(Path("scripts/fonts.json").read_text()):
        if "file" not in face:
            continue
        asset = output / "assets/fonts" / face["file"]
        with ZipFile(asset.with_suffix(".zip")) as kit:
            assert sorted(kit.namelist()) == sorted(["font.css", "OFL.txt", asset.name])
            assert kit.read(asset.name) == asset.read_bytes()
            assert kit.read("OFL.txt") == (output / "licenses" / (face["license"] + "-OFL.txt")).read_bytes()
            assert asset.name in kit.read("font.css").decode()
    urls = {node.text for node in ElementTree.parse(output / 'sitemap.xml').findall('.//{*}loc')}
    routes = {origin + '/' + f.removesuffix('index.html') for f in FILES if f.endswith('index.html') and not f.startswith(('demos/', 'auth/', 'account/'))}
    assert urls == routes
    assert origin + '/sitemap.xml' in (output / 'robots.txt').read_text()
    for url in routes:
        html = (output / url[len(origin)+1:] / 'index.html').read_text()
        assert f'rel="canonical" href="{url}"' in html and 'https://inlay.lol/' not in html, url
    for entry in json.loads((output / 'r/registry.json').read_text())['items']:
        assert all('content' not in f for f in entry['files'])
        assert (output / 'r' / (entry['name']+'.json')).is_file()
    print(f'Checked {len(files)} release files with fixture configuration. No deployment.')
