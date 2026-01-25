# agent-skills-installer

[日本語](README.ja.md) | [English](README.md)

skills.sh から AI エージェント向けスキルを対話的に検索してインストールする CLI です。

## 特長

- スキル一覧を TUI で検索・選択
- 名前/ID/配布元で検索・フィルタ
- 25 以上の AI エージェントをサポート
- CI/自動化向けの非対話モード
- 複数スキルを複数エージェントに一括インストール

## インストール

```bash
npx agent-skills-installer
```

グローバルインストール:

```bash
npm install -g agent-skills-installer
agent-skills-installer
```

## 使い方

### 対話モード（デフォルト）

```bash
# すべてのスキルを閲覧（全期間インストール数順）
agent-skills-installer

# トレンド順で表示
agent-skills-installer --sort trending

# キーワード検索
agent-skills-installer --search react
```

### 非対話モード（CI/自動化）

```bash
# 特定スキルを特定エージェントへインストール
agent-skills-installer \
  --skills vercel-labs/anti-slop,anthropics/claude-code-setup \
  --agents claude-code,cursor \
  --global \
  --yes
```

### 対応エージェント一覧

```bash
agent-skills-installer --list-agents
```

## オプション

| オプション          | 説明                                                      |
| ------------------- | --------------------------------------------------------- |
| `-s, --sort <type>` | 並び順: `all-time`, `trending`, `hot`（既定: `all-time`） |
| `-g, --global`      | グローバルにインストール                                  |
| `--search <query>`  | キーワード検索                                            |
| `--skills <list>`   | スキルのカンマ区切りリスト（owner/repo）                  |
| `--agents <list>`   | エージェントのカンマ区切りリスト                          |
| `-y, --yes`         | 確認プロンプトをスキップ（非対話モード必須）              |
| `--list-agents`     | 対応エージェント一覧                                      |
| `-h, --help`        | ヘルプ表示                                                |
| `-V, --version`     | バージョン表示                                            |

## 終了コード

| コード | 内容                             |
| ------ | -------------------------------- |
| 0      | 成功                             |
| 1      | 一部失敗                         |
| 2      | すべて失敗                       |
| 3      | 引数エラー（必須オプション不足） |
| 4      | ネットワーク/API エラー          |

## ネットワーク要件

- **インストール**: add-skill が GitHub からスキルを取得
- **--list-agents**: add-skill パッケージ取得（キャッシュなし時）
- **対話モード**: skills.sh API からスキル一覧を取得

`--skills` と `--agents` を指定した場合、skills.sh API の取得は省略しますが、インストール自体にはネットワークが必要です。

## 開発

Node.js 20.17 以上が必要です。

```bash
# 依存関係をインストール
npm install

# ビルド
npm run build

# テスト実行
npm test

# 開発モード
npm run dev
```

## ライセンス

MIT
