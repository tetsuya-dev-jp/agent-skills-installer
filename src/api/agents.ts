import { execa } from 'execa';
import { ADD_SKILL_VERSION, FALLBACK_AGENTS } from '../constants.js';

// エージェントキャッシュ
let cachedAgents: string[] | null = null;

/**
 * add-skill から対応エージェント一覧を動的取得
 * - npx -y add-skill@{VERSION} -l から取得
 * - パース失敗時はフォールバック（主要 10 種）
 * - キャッシュして再利用（同一セッション内）
 */
export async function fetchAvailableAgents(): Promise<string[]> {
  // キャッシュがあればそれを返す
  if (cachedAgents) {
    return cachedAgents;
  }

  try {
    const { stdout } = await execa('npx', ['-y', `add-skill@${ADD_SKILL_VERSION}`, '-l'], {
      timeout: 30000, // 30秒タイムアウト
    });

    const agents = parseAgentList(stdout);

    if (agents.length > 0) {
      cachedAgents = agents;
      return agents;
    }
  } catch {
    // パース失敗時はフォールバック
  }

  // フォールバック
  cachedAgents = [...FALLBACK_AGENTS];
  return cachedAgents;
}

/**
 * add-skill の出力からエージェント一覧をパース
 */
function parseAgentList(output: string): string[] {
  const agents: string[] = [];
  const lines = output.split('\n');

  for (const line of lines) {
    // エージェント名を抽出（様々なフォーマットに対応）
    const trimmed = line.trim();

    // 空行やヘッダーをスキップ
    if (!trimmed || trimmed.startsWith('Available') || trimmed.startsWith('Supported')) {
      continue;
    }

    // "- agent-name" または "  agent-name" 形式
    const match = trimmed.match(/^[-*]?\s*(\S+)/);
    if (match) {
      const agent = match[1].toLowerCase();
      // 有効なエージェント名かチェック（英数字とハイフンのみ）
      if (/^[a-z0-9-]+$/.test(agent) && agent.length > 1) {
        agents.push(agent);
      }
    }
  }

  return agents;
}

/**
 * キャッシュをクリア（テスト用）
 */
export function clearAgentCache(): void {
  cachedAgents = null;
}

/**
 * フォールバックエージェント一覧を取得
 */
export function getFallbackAgents(): readonly string[] {
  return FALLBACK_AGENTS;
}
