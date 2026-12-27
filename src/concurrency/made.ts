// Python that runs before the programs of this course. It starts everyone at once and waits for them,
// so that a program only has to show the part that matters.
export const together = `import threading
import time

def together(*jobs):
    crew = [threading.Thread(target=job, name=job.__name__.capitalize()) for job in jobs]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`
// The same job for several people: everyone(sit, "Ivo", "Mara") calls sit("Ivo") and sit("Mara") at once.
export const everyone = `import threading
import time

def everyone(job, *names):
    crew = [threading.Thread(target=job, args=(name,), name=name) for name in names]
    for person in crew:
        person.start()
    for person in crew:
        person.join()
`
