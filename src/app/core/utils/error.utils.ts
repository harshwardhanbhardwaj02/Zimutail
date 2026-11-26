/**
 * Robust error extraction utility for Spring Boot / RFC 7807 ProblemDetail responses.
 * Handles both parsed JSON objects and raw string responses (e.g., from responseType: 'text').
 */
export function extractErrorMessage(err: any, fallback: string = 'An unexpected error occurred. Please try again.'): string {
  if (!err) return fallback;

  // 1. If err.error is a string (often happens when responseType: 'text' or raw server errors)
  if (typeof err.error === 'string') {
    const trimmed = err.error.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed);
        const msg = parsed.detail || parsed.message || (parsed.error && parsed.error.toLowerCase() !== 'bad request' ? parsed.error : null);
        if (msg) return msg;
      } catch {
        // fallback to trimmed text
      }
    }
    // Only return trimmed string if it's not raw HTML
    if (trimmed && !trimmed.startsWith('{') && !trimmed.startsWith('<!DOCTYPE') && !trimmed.startsWith('<html')) {
      return trimmed;
    }
  }

  // 2. RFC 7807 ProblemDetail 'detail' field
  if (err.error?.detail && typeof err.error.detail === 'string') {
    return err.error.detail;
  }

  // 3. Standard 'message' field
  if (err.error?.message) {
    if (Array.isArray(err.error.message)) {
      return err.error.message.join('. ');
    }
    if (typeof err.error.message === 'string') {
      return err.error.message;
    }
  }

  // 4. Standard 'error' field (ignoring generic HTTP status phrases)
  if (err.error?.error && typeof err.error.error === 'string' && err.error.error.toLowerCase() !== 'bad request') {
    return err.error.error;
  }

  // 5. Direct HttpErrorResponse message if user-readable
  if (err.message && typeof err.message === 'string' && !err.message.startsWith('Http failure response')) {
    return err.message;
  }

  return fallback;
}
