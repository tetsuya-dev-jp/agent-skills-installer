// skills.sh API response
export interface Skill {
  id: string;
  name: string;
  installs: number;
  topSource: string; // owner/repo format
}

export interface SkillsApiResponse {
  skills: Skill[];
  hasMore: boolean;
}

// Sort options
export type SortOption = 'all-time' | 'trending' | 'hot';

// Install result
export interface InstallResult {
  skill: Skill | string; // Skill object or owner/repo string (non-interactive mode)
  agent: string;
  success: boolean;
  error?: string;
}

// CLI options
export interface CliOptions {
  skills?: string[]; // for non-interactive mode
  agents?: string[]; // for non-interactive mode
  yes: boolean; // skip confirmation
  sort: SortOption;
  global: boolean;
  search?: string;
  listAgents: boolean;
}

// Fetch options
export interface FetchOptions {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}
