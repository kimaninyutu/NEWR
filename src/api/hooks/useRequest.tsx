import { useState, useCallback } from "react";

type ServiceFn<Q, I, R> = (queryObj: Q, id?: I) => Promise<R>;

interface UseRequestOptions<T> {
  onSuccess?: (data: T, message: string) => void;
  // Added rawError so we can pass it to the new error-utils
  onError?: (message: string, errors?: Record<string, string>, rawError?: unknown) => void;
}

interface ApiResponse<T> {
  status: "success" | "error";
  message: string;
  data: T;
  errors?: Record<string, string>;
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

        const { status, message, data, errors: responseErrors } = response.data;

        if (status === "error") {
          setError(message);
          // Construct a mock AxiosError so error-utils can extract validation errors
          const rawError = {
            isAxiosError: true,
            response,
            message,
            name: "AxiosError"
          };
          onError(message, responseErrors, rawError);
        } else {
          setData(data);
          onSuccess(data, message);
        }
      } catch (err: unknown) {
        setIsLoading(false);

        let message = "Unknown error";
        let validationErrors: Record<string, string> | undefined;

        if (err instanceof Error) {
          message = err.message;
        }
        
        // Handle axios-like error structures safely
        const axiosErr = err as { response?: { data?: { message?: string, errors?: Record<string, string> } } };
        if (axiosErr.response?.data) {
          if (axiosErr.response.data.message) {
            message = axiosErr.response.data.message;
          }
          if (axiosErr.response.data.errors) {
            validationErrors = axiosErr.response.data.errors;
          }
        }

        setError(message);
        // Pass the raw err object
        onError(message, validationErrors, err);
      }
    },
    [service, id]
  );
  return { queryFn, data, loading, error };
}

export default useRequest;
