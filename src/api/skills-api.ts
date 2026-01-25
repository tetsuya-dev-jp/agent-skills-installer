import { SKILLS_API_BASE, MAX_PAGES } from '../constants.js';
import { fetchWithRetry } from '../utils/fetch-with-retry.js';
import type { Skill, SkillsApiResponse, SortOption } from '../types/index.js';

/**
 * Fetch all skills from skills.sh API.
 * - Pagination: fetch next page while hasMore is true
 * - Limit: up to 10 pages (~500 skills)
 */
export async function fetchAllSkills(sort?: SortOption): Promise<Skill[]> {
  const allSkills: Skill[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore && page <= MAX_PAGES) {
    const url = buildUrl(sort, page);
    const response = await fetchWithRetry(url);
    const data: SkillsApiResponse = await response.json();

    allSkills.push(...data.skills);
    hasMore = data.hasMore;
    page++;
  }

  return allSkills;
}

/**
 * Fetch a single page of skills from skills.sh API.
 */
export async function fetchSkillsPage(
  sort?: SortOption,
  page: number = 1,
): Promise<SkillsApiResponse> {
  const url = buildUrl(sort, page);
  const response = await fetchWithRetry(url);
  return response.json();
}

/**
 * Build API URL.
 */
function buildUrl(sort?: SortOption, page?: number): string {
  const url = new URL(SKILLS_API_BASE);

  if (sort === 'trending') {
    url.searchParams.set('sort', 'trending');
  } else if (sort === 'hot') {
    url.searchParams.set('sort', 'hot');
  }
  // 'all-time' is the default, no param needed.

  if (page && page > 1) {
    url.searchParams.set('page', String(page));
  }

  return url.toString();
}
