import { describe, it, expect } from 'vitest';
import {
  formatInstalls,
  formatSkillOption,
  getSkillName,
  getSkillSource,
} from '../utils/format.js';
import type { Skill } from '../types/index.js';

describe('formatInstalls', () => {
  it('should format numbers >= 1000 with k suffix', () => {
    expect(formatInstalls(1000)).toBe('1.0k');
    expect(formatInstalls(1500)).toBe('1.5k');
    expect(formatInstalls(65997)).toBe('66.0k');
    expect(formatInstalls(100000)).toBe('100.0k');
  });

  it('should return numbers < 1000 as-is', () => {
    expect(formatInstalls(0)).toBe('0');
    expect(formatInstalls(1)).toBe('1');
    expect(formatInstalls(999)).toBe('999');
  });
});

describe('formatSkillOption', () => {
  it('should format skill for display', () => {
    const skill: Skill = {
      id: 'test-skill',
      name: 'Test Skill',
      installs: 5000,
      topSource: 'owner/repo',
    };

    const result = formatSkillOption(skill);

    expect(result.label).toBe('Test Skill');
    expect(result.hint).toBe('5.0k installs | owner/repo');
  });
});

describe('getSkillName', () => {
  it('should return name from Skill object', () => {
    const skill: Skill = {
      id: 'test',
      name: 'Test Skill',
      installs: 100,
      topSource: 'owner/repo',
    };

    expect(getSkillName(skill)).toBe('Test Skill');
  });

  it('should return string as-is', () => {
    expect(getSkillName('owner/repo')).toBe('owner/repo');
  });
});

describe('getSkillSource', () => {
  it('should return topSource from Skill object', () => {
    const skill: Skill = {
      id: 'test',
      name: 'Test Skill',
      installs: 100,
      topSource: 'owner/repo',
    };

    expect(getSkillSource(skill)).toBe('owner/repo');
  });

  it('should return string as-is', () => {
    expect(getSkillSource('owner/repo')).toBe('owner/repo');
  });
});
