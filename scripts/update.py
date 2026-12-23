#!/usr/bin/env python3
"""Descarga los feeds RSS y genera site/data/<idioma>.json. Solo usa la librería estándar."""
import email.utils, html, json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "data"
MAX_ITEMS, MAX_PER_SOURCE, SUMMARY = 80, 30, 220

def local(tag):
    return tag.rsplit('}', 1)[-1]

def clean(text):
    text = re.sub(r'<[^>]+>', ' ', html.unescape(text or ''))
    return re.sub(r'\s+', ' ', text).strip()

def safe_url(u):
    u = (u or '').strip()
    return u if u.startswith(('https://', 'http://')) else ''

def parse_date(s):
    if not s: return None
    try:
        d = email.utils.parsedate_to_datetime(s.strip())
    except (TypeError, ValueError, IndexError):
        try: d = datetime.fromisoformat(s.strip().replace('Z', '+00:00'))
        except ValueError: return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)

def parse(xml_bytes, source):
    if b'<!DOCTYPE' in xml_bytes[:2000] or b'<!ENTITY' in xml_bytes:
        raise ValueError('XML con DOCTYPE/ENTITY rechazado')
    items = []
    for node in ET.fromstring(xml_bytes).iter():
        if local(node.tag) not in ('item', 'entry'): continue
        title = link = summary = image = ''
        date = None
        for c in node.iter():
            t = local(c.tag)
            if t == 'title' and not title: title = clean(c.text)
            elif t == 'link' and not link:
                if c.get('rel') in (None, 'alternate'): link = safe_url(c.get('href') or c.text)
            elif t in ('description', 'summary') and not summary: summary = clean(c.text)
            elif t in ('pubDate', 'date', 'published', 'updated') and not date: date = parse_date(c.text)
            elif t in ('thumbnail', 'content', 'enclosure') and not image:
                url = safe_url(c.get('url'))
                kind = (c.get('type') or c.get('medium') or 'image')
                if url and 'image' in kind: image = url
        if not (title and link): continue
        if len(summary) > SUMMARY:
            summary = summary[:SUMMARY].rsplit(' ', 1)[0] + '…'
        items.append({'title': title, 'link': link, 'summary': summary, 'image': image,
                      'source': source, 'date': date.astimezone(timezone.utc).isoformat() if date else ''})
    return items

def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (lector RSS)'})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read(5_000_000)

def merge(groups):
    limit = (datetime.now(timezone.utc) - timedelta(days=4)).isoformat()
    seen, out = set(), []
    for it in sorted((i for g in groups for i in g), key=lambda i: i['date'], reverse=True):
        key = it['link'].split('?')[0]
        if key in seen or (it['date'] and it['date'] < limit): continue
        seen.add(key); out.append(it)
    return out[:MAX_ITEMS]

def main():
    feeds = json.loads((ROOT / 'scripts' / 'feeds.json').read_text(encoding='utf-8'))
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for lang, sources in feeds.items():
        groups = []
        for name, url in sources:
            try:
                got = parse(fetch(url), name)[:MAX_PER_SOURCE]
                groups.append(got); print(f'OK    {lang} {name}: {len(got)}')
            except Exception as e:
                print(f'FALLO {lang} {name}: {e}', file=sys.stderr)
        items = merge(groups)
        if not items:
            print(f'{lang}: sin noticias nuevas, se conserva lo anterior', file=sys.stderr); continue
        total += len(items)
        (OUT / f'{lang}.json').write_text(json.dumps(
            {'updated': datetime.now(timezone.utc).isoformat(), 'items': items},
            ensure_ascii=False), encoding='utf-8')
    return 0 if total else 1

if __name__ == '__main__':
    sys.exit(main())
