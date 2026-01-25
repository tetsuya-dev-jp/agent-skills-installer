import * as p from '@clack/prompts';
import type { Skill } from '../types/index.js';

/**
 * Filter skills by search keyword.
 * - Search by name, ID, and source
 * - Case-insensitive
 */
export function filterSkills(skills: Skill[], query: string): Skill[] {
  if (!query || !query.trim()) {
    return skills;
  }

  const lowerQuery = query.toLowerCase();

  return skills.filter((skill) => {
    return (
      skill.name.toLowerCase().includes(lowerQuery) ||
      skill.id.toLowerCase().includes(lowerQuery) ||
      skill.topSource.toLowerCase().includes(lowerQuery)
    );
  });
}

/**
 * Skill selection UI with search.
 * - Prompt for search keyword
 * - Filter locally
 */
export async function searchAndSelectSkills(
  skills: Skill[],
): Promise<{ filtered: Skill[]; query: string } | null> {
  const searchQuery = await p.text({
    message: 'Search skills (leave empty to show all)',
    placeholder: 'e.g., react, testing, api',
    defaultValue: '',
  });

  if (p.isCancel(searchQuery)) {
    return null;
  }

  const query = (searchQuery as string).trim();
  const filtered = filterSkills(skills, query);

  if (filtered.length === 0) {
    p.log.warn(`No skills found matching "${query}"`);
    return null;
  }

  if (query) {
    p.log.info(`Found ${filtered.length} skills matching "${query}"`);
  } else {
    p.log.info(`Showing ${filtered.length} skills`);
  }

  return { filtered, query };
}
