import * as p from '@clack/prompts';
import { fetchAvailableAgents } from '../api/agents.js';

/**
 * エージェント選択 UI
 * - fetchAvailableAgents() でエージェント一覧取得（api/agents.ts に集約）
 * - @clack/prompts の multiselect で複数選択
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
 * インストールスコープ選択 UI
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
 * エージェント名をフォーマット（ケバブケースを Title Case に）
 */
function formatAgentName(agent: string): string {
  return agent
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
