import type { Skill } from '../types/index.js';

/**
 * インストール数をフォーマット
 * 1000 以上: 66.0k, 1.5k のように k 表記
 * 1000 未満: そのまま表示
 */
export function formatInstalls(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return String(count);
}

/**
 * スキル選択 UI 用のフォーマット
 */
export function formatSkillOption(skill: Skill): { label: string; hint: string } {
  return {
    label: skill.name,
    hint: `${formatInstalls(skill.installs)} installs | ${skill.topSource}`,
  };
}

/**
 * スキル名を取得（Skill オブジェクトまたは文字列から）
 */
export function getSkillName(skill: Skill | string): string {
  return typeof skill === 'string' ? skill : skill.name;
}

/**
 * スキルソースを取得（Skill オブジェクトまたは文字列から）
 */
export function getSkillSource(skill: Skill | string): string {
  return typeof skill === 'string' ? skill : skill.topSource;
}
