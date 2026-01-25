import { execa } from 'execa';
import { ADD_SKILL_VERSION, FALLBACK_AGENTS } from '../constants.js';

// Agent cache
let cachedAgents: string[] | null = null;

/**
 * Fetch available agents dynamically from add-skill.
 * - Run npx -y add-skill@{VERSION} -l
 * - Fall back on parse failure (top 10)
 * - Cache within the session
 */
export async function fetchAvailableAgents(): Promise<string[]> {
  // Return cached agents when available.
  if (cachedAgents) {
    return cachedAgents;
  }

  try {
    const { stdout } = await execa('npx', ['-y', `add-skill@${ADD_SKILL_VERSION}`, '-l'], {
      timeout: 30000, // 30 seconds
    });

    const agents = parseAgentList(stdout);

    if (agents.length > 0) {
      cachedAgents = agents;
      return agents;
    }
  } catch {
    // Fall back on parse failure.
  }

  // Fallback
  cachedAgents = [...FALLBACK_AGENTS];
  return cachedAgents;
}

/**
 * Parse agents from add-skill output.
 */
function parseAgentList(output: string): string[] {
  const agents: string[] = [];
  const lines = output.split('\n');

  for (const line of lines) {
    // Extract agent name (handle multiple formats).
    const trimmed = line.trim();

    // Skip empty lines and headers.
    if (!trimmed || trimmed.startsWith('Available') || trimmed.startsWith('Supported')) {
      continue;
    }

    // "- agent-name" or "  agent-name" formats
    const match = trimmed.match(/^[-*]?\s*(\S+)/);
    if (match) {
      const agent = match[1].toLowerCase();
      // Validate agent name (alphanumeric and hyphen only).
      if (/^[a-z0-9-]+$/.test(agent) && agent.length > 1) {
        agents.push(agent);
      }
    }
  }

  return agents;
}

/**
 * Clear cache (for tests).
 */
export function clearAgentCache(): void {
  cachedAgents = null;
}

/**
 * Get fallback agent list.
 */
export function getFallbackAgents(): readonly string[] {
  return FALLBACK_AGENTS;
}
