// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  image:
    'A finished package with a program and everything it needs. It never changes, and any number of containers can be started from it.',
  container:
    'A running copy of an image, kept apart from everything else on the computer. It ends when its first program ends.',
  registry:
    'A place where images are kept, so that other computers can fetch them. Docker Hub is the best-known public one.',
  dockerfile:
    'A text file with the steps for building an image, one per line, from the base to the start command.',
  layer:
    'What one line of a Dockerfile has changed on the disk. An image is a pile of layers, and each of them can be kept and shared.',
  'multi-stage build':
    'A Dockerfile with several beginnings. The early parts build the program, and only the result is copied into the last one.',
  tag: 'The part behind the colon in the name of an image, such as 24-alpine. It can be moved to a newer image at any time.',
  'copy-on-write':
    'Many share one original, and a copy is only made for the one who changes something, at the moment of the change.',
  compose:
    'A part of Docker that reads one file with several containers, networks and volumes, and starts or stops them together.',
  'health check':
    'A small question that is asked again and again, such as “do you accept connections?”. It tells a program that runs from one that works.',
}
