import * as p from '@clack/prompts';
import type { Skill } from '../types/index.js';
import { formatSkillOption } from '../utils/format.js';

/**
 * Skill selection UI.
 * - Allow multiple selections via multiselect
 * - Format install counts in labels
 */
export async function selectSkills(skills: Skill[]): Promise<Skill[] | null> {
  if (skills.length === 0) {
    p.log.warn('No skills available to select');
    return null;
  }

  const options = skills.map((skill) => {
    const { label, hint } = formatSkillOption(skill);
    return {
      value: skill,
      label,
      hint,
    };
  });

  const selected = await p.multiselect({
    message: 'Select skills to install (Space to select, Enter to confirm)',
    options,
    required: true,
  });

  if (p.isCancel(selected)) {
    return null;
  }

  return selected as Skill[];
}

/**
 * Confirmation prompt.
 */
export async function confirmInstallation(
  skills: (Skill | string)[],
  agents: string[],
  isGlobal: boolean
): Promise<boolean | null> {
  const skillNames = skills
    .map((s) => (typeof s === 'string' ? s : s.name))
    .join(', ');
  const agentNames = agents.join(', ');

  const summary = [
    `Skills: ${skillNames}`,
    `Agents: ${agentNames}`,
    `Scope: ${isGlobal ? 'Global' : 'Project'}`,
  ].join('\n');

  p.note(summary, 'Installation Summary');

  const confirmed = await p.confirm({
    message: 'Proceed with installation?',
  });

  if (p.isCancel(confirmed)) {
    return null;
  }

  return confirmed;
}
