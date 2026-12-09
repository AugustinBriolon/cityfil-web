/**
 * French puts a space before `: ; ? !` and `%`; a plain space lets the line break there, leaving the sign alone at
 * the start of a line. This swaps it for a no-break space: regular before `:` and `%`, narrow before `; ? !`
 * (Imprimerie nationale). A number also stays with its unit ("10 km"). URLs are untouched, since they never
 * have a space before their colon.
 */
export function frenchSpacing(text: string): string {
  return text
    .replace(/[ \u00a0\u202f]+([:%])/g, "\u00a0$1")
    .replace(/[ \u00a0\u202f]+([;?!])/g, "\u202f$1")
    .replace(/(\d) (km|m|h|min|rues?|sorties?)(?=[\s.,;:!?)]|$)/g, "$1\u00a0$2");
}

type Typeset<T> = T extends string
  ? string
  : T extends (...args: never[]) => unknown
    ? T
    : T extends object
      ? { [K in keyof T]: Typeset<T[K]> }
      : T;

/** {@link frenchSpacing} on every string of a copy object; functions and other values pass through. */
export function typesetFrench<T>(value: T): Typeset<T> {
  if (typeof value === "string") return frenchSpacing(value) as Typeset<T>;
  if (Array.isArray(value)) return value.map(typesetFrench) as Typeset<T>;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, typesetFrench(item)])) as Typeset<T>;
  }
  return value as Typeset<T>;
}
