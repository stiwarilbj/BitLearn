"""Rebuild the printable set from the same data as the app. Requires Node 22+ and ReportLab 4."""
import json
from pathlib import Path
import subprocess

from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit

root = Path(__file__).resolve().parents[1]
out = root / 'public' / 'terminal-guides'
out.mkdir(exist_ok=True)
data = json.loads(subprocess.check_output([
    'node', '--experimental-strip-types', '--input-type=module', '-e',
    "import {first,guides} from './src/terminal/reference.ts';console.log(JSON.stringify({first,guides}))",
], cwd=root))
topics = data['guides']
guides = [data['first'], *topics]
picks = {row[0] for row in guides[0]['rows']}
site = 'https://stiwarilbj.github.io/BitLearn/'
page_numbers = {g['key']: i for i, g in enumerate(guides, 3)}
ink, soft, green = '#152539', '#40546A', '#006B51'
pale, mint, blue, gold = '#F2F6FA', '#D5F5E8', '#DFEBFF', '#FFF0C2'
bold, normal, mono = 'Helvetica-Bold', 'Helvetica', 'Courier-Bold'


def box(x, y, w, h, color, r=0):
    pdf.setFillColor(HexColor(color))
    pdf.roundRect(x, 792-y-h, w, h, r, fill=1, stroke=0)


def label(x, y, s, font=normal, size=11, color=ink, width=548, lines=1):
    rows = simpleSplit(s, font, size, width)
    assert len(rows) <= lines, (s, rows)
    pdf.setFillColor(HexColor(color))
    pdf.setFont(font, size)
    for i, row in enumerate(rows):
        assert pdf.stringWidth(row, font, size) <= width+.1, row
        pdf.drawString(x, 792-y-i*(size+3), row)


def head(title, section, number):
    box(32, 28, 32, 24, ink, 6)
    label(39, 45, '>_', mono, 15, '#7FE5B4')
    label(73, 44, 'BitLearn   /   Terminal Commands', bold, 11)
    label(438, 44, section.upper(), bold, 10, green, 143)
    label(32, 86, title, bold, 27)
    box(32, 740, 548, 1, '#CFDBE4')
    label(32, 760, 'BitLearn   /   Practice in the course', bold, 10, green)
    pdf.linkURL('https://stiwarilbj.github.io/BitLearn/#terminal-commands', (32, 25, 244, 50))
    label(263, 760, 'Linux and Bash examples   /   Options vary on macOS', normal, 9, soft)
    if key == 'complete':
        number = f'{pdf.getPageNumber()} / {2+len(guides)}'
    label(540, 760, number, bold, 10)


def guide_link(guide, rect):
    if key == 'complete':
        pdf.linkRect(guide['name'], guide['key'], rect, thickness=0)
    else:
        pdf.linkURL(site + 'terminal-guides/BitLearn-' + guide['key'] + '.pdf', rect)


def chart(n):
    head('Terminal command chart', 'Quick reference', f'{n+1} / 2')
    pdf.bookmarkPage(f'chart-{n}')
    pdf.addOutlineEntry(f'Command chart {n+1}', f'chart-{n}')
    label(32, 108, 'Select a heading for examples. Green dots mark the 12 essentials.', normal, 11, soft)
    label(450, 108, 'Open the first 12', bold, 11, green)
    guide_link(guides[0], (445, 677, 578, 697))
    for col, groups in enumerate([topics[n*7:n*7+4], topics[n*7+4:n*7+7]]):
        x, y = 32 + col*281, 127
        for i, g in enumerate(groups):
            box(x, y, 267, 19, [mint, blue, gold][(i+col)%3], 4)
            label(x+8, y+13, g['name'], bold, 10.5)
            target = f"p. {page_numbers[g['key']]}" if key == 'complete' else 'PDF'
            label(x+225, y+13, target, bold, 9.5, green)
            guide_link(g, (x, 792-y-19, x+267, 792-y))
            y += 30
            for name, meaning, *_ in g['rows']:
                if name in picks:
                    box(x+2, y-6, 4, 4, green, 2)
                label(x+9, y, name, mono, 10, green if name in picks else ink, 78)
                label(x+91, y, meaning, normal, 9.7, soft, 176)
                y += 11.45
            y += 4
        assert y < 737, y
    samples = [
        ('Keep the pattern intact', "find . -name '*.txt'", 'Quotes pass the star to find. It can then match names in every folder below you.'),
        ('Count lines with fail', 'grep -i fail app.log | wc -l', 'Only the matching lines enter the pipe. The count measures lines, even if fail appears twice in one.'),
    ]
    name, code, why = samples[n]
    assert y <= 610, y
    box(x, 610, 267, 110, pale, 8)
    label(x+12, 631, name, bold, 11, green)
    label(x+12, 652, code, mono, 11)
    label(x+12, 676, why, normal, 10.5, soft, 243, 3)
    pdf.showPage()


def sheet(g):
    head(g['name'], 'Back to chart' if key == 'complete' else 'Pocket guide', '1 / 1')
    if key == 'complete':
        pdf.bookmarkPage(g['key'])
        pdf.addOutlineEntry(g['name'], g['key'])
        n = 0 if page_numbers[g['key']] <= 10 else 1
        pdf.linkRect('Back to chart', f'chart-{n}', (430, 740, 578, 764), thickness=0)
    label(32, 109, g['cue'], normal, 11.5, soft, 548, 2)
    box(32, 139, 548, 24, mint, 4)
    for x, title in [(42, 'TOOL'), (134, 'WHAT IT DOES'), (313, 'EXAMPLE   /   HOW TO READ IT')]:
        label(x, 155, title, bold, 9, green)
    h = min(40, 415 / len(g['rows']))
    for i, (name, meaning, code, tip) in enumerate(g['rows']):
        y = 164+i*h
        if i % 2 == 0:
            box(32, y, 548, h, pale)
        label(42, y+15, name, mono, 11, green, 90)
        label(134, y+15, meaning, normal, 10.5, ink, 171, 2)
        label(313, y+14, code, mono, 10.2, ink, 260)
        label(313, y+27, tip, normal, 9.25, soft, 260)
    box(32, 592, 548, 74, ink, 8)
    label(46, 615, g['demo'], mono, 11.4, '#A0F5CF', 520)
    label(46, 637, g['result'], normal, 10.6, '#FFFFFF', 520, 2)
    label(32, 687, 'REMEMBER', bold, 9, green)
    label(32, 703, g['note'], normal, 10.3, soft, 548, 3)
    pdf.showPage()


for key in ['chart', 'complete'] + [g['key'] for g in guides]:
    pdf = Canvas(str(out / f'BitLearn-{key}.pdf'), pagesize=(612, 792), invariant=True, pageCompression=1)
    pdf.setAuthor('BitLearn')
    pdf.setTitle('Terminal Commands | ' + next((g['name'] for g in guides if g['key']==key), key.title()))
    if key in ('chart', 'complete'):
        chart(0)
        chart(1)
    for g in guides:
        if key in ('complete', g['key']):
            sheet(g)
    pdf.save()
