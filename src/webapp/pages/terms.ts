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
}
