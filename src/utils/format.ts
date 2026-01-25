import type { Skill } from '../types/index.js';

/**
 * Format install counts.
 * 1000+: show in k (e.g., 66.0k, 1.5k)
 * <1000: show as-is
 */
export function formatInstalls(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return String(count);
}

/**
 * Formatting for the skill selection UI.
 */
export function formatSkillOption(skill: Skill): { label: string; hint: string } {
  return {
    label: skill.name,
    hint: `${formatInstalls(skill.installs)} installs | ${skill.topSource}`,
  };
}

/**
 * Get the skill name (from Skill object or string).
 */
export function getSkillName(skill: Skill | string): string {
  return typeof skill === 'string' ? skill : skill.name;
}

/**
 * Get the skill source (from Skill object or string).
 */
export function getSkillSource(skill: Skill | string): string {
  return typeof skill === 'string' ? skill : skill.topSource;
}
