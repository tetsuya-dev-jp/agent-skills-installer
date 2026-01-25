// skills.sh API レスポンス
export interface Skill {
  id: string;
  name: string;
  installs: number;
  topSource: string; // owner/repo 形式
}

export interface SkillsApiResponse {
  skills: Skill[];
  hasMore: boolean;
}

// ソートオプション
export type SortOption = 'all-time' | 'trending' | 'hot';

// インストール結果
export interface InstallResult {
  skill: Skill | string; // Skill オブジェクトまたは owner/repo 文字列（非対話モード）
  agent: string;
  success: boolean;
  error?: string;
}

// CLI オプション
export interface CliOptions {
  skills?: string[]; // 非対話モード用
  agents?: string[]; // 非対話モード用
  yes: boolean; // 確認スキップ
  sort: SortOption;
  global: boolean;
  search?: string;
  listAgents: boolean;
}

// fetch オプション
export interface FetchOptions {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}
