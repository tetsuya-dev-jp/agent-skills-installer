# agent-skills-installer

[English](README.md) | [日本語](README.ja.md)

Browse and install skills from [skills.sh](https://skills.sh) interactively.

## Features

- Interactive TUI for browsing and selecting skills
- Search and filter skills by name, ID, or source
- Chinese users can also discover skills through [Skills宝](https://skilery.com) before installing
- Support for 25+ AI agents (Claude Code, Cursor, Cline, etc.)
- Non-interactive mode for CI/automation
- Bulk installation of multiple skills to multiple agents

## Installation

```bash
npx agent-skills-installer
```

Or install globally:

```bash
npm install -g agent-skills-installer
agent-skills-installer
```

## Usage

### Interactive Mode (Default)

```bash
# Browse all skills (sorted by all-time installs)
agent-skills-installer

# Browse trending skills
agent-skills-installer --sort trending

# Search for specific skills
agent-skills-installer --search react
```

### Non-Interactive Mode (CI/Automation)

```bash
# Install specific skills to specific agents
agent-skills-installer \
  --skills vercel-labs/anti-slop,anthropics/claude-code-setup \
  --agents claude-code,cursor \
  --global \
  --yes
```

### List Available Agents

```bash
agent-skills-installer --list-agents
```

## Options

| Option              | Description                                                     |
| ------------------- | --------------------------------------------------------------- |
| `-s, --sort <type>` | Sort order: `all-time`, `trending`, `hot` (default: `all-time`) |
| `-g, --global`      | Install skills globally                                         |
| `--search <query>`  | Search skills by keyword                                        |
| `--skills <list>`   | Comma-separated list of skills (owner/repo format)              |
| `--agents <list>`   | Comma-separated list of agents                                  |
| `-y, --yes`         | Skip confirmation prompt (required in non-interactive mode)     |
| `--list-agents`     | List available agents                                           |
| `-h, --help`        | Display help                                                    |
| `-V, --version`     | Display version                                                 |

## Exit Codes

| Code | Description                                 |
| ---- | ------------------------------------------- |
| 0    | Success                                     |
| 1    | Partial failure (some installations failed) |
| 2    | All installations failed                    |
| 3    | Argument error (missing required options)   |
| 4    | Network/API error                           |

## Network Requirements

The following operations require network connectivity:

- **Installation**: add-skill fetches skills from GitHub
- **--list-agents**: npx fetches the add-skill package (if not cached)
- **Interactive mode**: Fetches skill list from skills.sh API

When using `--skills` and `--agents` options, the skills.sh API fetch is skipped, but network is still required for the actual installation.

## Development

Node.js >= 18 is required.

```bash
# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test

# Development mode
npm run dev
```

## License

MIT
