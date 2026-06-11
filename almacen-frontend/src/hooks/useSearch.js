import { useState, useMemo } from "react";

/**
 * Hook para filtrar una lista de objetos por texto.
 * @param {Array}    items  - lista original
 * @param {string[]} fields - campos en los que buscar
 */
export function useSearch(items, fields) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter((item) =>
      fields.some((f) => String(item[f] ?? "").toLowerCase().includes(q))
    );
  }, [items, query, fields]);

  return { query, setQuery, filtered };
}
