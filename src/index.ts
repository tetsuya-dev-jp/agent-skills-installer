import { program } from 'commander';
import * as p from '@clack/prompts';
import chalk from 'chalk';
import { EXIT_CODES } from './constants.js';
import { fetchAllSkills } from './api/skills-api.js';
import { fetchAvailableAgents } from './api/agents.js';
import { selectSkills, confirmInstallation } from './ui/skill-selector.js';
import { selectAgents, selectInstallScope } from './ui/agent-selector.js';
import { searchAndSelectSkills, filterSkills } from './ui/search-filter.js';
import { installSkills, summarizeResults, displayResults } from './installer/skill-installer.js';
import type { Skill, SortOption } from './types/index.js';

const version = '1.0.0';

/**
 * Check whether stdin/stdout are TTY.
 */
function isTTY(): boolean {
  return Boolean(process.stdin.isTTY && process.stdout.isTTY);
}

/**
 * Run interactive mode.
 */
async function runInteractiveMode(options: {
  sort: SortOption;
  search?: string;
  global?: boolean;
}): Promise<number> {
  p.intro(chalk.bgCyan.black(' agent-skills-installer '));

  try {
    // 1. Fetch skills list
    const spinner = p.spinner();
    spinner.start('Fetching skills from skills.sh...');

    let skills: Skill[];
    try {
      skills = await fetchAllSkills(options.sort);
      spinner.stop(`Loaded ${skills.length} skills (sorted by ${options.sort})`);
    } catch (error) {
      spinner.stop('Failed to fetch skills');
      const msg = error instanceof Error ? error.message : 'Unknown error';
      p.log.error(msg);
      return EXIT_CODES.NETWORK_ERROR;
    }

    // 2. Search/filter
    let filteredSkills: Skill[];
    if (options.search) {
      // When search keyword is provided on the command line.
      filteredSkills = filterSkills(skills, options.search);
      if (filteredSkills.length === 0) {
        p.log.warn(`No skills found matching "${options.search}"`);
        p.outro('No skills to install');
        return EXIT_CODES.SUCCESS;
      }
      p.log.info(`Found ${filteredSkills.length} skills matching "${options.search}"`);
    } else {
      // Interactive search
      const searchResult = await searchAndSelectSkills(skills);
      if (!searchResult) {
        p.cancel('Cancelled');
        return EXIT_CODES.SUCCESS;
      }
      filteredSkills = searchResult.filtered;
    }

    // 3. Select skills
    const selectedSkills = await selectSkills(filteredSkills);
    if (!selectedSkills || selectedSkills.length === 0) {
      p.cancel('No skills selected');
      return EXIT_CODES.SUCCESS;
    }

    // 4. Select agents
    const selectedAgents = await selectAgents();
    if (!selectedAgents || selectedAgents.length === 0) {
      p.cancel('No agents selected');
      return EXIT_CODES.SUCCESS;
    }

    // 5. Select install scope
    let isGlobal: boolean;
    if (options.global !== undefined) {
      isGlobal = options.global;
    } else {
      const scope = await selectInstallScope();
      if (scope === null) {
        p.cancel('Cancelled');
        return EXIT_CODES.SUCCESS;
      }
      isGlobal = scope;
    }

    // 6. Confirm
    const confirmed = await confirmInstallation(selectedSkills, selectedAgents, isGlobal);
    if (!confirmed) {
      p.cancel('Installation cancelled');
      return EXIT_CODES.SUCCESS;
    }

    // 7. Run installation
    const results = await installSkills(selectedSkills, selectedAgents, isGlobal);

    // 8. Show results
    displayResults(results);
    const { exitCode } = summarizeResults(results);

    p.outro(exitCode === 0 ? chalk.green('Done!') : chalk.yellow('Completed with errors'));
    return exitCode;
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    p.log.error(msg);
    return EXIT_CODES.NETWORK_ERROR;
  }
}

/**
 * Run non-interactive mode.
 */
