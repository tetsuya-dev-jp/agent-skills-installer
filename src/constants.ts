// add-skill のバージョンを一元管理
// agents.ts と skill-installer.ts で共有
export const ADD_SKILL_VERSION = '1.0.0';

// API 設定
export const SKILLS_API_BASE = 'https://skills.sh/api/skills';
export const API_TIMEOUT = 10000; // 10秒
export const API_RETRIES = 3;
export const RETRY_DELAY = 1000; // 1秒

// ページング上限
export const MAX_PAGES = 10;

// インストールタイムアウト
export const INSTALL_TIMEOUT = 60000; // 60秒

// フォールバックエージェント一覧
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

// 終了コード
export const EXIT_CODES = {
  SUCCESS: 0,
  PARTIAL_FAILURE: 1,
  ALL_FAILED: 2,
  ARGUMENT_ERROR: 3,
  NETWORK_ERROR: 4,
} as const;
