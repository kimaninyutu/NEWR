import { useState, useCallback } from "react";

type ServiceFn<Q, I, R> = (queryObj: Q, id?: I) => Promise<R>;

interface UseRequestOptions<T> {
  onSuccess?: (data: T, message: string) => void;
  onError?: (message: string) => void;
}

interface ApiResponse<T> {
  status: "success" | "error";
  message: string;
  data: T;
}

function useRequest<Q, I, T>(
  service: ServiceFn<Q, I, { data: ApiResponse<T> }>,
  id: I
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const queryFn = useCallback(
    async (queryObj: Q, options: UseRequestOptions<T> = {}) => {
      const { onSuccess = () => {}, onError = () => {} } = options;

      setIsLoading(true);
      setData(null);
      setError("");

      try {
        const response = await service(queryObj, id);
        setIsLoading(false);

        const { status, message, data } = response.data;

        if (status === "error") {
          setError(message);
          onError(message);
        } else {
          setData(data);
          onSuccess(data, message);
        }
      } catch (err: unknown) {
        setIsLoading(false);

        let message = "Unknown error";
        if (err instanceof Error) {
          message = err.message;
        }
        
        // Handle axios-like error structures safely
        const axiosErr = err as { response?: { data?: { message?: string } } };
        if (axiosErr.response?.data?.message) {
          message = axiosErr.response.data.message;
        }

        setError(message);
        onError(message);
      }
    },
    [service, id]
  );
  return { queryFn, data, loading, error };
}

export default useRequest;
