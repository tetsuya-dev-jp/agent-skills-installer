import { execa } from 'execa';
import * as p from '@clack/prompts';
import { ADD_SKILL_VERSION, INSTALL_TIMEOUT } from '../constants.js';
import type { Skill, InstallResult } from '../types/index.js';
import { getSkillName, getSkillSource } from '../utils/format.js';

/**
 * スキルを一括インストール
 * - execa で npx -y add-skill@{VERSION} を実行
 * - 失敗しても他のインストールは継続
 * - 結果を収集して返却
 */
export async function installSkills(
  skills: (Skill | string)[],
  agents: string[],
  isGlobal: boolean
): Promise<InstallResult[]> {
  const results: InstallResult[] = [];
  const total = skills.length * agents.length;
  let current = 0;

  const spinner = p.spinner();

  for (const skill of skills) {
    const source = getSkillSource(skill);
    const name = getSkillName(skill);

    for (const agent of agents) {
      current++;
      spinner.start(`Installing ${name} for ${agent} (${current}/${total})`);

      try {
        await installSingleSkill(source, agent, isGlobal);
        results.push({ skill, agent, success: true });
        spinner.stop(`Installed ${name} for ${agent}`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        results.push({ skill, agent, success: false, error: errorMessage });
        spinner.stop(`Failed: ${name} for ${agent}`);
        p.log.error(`  ${errorMessage}`);
      }
    }
  }

  return results;
}

/**
 * 単一スキルをインストール
 */
async function installSingleSkill(
  source: string,
  agent: string,
  isGlobal: boolean
): Promise<void> {
  const args = ['-y', `add-skill@${ADD_SKILL_VERSION}`, source, '-a', agent, '-y'];
  // 最初の -y: npx の確認スキップ
  // 最後の -y: add-skill の確認スキップ

  if (isGlobal) {
    args.push('-g');
  }

  await execa('npx', args, {
    timeout: INSTALL_TIMEOUT,
    stdio: 'pipe', // 出力をキャプチャ
  });
}

/**
 * インストール結果を集計
 */
export function summarizeResults(results: InstallResult[]): {
  successful: InstallResult[];
  failed: InstallResult[];
  exitCode: number;
} {
  const successful = results.filter((r) => r.success);
  const failed = results.filter((r) => !r.success);

  let exitCode: number;
  if (failed.length === 0) {
    exitCode = 0; // 全成功
  } else if (successful.length === 0) {
    exitCode = 2; // 全失敗
  } else {
    exitCode = 1; // 一部失敗
  }

  return { successful, failed, exitCode };
}

/**
 * インストール結果を表示
 */
export function displayResults(results: InstallResult[]): void {
  const { successful, failed } = summarizeResults(results);

  if (successful.length > 0) {
    p.log.success(`${successful.length} installation(s) completed`);
  }

  if (failed.length > 0) {
    p.log.error(`${failed.length} installation(s) failed:`);
    for (const f of failed) {
      const name = getSkillName(f.skill);
      p.log.error(`  - ${name} for ${f.agent}: ${f.error}`);
    }
  }
}
