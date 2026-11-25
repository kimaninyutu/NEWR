/** The `{ status, message, data }` wrapper every business API response uses. */
export interface ApiEnvelope<T> {
  status: string;
  message: string;
  data: T;
}
