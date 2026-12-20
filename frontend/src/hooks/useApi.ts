
import { useCallback, useEffect, useState } from "react";

export function useApi<T>(
  fetcher: () => Promise<T>
) {

  const [data, setData] = useState<T | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {

    setLoading(true);
    setError(null);

    try {

      const result = await fetcher();

      setData(result);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

    } finally {

      setLoading(false);

    }

  }, [fetcher]);

  useEffect(() => {

    void refresh();

  }, [refresh]);

  return {
    data,
    loading,
    error,
    refresh,
  };

}
