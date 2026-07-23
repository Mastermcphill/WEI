// tokens.ts's spacing/radii values are CSS px-strings ("16px", "999px") since the same file
// backs Tailwind's config (apps/web, apps/admin). React Native's style values are plain numbers
// with no unit — this is the one conversion every RN consumer of those tokens needs, so it lives
// here once rather than being re-implemented per screen.
export function px(value: string): number {
  const n = Number(value.replace('px', ''));
  if (Number.isNaN(n)) throw new Error(`px(): "${value}" is not a valid px-string token`);
  return n;
}
