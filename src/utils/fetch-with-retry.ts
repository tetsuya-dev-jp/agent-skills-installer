import { API_TIMEOUT, API_RETRIES, RETRY_DELAY } from '../constants.js';
import type { FetchOptions } from '../types/index.js';

/**
 * リトライ付き fetch
 * - AbortController でタイムアウト実装
 * - 指数バックオフでリトライ
 * - 5xx エラー時のみリトライ（4xx はリトライしない）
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

      // 4xx エラーはリトライしない
      if (response.status >= 400 && response.status < 500) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // 5xx エラーはリトライ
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
        // AbortError はタイムアウト
        if (error.name === 'AbortError') {
          lastError = new Error(`Request timeout after ${timeout}ms`);
        } else {
          lastError = error;
        }
      } else {
        lastError = new Error('Unknown error');
      }

      // 4xx エラーはリトライしない
      if (lastError.message.startsWith('HTTP 4')) {
        throw lastError;
      }

      // 最後の試行でなければリトライ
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
