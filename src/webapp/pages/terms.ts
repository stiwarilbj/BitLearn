// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  markup:
    'Text with signs in it that say what each piece is: a heading, a list, a link. HTML is the markup of the web.',
  dom: 'The document object model: the tree of elements that a browser builds from the text of a page. Programs, styles and screen readers all work with this tree.',
  css: 'The language that says what the elements of a page look like and where they stand. Short for cascading style sheets.',
  cascade:
    'The procedure by which a browser decides which rule counts when several rules want different things from the same element.',
  specificity:
    'The weight of a rule, as three numbers: how many IDs, how many classes and how many tags it names. The first difference decides.',
  inheritance:
    'Some properties, such as font and color, are passed on from an element to everything inside it, unless a rule says otherwise.',
  'box model':
    'Every element is a box made of four: the content, the padding around it, the border, and the margin outside.',
  'box-sizing': 'Decides what width means: only the content, or the whole box with padding and border.',
  flexbox:
    'A way to place things in a row or a column. Each part says how wide it wants to be, and how it grows or shrinks.',
  grid: 'A way to divide an area into columns and rows. The browser can work out by itself how many columns fit.',
  'container query':
    'A rule that depends on the width of the box around an element, and not on the width of the screen.',
  layout:
    'The station at which a browser works out the size and the place of every box. One change can move many others.',
  frame: 'One picture of many. At 60 frames a second, each has 16.7 milliseconds.',
  flip: 'First, last, invert, play: put something in its new place at once, push it back with a transform, and let it glide.',
  'forced layout':
    'A layout in the middle of a program, because somebody asks for a size right after a change. Also called forced reflow.',
  'main thread':
    'The one worker in a browser tab that runs your program, answers clicks, and does layout and paint. It does one thing at a time.',
  'event loop':
    'The endless circle of a browser: take the next note, do it to the end, draw a picture if one is due, take the next note.',
  microtask:
    'An urgent note that is dealt with right after the running program, before any timer, click or picture. Promises use it.',
  event:
    'Something that has happened, such as a click, a key or an answer from the server. Programs can wait for it.',
  bubbling:
    'The way of an event from the element that was hit up to the page, past every box around it.',
  delegation:
    'One listener on a parent takes care of all the children, including the ones that are added later.',
  'long task':
    'Work that keeps the main thread busy for more than 50 milliseconds in one piece. Clicks have to wait until it is over.',
  'web worker':
    'A second program next to the page, with its own thread. It can calculate, but it can’t see or change the page.',
  debounce:
    'Wait until something has been quiet for a while, and only then react once. Each new event starts the wait again.',
  throttle:
    'React at a steady pace at most, for example ten times a second, however many events come in.',
  state:
    'Everything a page knows at the moment: the list of guests, the text in a field, whether a menu is open.',
  'derived value':
    'A value that can be worked out from others, such as the number of guests from the list. It doesn’t have to be stored.',
  declarative: 'You describe what the result should look like, and not each step on the way there.',
  reconciliation:
    'Comparing the tree that is on the page with the one that is wanted, and changing only the difference.',
  'list key': 'A name tag for each row of a list, by which a library recognizes it in the next picture.',
  'history api':
    'The functions with which a page can add an entry to the browser’s history or change the top one, without loading anything.',
  immutability: 'Data is never changed, only replaced by a new version. The old one stays as it was.',
  'state machine':
    'A list of states with arrows between them. The page is always in exactly one, and only the arrows lead to others.',
  api: 'What a server promises to its apps: which questions they may ask, and what the answers look like.',
  'expand and contract':
    'Change something in three steps: add the new next to the old, wait until everybody uses the new, take the old away.',
  'n+1 problem':
    'One request for a list, and then one more for each of the N entries. Most of the time goes into the trips.',
  underfetching:
    'An answer brings less than a screen needs, so the app has to ask again. The opposite, overfetching, brings more than it needs.',
  cursor: 'A bookmark for the next page: “go on after entry 7”. It holds, whatever is added at the top.',
  'race condition': 'The result depends on which of two things happens to finish first.',
  'optimistic update':
    'The page shows a change at once, as if the server had already said yes, and takes it back if it says no.',
  cache:
    'A copy of something that would take longer to fetch again. It’s quick, and it may be out of date.',
  'stale-while-revalidate': 'Show the old copy at once, fetch a new one meanwhile, and swap them.',
  invalidation:
    'Marking a copy as out of date, so that it’s fetched again. For example after a change of your own.',
  'lost update': 'Two people save, and the second overwrites the change of the first without noticing.',
  'optimistic locking':
    'Everybody may write. When saving, a version number shows whether somebody was faster.',
  idempotent: 'Doing it twice has the same effect as doing it once.',
  session: 'The time from signing in to signing out, during which a server knows who you are.',
  'cross-site request forgery':
    'Another page makes your browser send a request to a site where you’re signed in. The cookie comes along, and it looks as if it were you.',
  'cross-site scripting':
    'Text from somebody else ends up in a page as a piece of the page, and may run as a program for everybody who opens it.',
  escaping:
    'Swapping characters that have a special meaning for a description of themselves, such as &lt; for the angle bracket.',
  iframe: 'A page within a page. It comes from its own address, and the browser keeps the two apart.',
  'content-security-policy':
    'A list that the server sends along with a page: which programs may run there, and where it may send something.',
  webhook:
    'A message that one server sends to another by itself when something has happened, such as a payment.',
  signature:
    'A number worked out from a text and a secret. It shows that the text is from somebody who knows the secret, and that nobody changed it.',
  hydration:
    'The moment when a program connects itself to a page that came ready-made from the server. Only then do the buttons react.',
  'core web vitals':
    'Three numbers for how a page feels: when you can see the most important thing, how quickly it reacts, and whether it holds still.',
  lcp: 'Largest Contentful Paint: the time until the biggest thing on the first screen has appeared. Good up to 2.5 seconds.',
  inp: 'Interaction to Next Paint: the time from a tap until the screen changes, for nearly the slowest tap of a visit. Good up to 200 milliseconds.',
  cls: 'Cumulative Layout Shift: how much of the page jumps without anybody having asked for it. Good up to 0.1.',
  '75th percentile':
    'The value that three out of four visits reach or beat. It shows the slow ones that an average hides.',
  bundler:
    'A tool that packs your files and all the packages they use into a few files for the browser.',
  'code splitting':
    'Packing a program into several files, so that the browser loads some of them only when they’re needed.',
  virtualization:
    'Building only the rows of a long list that can be seen right now, and exchanging them while somebody scrolls.',
  focus: 'The place on a page that hears the keyboard. The Tab key moves it on, and Enter presses it.',
  'live region':
    'A place on the page whose changes a screen reader speaks by itself, without anybody going there.',
}
