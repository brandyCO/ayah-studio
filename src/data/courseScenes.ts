// A course unit's landmark on the path (thread "Plan going native" draws it): a living picture of a THING its own
// hadiths name, never a person and never an interpretation. Checked against the unit's text word by word; a unit
// with no such thing returns null and the path uses its neutral pieces (lantern, lamp, ornament, arch, dome).
const SCENES: Record<string, Record<string, string>> = {
  // Arba'in: h12 = hadith 19, "The pens have been lifted, and the scrolls have dried."
  arbain: { h12: 'pen' },
};
export function unitScene(course: string, unitId: string): string | null {
  return SCENES[course]?.[unitId] ?? null;
}
