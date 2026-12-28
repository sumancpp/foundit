import { useEffect, useState } from 'react';
import { getErrorMessage } from '../utils/errorHandler.js';

/**
 * Runs an API function and keeps track of loading, data and error.
 * Pass a function defined outside the component (or wrapped in useCallback),
 * otherwise the request would repeat on every render.
 */
export default function useRequest(request) {
  const [state, setState] = useState({ data: null, error: '', isLoading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, error: '', isLoading: true });

    request(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, error: '', isLoading: false });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ data: null, error: getErrorMessage(error), isLoading: false });
      });

    // Leaving the page cancels the request.
    return () => controller.abort();
  }, [request, attempt]);

  return { ...state, reload: () => setAttempt((n) => n + 1) };
}
