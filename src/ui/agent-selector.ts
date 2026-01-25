import * as p from '@clack/prompts';
import { fetchAvailableAgents } from '../api/agents.js';

/**
 * Agent selection UI.
 * - Load agents via fetchAvailableAgents() (centralized in api/agents.ts)
 * - Allow multiple selection with @clack/prompts multiselect
 */
export async function selectAgents(): Promise<string[] | null> {
  const spinner = p.spinner();
  spinner.start('Loading available agents...');

  let agents: string[];
  try {
    agents = await fetchAvailableAgents();
    spinner.stop(`Found ${agents.length} agents`);
  } catch (error) {
    spinner.stop('Failed to load agents');
    throw error;
  }

  const options = agents.map((agent) => ({
    value: agent,
    label: formatAgentName(agent),
  }));

  const selected = await p.multiselect({
    message: 'Select target agents',
    options,
    required: true,
  });

  if (p.isCancel(selected)) {
    return null;
  }

  return selected as string[];
}

/**
 * Install scope selection UI.
 */
export async function selectInstallScope(): Promise<boolean | null> {
  const scope = await p.select({
    message: 'Installation scope',
    options: [
      { value: false, label: 'Project', hint: 'Install in current directory' },
      { value: true, label: 'Global', hint: 'Install in home directory' },
    ],
  });

  if (p.isCancel(scope)) {
    return null;
  }

  return scope as boolean;
}

/**
 * Format agent name (kebab-case to Title Case).
 */
function formatAgentName(agent: string): string {
  return agent
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
