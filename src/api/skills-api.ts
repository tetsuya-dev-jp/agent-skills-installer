import { SKILLS_API_BASE, MAX_PAGES } from '../constants.js';
import { fetchWithRetry } from '../utils/fetch-with-retry.js';
import type { Skill, SkillsApiResponse, SortOption } from '../types/index.js';

const SKILLS_PAGE_SIZE = 50;
const MAX_SKILLS = MAX_PAGES * SKILLS_PAGE_SIZE;

/**
 * Fetch all skills from skills.sh.
 * - Use the site HTML for trending/hot to match the web ordering
 * - API fallback for all-time and when HTML parsing yields no results
 */
export async function fetchAllSkills(sort?: SortOption): Promise<Skill[]> {
  if (sort === 'trending' || sort === 'hot') {
    try {
      const siteSkills = await fetchAllSkillsFromSite(sort);
      if (siteSkills.length > 0) {
        return siteSkills;
      }
    } catch {
      // Fall back to API when the site fetch fails.
    }
  }

  return fetchAllSkillsFromApi(sort);
}

async function fetchAllSkillsFromApi(sort?: SortOption): Promise<Skill[]> {
  const allSkills: Skill[] = [];
  const seenIds = new Set<string>();
  let offset = 0;
  let page = 0;
  let hasMore = true;

  while (hasMore && page < MAX_PAGES) {
    const url = buildUrl(sort, offset);
    const response = await fetchWithRetry(url);
    const data: SkillsApiResponse = await response.json();

    if (data.skills.length === 0) {
      break;
    }

    let newCount = 0;
    for (const skill of data.skills) {
      if (!seenIds.has(skill.id)) {
        seenIds.add(skill.id);
        allSkills.push(skill);
        newCount++;
      }
    }
    if (newCount === 0) {
      break;
    }

    offset += data.skills.length;
    hasMore = data.hasMore;
    page++;
  }

  return allSkills;
}

async function fetchAllSkillsFromSite(sort: 'trending' | 'hot'): Promise<Skill[]> {
  const url = buildSiteUrl(sort);
  const response = await fetchWithRetry(url, { timeout: 5000, retries: 2 });
  const html = await response.text();

  const listKey = sort === 'trending' ? 'trendingSkills' : 'trulyTrendingSkills';
  const section = extractSkillsSection(html, listKey);
  if (!section) {
    return [];
  }

  const normalizedSection = section.replace(/\\"/g, '"');
  const skills: Skill[] = [];
  const seenIds = new Set<string>();
  const regex = /"source":"(.*?)","skillId":"(.*?)","name":"(.*?)","installs":(\d+)/g;
  let match;

  while ((match = regex.exec(normalizedSection)) && skills.length < MAX_SKILLS) {
    const [, source, id, name, installs] = match;
    if (seenIds.has(id)) {
      continue;
    }
    seenIds.add(id);
    skills.push({
      id,
      name,
      installs: Number(installs),
      topSource: source,
    });
  }

  if (skills.length === 0) {
    try {
      const parsed = JSON.parse(`[${normalizedSection}]`) as Array<{
        source?: string;
        skillId?: string;
        name?: string;
        installs?: number;
      }>;
      for (const item of parsed) {
        if (!item.skillId || !item.name || !item.source || typeof item.installs !== 'number') {
          continue;
        }
        if (seenIds.has(item.skillId)) {
          continue;
        }
        seenIds.add(item.skillId);
        skills.push({
          id: item.skillId,
          name: item.name,
          installs: item.installs,
          topSource: item.source,
        });
        if (skills.length >= MAX_SKILLS) {
          break;
        }
      }
    } catch {
      // Ignore parse errors and fall back to API.
    }
  }

  return skills;
}

/**
 * Fetch a single page of skills from skills.sh API.
 * Uses offset-based pagination.
 */
export async function fetchSkillsPage(
  sort?: SortOption,
  offset: number = 0,
): Promise<SkillsApiResponse> {
  const url = buildUrl(sort, offset);
  const response = await fetchWithRetry(url);
  return response.json();
}

/**
 * Build API URL.
 */
function buildUrl(sort?: SortOption, offset?: number): string {
  const url = new URL(SKILLS_API_BASE);

  if (sort === 'trending') {
    url.searchParams.set('sort', 'trending');
  } else if (sort === 'hot') {
    url.searchParams.set('sort', 'hot');
  }
  // 'all-time' is the default, no param needed.

  if (offset && offset > 0) {
    url.searchParams.set('offset', String(offset));
  }

  return url.toString();
}

function buildSiteUrl(sort: 'trending' | 'hot'): string {
  const base = new URL(SKILLS_API_BASE).origin;
  return `${base}/${sort}`;
}

function extractSkillsSection(html: string, key: string): string | null {
  const escapedKey = `\\"${key}\\":[`;
  const plainKey = `"${key}":[`;
  let startIndex = html.indexOf(escapedKey);
  let startKey = escapedKey;
  if (startIndex === -1) {
    startIndex = html.indexOf(plainKey);
    startKey = plainKey;
  }
  if (startIndex === -1) {
    return null;
  }

  let depth = 1;
  let index = startIndex + startKey.length;
  for (; index < html.length; index++) {
    const char = html[index];
    if (char === '[') {
      depth += 1;
    } else if (char === ']') {
      depth -= 1;
      if (depth === 0) {
        return html.slice(startIndex + startKey.length, index);
      }
    }
  }

  return null;
}
