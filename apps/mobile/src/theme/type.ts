import { fontFallback, fontFamilies } from './tokens.ts';

export type FontFamily = keyof typeof fontFamilies;
type Face = { fontFamily?: string; fontWeight?: '400' | '600' | '700' | '800' };

const bundled = (family: string | undefined): family is FontFamily => family !== undefined && Object.hasOwn(fontFamilies, family);

/**
 * What stands in for a bundled face that has not loaded: the phone's own font at the style's
 * weight. Nothing at all once the face is there, because a weight beside a bundled family sends
 * Android to look for another file. On the web an unknown family would fall to the browser's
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
export function flatFace<Style extends { fontFamily?: string | undefined }>(style: Style, loaded: ReadonlySet<string>): Omit<Style, 'fontFamily'> & Face {
  const face = standIn(style.fontFamily, loaded, false);
  if (!face) return style;
  const late: Omit<Style, 'fontFamily'> & Face = { ...style, fontWeight: face.fontWeight };
  delete late.fontFamily;
  return late;
}
