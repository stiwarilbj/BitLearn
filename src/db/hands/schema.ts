import { hands, lab, type Page } from '../../read/model.ts'
import { python, sql } from '../../run/model.ts'

export default {
  945: [
    hands(
      'Twice, but not a duplicate',
      'Ada is in the list twice, for two different classes. That’s fine. Bo is in there twice for the same class. Only that one is a mistake.',
      sql(
        `-- Who's in there twice?
SELECT student, class, COUNT(*) AS times
FROM registrations
GROUP BY student -- try student, class
HAVING times > 1;`,
        'Look at both columns together: `GROUP BY student, class`.',
        'GROUP BY student -- ~> GROUP BY student, class --',
        '/(?<![\\s\\S])(?![\\s\\S]*Ada)/',
        'registrations(student, class): Ada, Art; Ada, Music; Bo, Art; Bo, Art',
      ),
    ),
    hands(
      'One row for each class',
      'A row stands for one student in one class. So the same student may well show up again.',
      lab('Let student 1 take a second class, with a key of student and class.'),
    ),
  ],
  946: [
    hands(
      'What makes a row unique?',
      'If the student alone is the key, everyone can only take one class. Together, student and class describe exactly one registration.',
      sql(
        `CREATE TABLE registrations (
  student TEXT,
  class TEXT,
  PRIMARY KEY (student) -- try (student, class)
);

INSERT OR IGNORE INTO registrations VALUES ('Ada', 'Art');
-- "0 rows" means that the key is already taken.
INSERT OR IGNORE INTO registrations VALUES ('Ada', 'Music');

SELECT * FROM registrations;`,
        'Use both as the key: `PRIMARY KEY (student, class)`.',
        'PRIMARY KEY (student) ~> PRIMARY KEY (student, class)',
        'Ada | Music',
      ),
    ),
    hands(
      'A key that’s too strict',
      'A key can also turn away rows that are perfectly fine. See for yourself what happens then.',
      lab('Use only the student as the key, and see a second class with one seat turned away.'),
    ),
  ],
  947: [
    hands(
      'Does this student exist?',
      'Without a check, anyone could sign up student 9, who isn’t in the list at all. A foreign key asks the other table first.',
      sql(
        `PRAGMA foreign_keys = ON;
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE registrations (
  student INTEGER REFERENCES students(id),
  class TEXT
);
INSERT INTO students VALUES (1, 'Ada'), (2, 'Bo');

INSERT INTO registrations VALUES (2, 'Art'); -- try 9
SELECT * FROM registrations;`,
        'Sign up a student who doesn’t exist: `9`.',
        "VALUES (2, 'Art') ~> VALUES (9, 'Art')",
        'FOREIGN KEY',
      ),
    ),
    hands(
      'Nobody knows student 9',
      'The row looks fine by itself. Only a look at the student list shows that something is wrong.',
      lab('Without a key, let the foreign key turn student 9 away, with one seat.'),
    ),
  ],
  948: [
    hands(
      'An empty field slips through',
      'You may book one or two seats. The check stops the 3, but it lets an empty field through, because “unknown” isn’t “wrong”.',
      sql(
        `CREATE TABLE registrations (
  student TEXT,
  -- try INTEGER NOT NULL
  seats INTEGER CHECK (seats BETWEEN 1 AND 2)
);

INSERT OR IGNORE INTO registrations VALUES ('Ada', 3);
INSERT OR IGNORE INTO registrations VALUES ('Bo', NULL);
INSERT OR IGNORE INTO registrations VALUES ('Cy', 2);

SELECT * FROM registrations;`,
        'Forbid empty fields, too: `INTEGER NOT NULL`.',
        'seats INTEGER CHECK ~> seats INTEGER NOT NULL CHECK',
        '/(?<![\\s\\S])(?![\\s\\S]*Bo)/',
      ),
    ),
    hands(
      'One seat too many',
      'The student exists and isn’t signed up yet. Only the number of seats doesn’t work.',
      lab('With the full key and the foreign key, have student 2 fail because of three seats.'),
    ),
  ],
  949: [
    hands(
      'Who’s in a class with whom?',
      'Each row links one student with one class. If you put the table next to itself, you find everybody who shares a class.',
      sql(
        `-- Who's in a class with Ada?
SELECT DISTINCT other.student
FROM registrations AS mine
JOIN registrations AS other
  ON other.class = mine.class
WHERE mine.student = 'Ada' -- try 'Dee'
  AND other.student <> mine.student;`,
        "Look for the classmates of `'Dee'`.",
        "mine.student = 'Ada' ~> mine.student = 'Dee'",
        'Eve',
        'registrations(student, class): Ada, Art; Ada, Music; Bo, Art; Cy, Music; Dee, Dance; Eve, Dance',
      ),
    ),
    hands(
      'Two people, one class',
      'Art isn’t only for student 1. Somebody else can join, and brings a friend.',
      lab('With the full key and the foreign key, let student 2 join Art with two seats.'),
    ),
  ],
  950: [
    hands(
      'The room is in there three times',
      'Art moves to another room. If the room is copied into every row, one copy is easily forgotten. In a table of its own, there’s only one place to change.',
      sql(
        `-- Art moves to R9, but one copy gets forgotten.
UPDATE registrations SET room = 'R9'
WHERE class = 'Art' AND student <> 'Cy';

UPDATE classes SET room = 'R9' WHERE class = 'Art';

-- Where does Art take place?
SELECT DISTINCT room
FROM registrations -- try classes
WHERE class = 'Art';`,
        'Ask the table of classes instead: `FROM classes`.',
        'FROM registrations -- ~> FROM classes --',
        '/(?<![\\s\\S])(?![\\s\\S]*R1)/',
        `registrations(student, class, room): Ada, Art, R1; Bo, Art, R1; Cy, Art, R1
classes(class, room): Art, R1; Music, R4`,
      ),
    ),
    hands(
      'The same thing twice',
      'Without a key, the database doesn’t notice that it already has this row.',
      lab('With the foreign key but no other key, store the same registration twice, with two seats.'),
    ),
  ],
  951: [
    hands(
      'Ada leaves, but the visits did happen',
      'If you delete Ada, what happens to the visits? CASCADE deletes them as well, and then the statistics for Monday are wrong.',
      sql(
        `PRAGMA foreign_keys = ON;
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE visits (day TEXT, student INTEGER
  REFERENCES students(id) ON DELETE CASCADE); -- try SET NULL
INSERT INTO students VALUES (1, 'Ada'), (2, 'Bo');
INSERT INTO visits VALUES ('Monday', 1), ('Monday', 2);

DELETE FROM students WHERE name = 'Ada';

-- How many people were there on Monday?
SELECT COUNT(*) AS visitors FROM visits;`,
        'Keep the visits: `SET NULL`.',
        'ON DELETE CASCADE ~> ON DELETE SET NULL',
        '/^2$/',
      ),
    ),
    hands(
      'A row that points to nobody',
      'The key is right, and the row is wrong anyway. That’s because nobody is checking whether the student exists.',
      lab('With the full key, let in a student who doesn’t exist, with one seat.'),
    ),
  ],
  952: [
    hands(
      'The same request again',
      'The connection was bad, so the app sends the request a second time. The same thing again is fine. The same key with different content isn’t.',
      python(
        `again = ("Ada", "Art", 1)  # try 2
students = {"Ada", "Bo"}
table = {}

def register(student, course, seats):
    if student not in students:
        return "unknown student"
    if not 1 <= seats <= 2:
        return "only 1 or 2 seats"
    key = (student, course)
    if key not in table:
        table[key] = seats
        return "registered"
    # Is it the same request, or a different one?
    return "already done" if table[key] == seats else "conflict"

for request in (("Ada", "Art", 1), again, ("Zoe", "Art", 1)):
    print(*request, "->", register(*request))
print("rows:", len(table))`,
        'Ask for `2` seats the second time.',
        'again = ("Ada", "Art", 1) ~> again = ("Ada", "Art", 2)',
        'conflict',
      ),
    ),
    hands(
      'Every rule at once',
      'Student 1 is already in Art. Now the same registration comes in once more.',
      lab('With the full key and the foreign key, turn away student 1 in Art, with one seat.'),
    ),
  ],
} as Record<number, [Page, Page]>
