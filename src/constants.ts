// Centralized add-skill version used across modules.
// Shared by agents.ts and skill-installer.ts.
export const ADD_SKILL_VERSION = '1.0.0';

// API settings
export const SKILLS_API_BASE = 'https://skills.sh/api/skills';
export const API_TIMEOUT = 10000; // 10 seconds
export const API_RETRIES = 3;
export const RETRY_DELAY = 1000; // 1 second

// Pagination limit
export const MAX_PAGES = 10;

// Install timeout
export const INSTALL_TIMEOUT = 60000; // 60 seconds

// Fallback agent list
export const FALLBACK_AGENTS = [
  'claude-code',
  'cursor',
  'windsurf',
  'cline',
  'roo-code',
  'opencode',
  'gemini-cli',
  'codex',
  'github-copilot',
  'aider',
] as const;

// Exit codes
export const EXIT_CODES = {
  SUCCESS: 0,
  PARTIAL_FAILURE: 1,
  ALL_FAILED: 2,
  ARGUMENT_ERROR: 3,
  NETWORK_ERROR: 4,
} as const;