async function runNonInteractiveMode(options: {
  skills: string[];
  agents: string[];
  global: boolean;
  yes: boolean;
}): Promise<number> {
  // Require --yes for non-interactive mode
  if (!options.yes) {
    console.error(chalk.red('Error: --yes is required in non-interactive mode'));
    return EXIT_CODES.ARGUMENT_ERROR;
  }

  console.log(chalk.cyan('agent-skills-installer (non-interactive mode)'));
  console.log(`Skills: ${options.skills.join(', ')}`);
  console.log(`Agents: ${options.agents.join(', ')}`);
  console.log(`Scope: ${options.global ? 'Global' : 'Project'}`);
  console.log();

  // Run installation
  const results = await installSkills(options.skills, options.agents, options.global);

  // Show results
  displayResults(results);
  const { exitCode } = summarizeResults(results);

  return exitCode;
}

/**
 * List available agents.
 */
async function listAgents(): Promise<number> {
  const spinner = p.spinner();
  spinner.start('Loading available agents...');

  try {
    const agents = await fetchAvailableAgents();
    spinner.stop(`Found ${agents.length} agents`);

    console.log();
    console.log(chalk.bold('Available agents:'));
    for (const agent of agents) {
      console.log(`  - ${agent}`);
    }

    return EXIT_CODES.SUCCESS;
  } catch (error) {
    spinner.stop('Failed to load agents');
    const msg = error instanceof Error ? error.message : 'Unknown error';
    console.error(chalk.red(msg));
    return EXIT_CODES.NETWORK_ERROR;
  }
}

// CLI definition
program
  .name('agent-skills-installer')
  .description('Browse and install skills from skills.sh interactively')
  .version(version)
  .option('-s, --sort <type>', 'Sort order: all-time, trending, hot', 'all-time')
  .option('-g, --global', 'Install skills globally')
  .option('--search <query>', 'Search skills by keyword')
  .option('--skills <list>', 'Comma-separated list of skills (owner/repo)')
  .option('--agents <list>', 'Comma-separated list of agents')
  .option('-y, --yes', 'Skip confirmation prompt')
  .option('--list-agents', 'List available agents')
  .action(async (opts) => {
    // Priority 1: --help / --version handled by commander

    // Priority 2: --list-agents
    if (opts.listAgents) {
      const exitCode = await listAgents();
      process.exit(exitCode);
    }

    // Parse options
    const sort = opts.sort as SortOption;
    const isGlobal = opts.global ?? false;
    const skills = opts.skills ? opts.skills.split(',').map((s: string) => s.trim()) : undefined;
    const agents = opts.agents ? opts.agents.split(',').map((s: string) => s.trim()) : undefined;
    const yes = opts.yes ?? false;
    const search = opts.search;

    // Priority 3: non-TTY
    if (!isTTY()) {
      // Required options check
      if (!skills || !agents || !yes) {
        console.error(
          chalk.red('Error: In non-interactive mode, --skills, --agents, and --yes are required'),
        );
        process.exit(EXIT_CODES.ARGUMENT_ERROR);
      }

      const exitCode = await runNonInteractiveMode({
        skills,
        agents,
        global: isGlobal,
        yes,
      });
      process.exit(exitCode);
    }

    // Priority 4: TTY (interactive)
    // If both --skills and --agents are provided, use non-interactive flow.
    if (skills && agents) {
      // If --yes is missing, confirm interactively.
      if (!yes) {
        p.intro(chalk.bgCyan.black(' agent-skills-installer '));
        const confirmed = await confirmInstallation(skills, agents, isGlobal);
        if (!confirmed) {
          p.cancel('Installation cancelled');
          process.exit(EXIT_CODES.SUCCESS);
        }
      }

      console.log(chalk.cyan('agent-skills-installer'));
      const results = await installSkills(skills, agents, isGlobal);
      displayResults(results);
      const { exitCode } = summarizeResults(results);
      process.exit(exitCode);
    }

    // Interactive mode
    const exitCode = await runInteractiveMode({
      sort,
      search,
      global: opts.global,
    });
    process.exit(exitCode);
  });

program.configureOutput({
  writeOut: (str) => writeSync(1, str),
  writeErr: (str) => writeSync(2, str),
});

// Avoid losing help/version output when stdout is piped.
program.exitOverride();

try {
  program.parse();
} catch (error) {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
  if (code === 'commander.helpDisplayed' || code === 'commander.version') {
    process.exitCode = 0;
  } else {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exitCode = 1;
  }
}
import { writeSync } from 'node:fs';
