import { useState, useCallback } from "react";

/**
 * Hook para mutaciones (POST, PATCH, DELETE).
 * @param {Function} mutationFn - función async que ejecuta la petición
 * @param {Object}   options    - { onSuccess, onError }
 */
export function useMutation(mutationFn, { onSuccess, onError } = {}) {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const mutate = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const res = await mutationFn(...args);
      onSuccess?.(res);
      return res;
    } catch (err) {
      const msg = err.message || "Error al procesar la solicitud";
      setError(msg);
      onError?.(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [mutationFn, onSuccess, onError]);

  return { mutate, loading, error };
}
