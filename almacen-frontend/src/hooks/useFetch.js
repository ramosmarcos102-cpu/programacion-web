import { useState, useEffect, useCallback } from "react";

/**
 * Hook genérico para llamadas GET.
 * @param {Function} fetchFn  - función que devuelve una Promise con la respuesta axios
 * @param {Array}    deps     - dependencias para re-ejecutar (como useEffect)
 */
export function useFetch(fetchFn, deps = []) {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFn();
      setData(res.data);
    } catch (err) {
      setError(err.message || "Error al cargar datos");
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { execute(); }, [execute]);

  return { data, loading, error, refetch: execute };
}
