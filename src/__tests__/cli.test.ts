import { describe, it, expect } from 'vitest';
import { execa } from 'execa';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const CLI_PATH = resolve(__dirname, '../../dist/index.js');

describe('CLI', () => {
  describe('--help', () => {
    it('should display help and exit with code 0', async () => {
      const result = await execa('node', [CLI_PATH, '--help'], {
        reject: false,
      });

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain('agent-skills-installer');
      expect(result.stdout).toContain('--help');
      expect(result.stdout).toContain('--version');
    });
  });

  describe('--version', () => {
    it('should display version and exit with code 0', async () => {
      const result = await execa('node', [CLI_PATH, '--version'], {
        reject: false,
      });

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toMatch(/\d+\.\d+\.\d+/);
    });
  });

  describe('non-interactive mode', () => {
    it('should exit with code 3 when --skills is missing', async () => {
      const result = await execa(
        'node',
        [CLI_PATH, '--agents', 'claude-code', '--yes'],
        {
          reject: false,
          env: {
            ...process.env,
            // Force non-TTY
            FORCE_COLOR: '0',
          },
          stdin: 'pipe',
        }
      );

      // Close stdin to simulate non-TTY
      expect(result.exitCode).toBe(3);
    });

    it('should exit with code 3 when --agents is missing', async () => {
      const result = await execa(
        'node',
        [CLI_PATH, '--skills', 'owner/repo', '--yes'],
        {
          reject: false,
          env: {
            ...process.env,
            FORCE_COLOR: '0',
          },
          stdin: 'pipe',
        }
      );

      expect(result.exitCode).toBe(3);
    });

    it('should exit with code 3 when --yes is missing', async () => {
      const result = await execa(
        'node',
        [CLI_PATH, '--skills', 'owner/repo', '--agents', 'claude-code'],
        {
          reject: false,
          env: {
            ...process.env,
            FORCE_COLOR: '0',
          },
          stdin: 'pipe',
        }
      );

      expect(result.exitCode).toBe(3);
    });
  });

  describe('--list-agents --help', () => {
    it('should prioritize --help over --list-agents', async () => {
      const result = await execa('node', [CLI_PATH, '--list-agents', '--help'], {
        reject: false,
      });

      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain('--help');
      expect(result.stdout).toContain('--list-agents');
    });
  });
});
