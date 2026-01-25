import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchAllSkills, fetchSkillsPage } from '../api/skills-api.js';
import type { SkillsApiResponse } from '../types/index.js';

describe('skills-api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('fetchSkillsPage', () => {
    it('should fetch skills with default sort', async () => {
      const mockData: SkillsApiResponse = {
        skills: [
          { id: 'skill-1', name: 'Skill 1', installs: 1000, topSource: 'owner/repo1' },
        ],
        hasMore: false,
      };

      vi.spyOn(global, 'fetch').mockResolvedValueOnce(
        new Response(JSON.stringify(mockData), { status: 200 })
      );

      const result = await fetchSkillsPage();

      expect(result).toEqual(mockData);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('skills.sh/api/skills'),
        expect.any(Object)
      );
    });

    it('should add trending sort parameter', async () => {
      const mockData: SkillsApiResponse = {
        skills: [],
        hasMore: false,
      };

      vi.spyOn(global, 'fetch').mockResolvedValueOnce(
        new Response(JSON.stringify(mockData), { status: 200 })
      );

      await fetchSkillsPage('trending');

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('sort=trending'),
        expect.any(Object)
      );
    });

    it('should add hot sort parameter', async () => {
      const mockData: SkillsApiResponse = {
        skills: [],
        hasMore: false,
      };

      vi.spyOn(global, 'fetch').mockResolvedValueOnce(
        new Response(JSON.stringify(mockData), { status: 200 })
      );

      await fetchSkillsPage('hot');

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('sort=hot'),
        expect.any(Object)
      );
    });

    it('should add page parameter for pages > 1', async () => {
      const mockData: SkillsApiResponse = {
        skills: [],
        hasMore: false,
      };

      vi.spyOn(global, 'fetch').mockResolvedValueOnce(
        new Response(JSON.stringify(mockData), { status: 200 })
      );

      await fetchSkillsPage('all-time', 2);

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('page=2'),
        expect.any(Object)
      );
    });
  });

  describe('fetchAllSkills', () => {
    it('should fetch all pages until hasMore is false', async () => {
      const page1: SkillsApiResponse = {
        skills: [
          { id: 'skill-1', name: 'Skill 1', installs: 1000, topSource: 'owner/repo1' },
        ],
        hasMore: true,
      };
      const page2: SkillsApiResponse = {
        skills: [
          { id: 'skill-2', name: 'Skill 2', installs: 500, topSource: 'owner/repo2' },
        ],
        hasMore: false,
      };

      vi.spyOn(global, 'fetch')
        .mockResolvedValueOnce(new Response(JSON.stringify(page1), { status: 200 }))
        .mockResolvedValueOnce(new Response(JSON.stringify(page2), { status: 200 }));

      const result = await fetchAllSkills();

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('skill-1');
      expect(result[1].id).toBe('skill-2');
      expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('should stop at MAX_PAGES', async () => {
      const mockPage: SkillsApiResponse = {
        skills: [{ id: 'skill', name: 'Skill', installs: 100, topSource: 'owner/repo' }],
        hasMore: true, // always true
      };

      // Return a new Response for each call
      vi.spyOn(global, 'fetch').mockImplementation(() =>
        Promise.resolve(new Response(JSON.stringify(mockPage), { status: 200 }))
      );

      const result = await fetchAllSkills();

      // MAX_PAGES = 10
      expect(result).toHaveLength(10);
      expect(fetch).toHaveBeenCalledTimes(10);
    });
  });
});
