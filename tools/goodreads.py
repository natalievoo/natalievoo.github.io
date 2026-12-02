# Rebuilds data/reading.js from my Goodreads "read" shelf.
#   python tools/goodreads.py            fetches the feed and writes data/reading.js
#   python tools/goodreads.py feed.xml   uses a saved copy of the feed instead
#   python tools/goodreads.py export.csv uses the library export (Goodreads > My Books > Import and export > Export library).
#                                        Use this when the feed is unavailable (it 404s since Dec 2026). Covers already in
#                                        data/reading.js are kept; new ones come from Open Library by ISBN.
# Edit PICKS and TOP below to change the book of the month and the top five; everything else comes from Goodreads.
import xml.etree.ElementTree as ET, json, re, sys, os, urllib.request
from datetime import datetime

USER = '184573168'
HERE = os.path.dirname(os.path.abspath(__file__))
out = os.path.normpath(os.path.join(HERE, '..', 'data', 'reading.js'))
CSV = len(sys.argv) > 1 and sys.argv[1].lower().endswith('.csv')
if CSV:
    root = None
elif len(sys.argv) > 1:
    root = ET.parse(sys.argv[1]).getroot()
else:
    req = urllib.request.Request(f'https://www.goodreads.com/review/list_rss/{USER}?shelf=read&per_page=200', headers={'User-Agent': 'Mozilla/5.0'})
    root = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
PALETTE = ['#2f5d8c', '#b3362b', '#3d8b7d', '#c79a5b', '#1f2a30', '#7fb3a3', '#8c5a8c', '#d98e5c', '#4a6b3a', '#5b5b7a', '#a44a5a', '#2a4a5c']
MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

# Book of the month for 2026 and the top five of 2025: a first guess from the five-star reads
PICKS = {(2026, 1): 'The Maniac', (2026, 2): 'A Gentleman in Moscow', (2026, 3): 'A Language of Dragons', (2026, 4): 'When We Cease to Understand the World',
         (2026, 5): 'The Rose Code', (2026, 6): 'Small Things Like These', (2026, 7): 'The Song of Achilles', (2026, 8): 'The Moon in the Palace', (2026, 9): 'Foster'}
TOP = {'Babel': 1, 'The Nightingale': 2, 'Homeseeking': 3, 'Ithaca': 4, 'Katabasis': 5}

def clean_title(t):
    t = re.sub(r'\s*\([^)]*#\d+[^)]*\)\s*$', '', t)      # "(Series, #1)"
    t = re.sub(r':\s*The Graphic Novel.*$', ': The Graphic Novel', t)
    return t.strip()

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

books = []
def from_csv(path):
    import csv
    # Keep the covers we already have, by id
    have = {}
    if os.path.exists(out):
        for m in re.finditer(r'id: "([^"]+)".*?cover: "([^"]+)"', open(out, encoding='utf-8').read()):
            have[m.group(1)] = m.group(2)
    rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
    for r in rows:
        if r.get('Exclusive Shelf') != 'read' or not r.get('Date Read'):
            continue
        d = datetime.strptime(r['Date Read'], '%Y/%m/%d')
        title = clean_title(r['Title'])
        b = {'id': slug(title), 'title': title, 'author': re.sub(r'\s+', ' ', r['Author']).strip(), 'year': d.year, 'month': d.month, 'stars': int(r.get('My Rating') or 0)}
        if PICKS.get((d.year, d.month)) == title: b['pick'] = True
        if title in TOP: b['top'] = TOP[title]
        isbn = re.sub(r'[^0-9X]', '', r.get('ISBN13') or '') or re.sub(r'[^0-9X]', '', r.get('ISBN') or '')
        b['cover'] = have.get(b['id']) or (f'https://covers.openlibrary.org/b/isbn/{isbn}-L.jpg?default=false' if isbn else '')
        if not b['cover']: del b['cover']
        b['spine'] = PALETTE[sum(map(ord, title)) % len(PALETTE)]
        books.append(b)
if CSV:
    from_csv(sys.argv[1])
for it in (root.iter('item') if root is not None else []):
    g = lambda k: (it.findtext(k) or '').strip()
    read = g('user_read_at')
    if not read:
        continue
    d = datetime.strptime(' '.join(read.split()[:4]), '%a, %d %b %Y')
    title = clean_title(g('title'))
    author = re.sub(r'\s+', ' ', g('author_name'))
    b = {'id': slug(title), 'title': title, 'author': author, 'year': d.year, 'month': d.month, 'stars': int(g('user_rating') or 0)}
    if PICKS.get((d.year, d.month)) == title: b['pick'] = True
    if title in TOP: b['top'] = TOP[title]
    b['cover'] = re.sub(r'\._S[XY]\d+_(?=\.jpg)', '', g('book_large_image_url') or g('book_image_url'))  # the full-size original
    b['spine'] = PALETTE[sum(map(ord, title)) % len(PALETTE)]
    books.append(b)
books.sort(key=lambda b: (b['year'], b['month'], b['title']))

def js(b):
    keys = ['id', 'title', 'author', 'year', 'month', 'stars', 'pick', 'top', 'spine', 'cover']
    parts = []
    for k in keys:
        if k not in b: continue
        v = b[k]
        parts.append(f"{k}: {json.dumps(v, ensure_ascii=False)}")
    return '        { ' + ', '.join(parts) + ' },'

lines = ["// Books, from my Goodreads 'read' shelf (goodreads.com/user/show/184573168).",
         "// `year` and `month` are when I finished it (month 1-12). `stars` is my rating, 0 = not rated.",
         "// `pick: true` is my book of that month (one a month). `top: 1..5` ranks a year's top five.",
         "// `favourite: true` would put a book on an all-time shelf at the top; none are marked yet.",
         "// `review` (a sentence) shows on the library card; `longReview` opens the book as a two-page spread.",
         "// `spine` is the colour on the shelf, `cover` the Goodreads cover image.",
         "window.READING = {",
         "    goodreads: 'https://www.goodreads.com/user/show/184573168-natalie-voo',",
         "    books: ["]
year = None
for b in books:
    if b['year'] != year:
        year = b['year']; lines.append(f"        // ─── {year} ───")
    lines.append(js(b))
lines += ["    ],", "};", ""]
open(out, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
print(len(books), 'books;', sum(1 for b in books if b['year'] == 2026), 'in 2026,', sum(1 for b in books if b['year'] == 2025), 'in 2025')
for b in books:
    if b.get('pick') or b.get('top'): print(b['year'], MONTHS[b['month']-1], b['title'], 'pick' if b.get('pick') else f"top {b['top']}")
