import { SKILLS_API_BASE, MAX_PAGES } from '../constants.js';
import { fetchWithRetry } from '../utils/fetch-with-retry.js';
import type { Skill, SkillsApiResponse, SortOption } from '../types/index.js';

/**
 * skills.sh API からスキル一覧を取得
 * - ページング対応: hasMore が true の間、次ページを取得
 * - 上限: 最大 10 ページ（約 500 スキル）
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
 * skills.sh API から単一ページのスキル一覧を取得
 */
export async function fetchSkillsPage(
  sort?: SortOption,
  page: number = 1
): Promise<SkillsApiResponse> {
  const url = buildUrl(sort, page);
  const response = await fetchWithRetry(url);
  return response.json();
}

/**
 * API URL を構築
 */
function buildUrl(sort?: SortOption, page?: number): string {
  const url = new URL(SKILLS_API_BASE);

  if (sort === 'trending') {
    url.searchParams.set('sort', 'trending');
  } else if (sort === 'hot') {
    url.searchParams.set('sort', 'hot');
  }
  // 'all-time' はデフォルトなのでパラメータ不要

  if (page && page > 1) {
    url.searchParams.set('page', String(page));
  }

  return url.toString();
}
