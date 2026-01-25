import { API_TIMEOUT, API_RETRIES, RETRY_DELAY } from '../constants.js';
import type { FetchOptions } from '../types/index.js';

/**
 * Fetch with retries.
 * - AbortController-based timeout
 * - Exponential backoff
 * - Retry on 5xx only (no retry on 4xx)
 */
export async function fetchWithRetry(
  url: string,
  options?: FetchOptions
): Promise<Response> {
  const timeout = options?.timeout ?? API_TIMEOUT;
  const maxRetries = options?.retries ?? API_RETRIES;
  const baseDelay = options?.retryDelay ?? RETRY_DELAY;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Do not retry on 4xx errors.
      if (response.status >= 400 && response.status < 500) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // Retry on 5xx errors.
      if (response.status >= 500) {
        lastError = new Error(`HTTP ${response.status}: ${response.statusText}`);
        if (attempt < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, attempt);
          await sleep(delay);
          continue;
        }
        throw lastError;
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        // AbortError indicates a timeout.
        if (error.name === 'AbortError') {
          lastError = new Error(`Request timeout after ${timeout}ms`);
        } else {
          lastError = error;
        }
      } else {
        lastError = new Error('Unknown error');
      }

      // Do not retry on 4xx errors.
      if (lastError.message.startsWith('HTTP 4')) {
        throw lastError;
      }

      // Retry if this is not the last attempt.
      if (attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt);
        await sleep(delay);
      }
    }
  }

  throw lastError ?? new Error('All retries failed');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
