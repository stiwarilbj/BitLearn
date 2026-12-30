"""Compile the checked-in Python examples into graph samples. No learner code runs here."""
from pathlib import Path
import json
import re
import math


def axis(spec):
    name, low, step = spec.split()
    return name, [number(float(low) + float(step) * i) for i in range(9)]


def number(n):
    n = round(n, 5)
    return int(n) if n == int(n) else n


def compile_course(course, count, total):
    root = Path(__file__).resolve().parents[1] / "src" / course
    units, examples = [], []
    for line in (root / 'lessons.txt').read_text().splitlines():
        if line.startswith('@'):
            units.append(dict(title=line[1:], lessons=[]))
            continue
        title, first, second, metric, code, pin, prompt, why, worked, risk, probe, challenge, *panels = line.split('|')
        units[-1]['lessons'].append(dict(title=title, prompt=prompt))
        x, xs = axis(first)
        y, ys = axis(second)
        assert len(panels) == 6, title
        comparison = []
        for h in (0, 3):
            inputs, heading, note = panels[h:h + 3]
            a, b = map(float, inputs.split())
            comparison.append(dict(column=xs.index(a), row=ys.index(b), heading=heading, note=note))
        imports = [f for f in ['exp', 'log', 'sqrt', 'tanh', 'cos', 'pi', 'sin', 'atan', 'atan2', 'floor'] if re.search(r'\b'+f+r'\b', code)]
        header = 'from math import ' + ', '.join(imports) + '\n' if imports else ''
        *body, expression = code.split('~')
        program = '\n'.join([*body, 'result = ' + expression])
        snippet = compile(header + program, title, 'exec')
        grid = []
        for b in ys:
            row = []
            for a in xs:
                scope = {x: a, y: b}
                exec(snippet, scope)
                assert math.isfinite(scope['result'])
                row.append(number(scope['result']))
            grid.append(row)
        # Choose a starter away from flat regions and a second measurement the reader can reproduce.
        start = [4, 2, 6, 3, 5, 1, 7, 0, 8]
        j, i, k = next((j, i, k) for j in start for i in start for k in [7, 1, 6, 2, 8, 0]
                       if abs(grid[j][i] - grid[j][k]) >= 0.001 and len({r[i] for r in grid}) > 1)
        starter = f'{x} = {xs[i]}'
        change = f'{x} = {xs[k]}'
        source = header + starter + f'  # Try {xs[k]} for comparison\n{y} = {ys[j]}\n' + program + '\nprint(round(result, 4))'
        assert max(map(len, source.splitlines())) <= 74, title
        examples.append(dict(x=x, y=y, xs=xs, ys=ys, metric=metric, why=why, risk=risk, probe=probe, grid=grid,
                             worked=worked, comparison=comparison, challenge=challenge, column=int(pin[0]), row=int(pin[1]),
                             i=i, j=j, k=k, source=source, fix=starter+' ~> '+change, expression=expression))

    assert len(units) == count and len(examples) == total
    for name, rows in [('outline', units), ('examples', examples)]:
        with (root / (name + '.json')).open('w') as file:
            file.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n')
