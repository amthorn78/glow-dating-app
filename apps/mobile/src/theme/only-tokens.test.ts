import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

/**
 * AC1-A's checks 1 and 2: the generated token file is the one place where a colour or a text style
 * is written. Every other source file is read as syntax, so that a comment or a member's words are
 * never taken for a colour, and a colour is found in each form that React Native takes: a hex value,
 * a function such as `rgb(`, a name, a number, and the platform's own colours.
 */
const APP = fileURLToPath(new URL('../../', import.meta.url));
const EXEMPT = new Set(['src/theme/tokens.ts', 'src/theme/only-tokens.test.ts']);
const NAMES = new Set(('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan ' +
  'darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue ' +
  'firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon ' +
  'lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon ' +
  'mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid ' +
  'palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue ' +
  'tan teal thistle tomato transparent turquoise violet wheat white whitesmoke yellow yellowgreen currentcolor').split(' '));
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![0-9a-z])/i;
const FUNCTION = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;
const PLATFORM = new Set(['PlatformColor', 'DynamicColorIOS', 'DynamicColorMacOS', 'processColor']);
/** A property whose value is a colour, or holds one. */
const COLOUR_PROPERTY = /colou?r$|^(?:background|experimental_background|border|outline|fill|stroke|boxShadow|textShadow|filter|tint|caret)/i;
const TEXT_PROPERTY = new Set(['font', 'fontFamily', 'fontSize', 'fontStyle', 'fontVariant', 'fontWeight', 'letterSpacing', 'lineHeight', 'textTransform']);

type Finding = { kind: 'colour' | 'text style'; found: string };

function findings(source: string, name = 'sample.tsx'): Finding[] {
  const all: Finding[] = [];
  const add = (kind: Finding['kind'], node: ts.Node) => { all.push({ kind, found: node.getText().slice(0, 80) }); };
  /** The nearest property, attribute or variable that a value is given to. */
  const owner = (node: ts.Node): string => {
    for (let at = node.parent; at; at = at.parent) {
      if ((ts.isPropertyAssignment(at) || ts.isJsxAttribute(at) || ts.isVariableDeclaration(at)) && at.name) return at.name.getText().replace(/^['"]|['"]$/g, '');
      if (ts.isBinaryExpression(at) && at.operatorToken.kind === ts.SyntaxKind.EqualsToken) return ts.isPropertyAccessExpression(at.left) ? at.left.name.text : at.left.getText();
      if (ts.isJsxElement(at) || ts.isStatement(at)) return '';
    }
    return '';
  };
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      const value = node.text, words = value.toLowerCase().split(/[^a-z]+/);
      if (HEX.test(value) || FUNCTION.test(value) || (COLOUR_PROPERTY.test(owner(node)) && words.some(word => NAMES.has(word))) ||
        (NAMES.has(value.trim().toLowerCase()))) add('colour', node);
    }
    if (ts.isNumericLiteral(node) && /colou?r$/i.test(owner(node))) add('colour', node);
    if (ts.isIdentifier(node) && PLATFORM.has(node.text)) add('colour', node);
    if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node) || ts.isJsxAttribute(node)) &&
      TEXT_PROPERTY.has(node.name.getText().replace(/^['"]|['"]$/g, ''))) add('text style', node);
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, /\.tsx$/.test(name) ? ts.ScriptKind.TSX : undefined));
  return all;
}

const files = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? files(join(directory, entry.name)) : /\.[cm]?[jt]sx?$/.test(entry.name) ? [join(directory, entry.name)] : []);
const sources = [...files(join(APP, 'src')), join(APP, 'app.config.ts')].map(file => relative(APP, file)).filter(file => !EXEMPT.has(file));
const read = (file: string) => readFileSync(join(APP, file), 'utf8');

test('no colour is written by hand outside the generated token file', () => {
  assert.ok(sources.includes('app.config.ts') && sources.includes('src/interactions/action-button.web.tsx') && sources.length > 60);
  const found = sources.flatMap(file => findings(read(file), file).filter(({ kind }) => kind === 'colour').map(({ found }) => `${file}: ${found}`));
  assert.deepEqual(found, []);
});

test('no screen or component has a text style of its own', () => {
  // `type.ts` holds the one stand-in, and `lineHeight` in the web button only adds the browser's unit to the standard's value.
  const allowed = ['src/theme/type.ts: ', 'src/theme/tokens.test.ts: ', 'src/interactions/action-button.web.tsx: lineHeight: `${label.lineHeight}px`'];
  const found = sources.flatMap(file => findings(read(file), file).filter(({ kind }) => kind === 'text style').map(({ found }) => `${file}: ${found}`))
    .filter(line => !allowed.some(prefix => line.startsWith(prefix)));
  assert.deepEqual(found, []);
});

test('every text, field and pressable comes from the shared primitives, which hold the stand-in font and the focus ring', () => {
  const direct = sources.filter(file => file.endsWith('.tsx') && file !== 'src/components/primitives.tsx')
    .filter(file => /import\s*\{[^}]*\b(?:Text|TextInput|Pressable|TouchableOpacity|TouchableHighlight|TouchableWithoutFeedback|Button)\b[^}]*\}\s*from 'react-native'/.test(read(file)));
  assert.deepEqual(direct, []);
});

test('the scan finds each form of a colour and of a text style, and takes no words for one', () => {
  const colour = [`const a = { color: '#fff' };`, `const a = { color: '#FFFFFF80' };`, `const a = { borderColor: 'rgba(0, 0, 0, 0.5)' };`, `const a = 'hsl(20 10% 10%)';`,
    `const a = { backgroundColor: 'rebeccapurple' };`, `const a = <Path fill="red" />;`, `const a = <Path stroke={on ? 'White' : c} />;`, 'const a = { border: `1px solid green` };', 'const a = { border: `${w}px solid #123456` };',
    `const a = { backgroundColor: 0xff00ff00 };`, `const tone = PlatformColor('label');`, `style.color = 'tomato';`, `const accentColor = 'plum';`, `const list = ['black'];`];
  for (const source of colour) assert.ok(findings(source).some(({ kind }) => kind === 'colour'), source);
  const text = [`const a = { fontSize: 15 };`, `const a = { 'fontWeight': '700' };`, `const a = { lineHeight };`, `const a = <SvgText fontFamily={x} />;`, `const a = { letterSpacing: 1 };`];
  for (const source of text) assert.ok(findings(source).some(({ kind }) => kind === 'text style'), source);
  for (const source of [`// '#fff' and rgb(0, 0, 0)`, `const a = <Text>A red scarf and #abc</Text>;`, `const a = { summary: 'A silver kettle.' };`, `const a = 'Photo #1';`, `const a = { color: theme.color.text.primary };`]) {
    assert.deepEqual(findings(source), [], source);
  }
});
