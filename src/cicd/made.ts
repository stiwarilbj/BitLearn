// Pieces that many programs of this course share. They run before the edited file and stay folded.
// A file for the setup: its name, and its text on one line
export const file = (name: string, text: string) =>
  name + '=' + text.replace(/^\n+|\s+$/g, '').replaceAll('\n', '\\n')

// The small app of the cable car: may it run, what does it cost, when does the last cabin go down?
export const wind = file(
  'cable.py',
  `
MAX_WIND = 60

def may_run(wind):
    return wind <= MAX_WIND`,
)
export const windTest = file(
  'test_cable.py',
  `
from cable import may_run

def test_calm_day():
    assert may_run(20)

def test_storm():
    assert not may_run(90)`,
)
export const app = wind + '\n' + windTest
// The three steps in front of nearly every job
export const ready = `      - uses: actions/checkout@v6
      - run: pip install -q pytest`

// The ticket shop: what somebody pays, and what a family pays together. Children are a bit too expensive.
export const fares = file(
  'tickets.py',
  `
def fare(age):
    if age < 6:
        return 0
    if age < 12:
        return 12
    return 24

def bill(ages):
    return sum(fare(age) for age in ages)`,
)
