#!/usr/bin/env python3
"""Lädt Leaflet und die Barlow-Schriften nach web/vendor/, damit die App ohne Internet startet.
Wird von GitHub Actions vor dem Bauen ausgeführt (web/vendor/ ist nicht im Repo)."""
import os
import re
import urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'vendor')
FONTS = os.path.join(ROOT, 'fonts')
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/124.0 Safari/537.36')
LEAFLET = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/'
FONT_CSS = ('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;700'
            '&family=Barlow:wght@400;500;600&display=swap')


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def main():
    os.makedirs(FONTS, exist_ok=True)
    for name in ('leaflet.min.js', 'leaflet.min.css'):
        try:
            data = get(LEAFLET + name)
            with open(os.path.join(ROOT, name), 'wb') as f:
                f.write(data)
            print('ok', name)
        except Exception as e:  # App fällt dann online auf das CDN zurück
            print('WARNUNG: konnte', name, 'nicht laden:', e)
    try:
        fonts()
    except Exception as e:  # App nutzt dann Systemschriften
        print('WARNUNG: Schriften nicht geladen:', e)


def fonts():
    css = get(FONT_CSS).decode('utf-8')
    urls = sorted(set(re.findall(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', css)))
    for i, url in enumerate(urls):
        local = 'f%02d.woff2' % i
        with open(os.path.join(FONTS, local), 'wb') as f:
            f.write(get(url))
        css = css.replace(url, 'fonts/' + local)
    with open(os.path.join(ROOT, 'fonts.css'), 'w', encoding='utf-8') as f:
        f.write(css)
    print('ok fonts:', len(urls), 'Dateien')


if __name__ == '__main__':
    main()
