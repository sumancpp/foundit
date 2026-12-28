/** Turns any request error into a sentence that can be shown to the user. */
export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to answer. Try again.';
  if (error.request) return 'Cannot reach the server. Check your connection and try again.';
  return 'Something went wrong. Try again.';
}
