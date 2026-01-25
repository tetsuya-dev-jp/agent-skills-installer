import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchWithRetry } from '../utils/fetch-with-retry.js';

describe('fetchWithRetry', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should return response on successful fetch', async () => {
    const mockResponse = new Response(JSON.stringify({ data: 'test' }), {
      status: 200,
    });

    vi.spyOn(global, 'fetch').mockResolvedValueOnce(mockResponse);

    const response = await fetchWithRetry('https://example.com/api');

    expect(response.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('should throw on 4xx errors without retry', async () => {
    const mockResponse = new Response('Not Found', {
      status: 404,
      statusText: 'Not Found',
    });

    vi.spyOn(global, 'fetch').mockResolvedValueOnce(mockResponse);

    await expect(fetchWithRetry('https://example.com/api')).rejects.toThrow(
      'HTTP 404: Not Found'
    );
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('should retry on 5xx errors', async () => {
    const mockResponse500 = new Response('Server Error', {
      status: 500,
      statusText: 'Internal Server Error',
    });
    const mockResponse200 = new Response(JSON.stringify({ data: 'test' }), {
      status: 200,
    });

    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce(mockResponse500)
      .mockResolvedValueOnce(mockResponse200);

    const responsePromise = fetchWithRetry('https://example.com/api', {
      retries: 3,
      retryDelay: 100,
    });

    // Advance the first retry delay
    await vi.advanceTimersByTimeAsync(100);

    const response = await responsePromise;

    expect(response.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('should throw after all retries fail', async () => {
    vi.useRealTimers(); // Use real timers for this test

    // Return a new Response for each call
    vi.spyOn(global, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response('Server Error', {
          status: 500,
          statusText: 'Internal Server Error',
        })
      )
    );

    await expect(
      fetchWithRetry('https://example.com/api', {
        retries: 2,
        retryDelay: 10, // short delay
      })
    ).rejects.toThrow('HTTP 500: Internal Server Error');

    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
