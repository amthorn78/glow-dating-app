import { fontFallback, fontFamilies } from './tokens.ts';

export type FontFamily = keyof typeof fontFamilies;
type FaceStyle = { fontFamily?: string | undefined };
export type StyleList<Style> = Style | false | null | undefined | readonly StyleList<Style>[];
type Face = { fontFamily?: string; fontWeight?: '400' | '600' | '700' | '800' };

const bundled = (family: string | undefined): family is FontFamily => family !== undefined && Object.hasOwn(fontFamilies, family);

/**
 * What stands in for a bundled face that has not loaded: the phone's own font at the style's
 * weight. Nothing at all once the face is there. The faces are loaded as the app runs, and a weight
 * beside such a family is applied to that face, which changes how it is drawn. On the web an unknown family would fall to the browser's
 * serif face, so the stack is named.
 */
export function standIn(family: string | undefined, loaded: ReadonlySet<string>, web: boolean): Face | null {
  if (!bundled(family) || loaded.has(family)) return null;
  return { fontFamily: web ? fontFallback.join(', ') : undefined, fontWeight: fontFamilies[family].fontWeight };
}

/**
 * The one flat style that a phone's text is given. React Native sends a phone what changed between
 * two styles, and in a list of styles it would miss a family that comes back when a later entry
 * goes: text already on the screen would then lose the stand-in's weight and never get its face.
 * In one object the family is absent, then there.
 */
export function flatFace<Style extends FaceStyle>(style: Style, loaded: ReadonlySet<string>): Omit<Style, 'fontFamily'> & Face {
  const face = standIn(style.fontFamily, loaded, false);
  if (!face) return style;
  const late: Omit<Style, 'fontFamily'> & Face = { ...style, fontWeight: face.fontWeight };
  delete late.fontFamily;
  return late;
}

/** As React Native joins a list of styles: a later one wins, and what is not there is passed over. */
function flatten<Style extends object>(styles: StyleList<Style>): Style {
  if (Array.isArray(styles)) return Object.assign({}, ...(styles as readonly StyleList<Style>[]).map(style => flatten(style))) as Style;
  return (styles || {}) as Style;
}

/**
 * The style that every text and field is given: on the web the list, with what stands in at its
 * end, and on a phone the one flat object that `flatFace` makes. The choice is made here alone.
 */
export function textStyle<Style extends FaceStyle>(styles: StyleList<Style>, loaded: ReadonlySet<string>, web: boolean) {
  const flat = flatten(styles);
  return web ? [styles, standIn(flat.fontFamily, loaded, true)] : flatFace(flat, loaded);
}
