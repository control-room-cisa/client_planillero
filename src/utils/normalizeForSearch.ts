/**
 * Normaliza texto para búsquedas: minúsculas, sin tildes/diacríticos.
 * Ej: "Árbol" y "arbol" → "arbol"
 */
export function normalizeForSearch(
  value: string | number | null | undefined,
): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** True si el texto contiene el término de búsqueda (sin mayúsculas ni tildes). */
export function textMatchesSearch(
  haystack: string | number | null | undefined,
  needle: string | null | undefined,
): boolean {
  const q = normalizeForSearch(needle);
  if (!q) return true;
  return normalizeForSearch(haystack).includes(q);
}

/** True si alguno de los campos contiene el término de búsqueda. */
export function matchesSearch(
  fields: Array<string | number | null | undefined>,
  needle: string | null | undefined,
): boolean {
  const q = normalizeForSearch(needle);
  if (!q) return true;
  return fields.some((field) => normalizeForSearch(field).includes(q));
}
