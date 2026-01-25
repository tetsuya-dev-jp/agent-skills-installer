import { execa } from 'execa';
import * as p from '@clack/prompts';
import { ADD_SKILL_VERSION, INSTALL_TIMEOUT } from '../constants.js';
import type { Skill, InstallResult } from '../types/index.js';
import { getSkillName, getSkillSource } from '../utils/format.js';

/**
 * Install skills in bulk.
 * - Run npx -y add-skill@{VERSION} via execa
 * - Continue even if some installs fail
 * - Collect and return results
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
 * Install a single skill.
 */
async function installSingleSkill(
  source: string,
  agent: string,
  isGlobal: boolean
): Promise<void> {
  const args = ['-y', `add-skill@${ADD_SKILL_VERSION}`, source, '-a', agent, '-y'];
  // First -y: skip npx confirmation
  // Last -y: skip add-skill confirmation

  if (isGlobal) {
    args.push('-g');
  }

  await execa('npx', args, {
    timeout: INSTALL_TIMEOUT,
    stdio: 'pipe', // capture output
  });
}

/**
 * Summarize install results.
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
    exitCode = 0; // all succeeded
  } else if (successful.length === 0) {
    exitCode = 2; // all failed
  } else {
    exitCode = 1; // partial failure
  }

  return { successful, failed, exitCode };
}

/**
 * Display install results.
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
