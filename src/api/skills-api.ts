import { SKILLS_API_BASE, MAX_PAGES } from '../constants.js';
import { fetchWithRetry } from '../utils/fetch-with-retry.js';
import type { Skill, SkillsApiResponse, SortOption } from '../types/index.js';

const MAX_SKILLS = MAX_PAGES * 50;

/**
 * Fetch all skills from skills.sh.
 * - Use site HTML for trending/hot to match web ordering
 * - API fallback for all-time or when HTML parsing fails
 */
export async function fetchAllSkills(sort?: SortOption): Promise<Skill[]> {
  if (sort === 'trending' || sort === 'hot') {
    try {
      const skills = await fetchSkillsFromSite(sort);
      if (skills.length > 0) {
        return skills;
      }
    } catch {
      // Fall back to API
    }
  }
  return fetchSkillsFromApi(sort);
}

async function fetchSkillsFromApi(sort?: SortOption): Promise<Skill[]> {
  const skills: Skill[] = [];
  const seenIds = new Set<string>();
  let offset = 0;

  for (let page = 0; page < MAX_PAGES; page++) {
    const url = buildApiUrl(sort, offset);
    const response = await fetchWithRetry(url);
    const data: SkillsApiResponse = await response.json();

    if (data.skills.length === 0) break;

    let added = 0;
    for (const skill of data.skills) {
      if (!seenIds.has(skill.id)) {
        seenIds.add(skill.id);
        skills.push(skill);
        added++;
      }
    }

    if (added === 0) break; // All duplicates, stop
    if (!data.hasMore) break;

    offset += data.skills.length;
  }

  return skills;
}

async function fetchSkillsFromSite(sort: 'trending' | 'hot'): Promise<Skill[]> {
  const url = `${new URL(SKILLS_API_BASE).origin}/${sort}`;
  const response = await fetchWithRetry(url, { timeout: 5000, retries: 2 });
  const html = await response.text();

  const key = sort === 'trending' ? 'trendingSkills' : 'trulyTrendingSkills';
  const section = extractJsonArray(html, key);
  if (!section) return [];

  const skills: Skill[] = [];
  const regex = /"source":"([^"]+)","skillId":"([^"]+)","name":"([^"]+)","installs":(\d+)/g;
  let match;

  while ((match = regex.exec(section)) && skills.length < MAX_SKILLS) {
    skills.push({
      id: match[2],
      name: match[3],
      installs: Number(match[4]),
      topSource: match[1],
    });
  }

  return skills;
}

/**
 * Fetch a single page of skills from API.
 */
export async function fetchSkillsPage(
  sort?: SortOption,
  offset: number = 0,
): Promise<SkillsApiResponse> {
  const url = buildApiUrl(sort, offset);
  const response = await fetchWithRetry(url);
  return response.json();
}

function buildApiUrl(sort?: SortOption, offset?: number): string {
  const url = new URL(SKILLS_API_BASE);
  if (sort === 'trending' || sort === 'hot') {
    url.searchParams.set('sort', sort);
  }
  if (offset && offset > 0) {
    url.searchParams.set('offset', String(offset));
  }
  return url.toString();
}

function extractJsonArray(html: string, key: string): string | null {
  const start = html.indexOf(`\\"${key}\\":[`);
  if (start === -1) return null;

  const arrayStart = start + key.length + 6; // Skip `\"key\":[`
  let depth = 1;

  for (let i = arrayStart; i < html.length; i++) {
    if (html[i] === '[') depth++;
    else if (html[i] === ']' && --depth === 0) {
      return html.slice(arrayStart, i).replace(/\\"/g, '"');
    }
  }

  return null;
}
