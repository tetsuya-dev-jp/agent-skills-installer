import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchAllSkills, fetchSkillsPage } from '../api/skills-api.js';
import type { SkillsApiResponse } from '../types/index.js';

describe('skills-api', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('fetchSkillsPage', () => {
    it('should fetch skills with default sort', async () => {
      const mockData: SkillsApiResponse = {
        skills: [{ id: 'skill-1', name: 'Skill 1', installs: 1000, topSource: 'owner/repo1' }],
        hasMore: false,
      };

      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(mockData), { status: 200 }));

      const result = await fetchSkillsPage();

      expect(result).toEqual(mockData);
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('skills.sh/api/skills'),
        expect.any(Object),
      );
    });

    it('should add trending sort parameter', async () => {
      const mockData: SkillsApiResponse = {
        skills: [],
        hasMore: false,
      };

      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(mockData), { status: 200 }));

      await fetchSkillsPage('trending');

      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('sort=trending'),
        expect.any(Object),
      );
    });

    it('should add hot sort parameter', async () => {
      const mockData: SkillsApiResponse = {
        skills: [],
        hasMore: false,
      };

      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(mockData), { status: 200 }));

      await fetchSkillsPage('hot');

      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('sort=hot'),
        expect.any(Object),
      );
    });

    it('should add offset parameter for offsets > 0', async () => {
      const mockData: SkillsApiResponse = {
        skills: [],
        hasMore: false,
      };

      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(mockData), { status: 200 }));

      await fetchSkillsPage('all-time', 50);

      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('offset=50'),
        expect.any(Object),
      );
    });
  });

  describe('fetchAllSkills', () => {
    it('should fetch all pages until hasMore is false', async () => {
      const page1: SkillsApiResponse = {
        skills: [{ id: 'skill-1', name: 'Skill 1', installs: 1000, topSource: 'owner/repo1' }],
        hasMore: true,
      };
      const page2: SkillsApiResponse = {
        skills: [{ id: 'skill-2', name: 'Skill 2', installs: 500, topSource: 'owner/repo2' }],
        hasMore: false,
      };

      fetchMock
        .mockResolvedValueOnce(new Response(JSON.stringify(page1), { status: 200 }))
        .mockResolvedValueOnce(new Response(JSON.stringify(page2), { status: 200 }));

      const result = await fetchAllSkills();

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('skill-1');
      expect(result[1].id).toBe('skill-2');
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        expect.stringContaining('offset=1'),
        expect.any(Object),
      );
    });

    it('should stop at MAX_PAGES', async () => {
      let count = 0;
      fetchMock.mockImplementation(() => {
        count += 1;
        const mockPage: SkillsApiResponse = {
          skills: [{ id: `skill-${count}`, name: 'Skill', installs: 100, topSource: 'owner/repo' }],
          hasMore: true, // always true
        };
        return Promise.resolve(new Response(JSON.stringify(mockPage), { status: 200 }));
      });

      const result = await fetchAllSkills();

      // MAX_PAGES = 10
      expect(result).toHaveLength(10);
      expect(fetchMock).toHaveBeenCalledTimes(10);
    });

    it('should stop when a page returns only duplicates', async () => {
      const mockPage: SkillsApiResponse = {
        skills: [{ id: 'skill-1', name: 'Skill 1', installs: 100, topSource: 'owner/repo' }],
        hasMore: true,
      };

      fetchMock.mockImplementation(() =>
        Promise.resolve(new Response(JSON.stringify(mockPage), { status: 200 })),
      );

      const result = await fetchAllSkills();

      expect(result).toHaveLength(1);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('should parse skills from trending page HTML', async () => {
      const rawSkills = [
        { source: 'owner/repo', skillId: 'skill-1', name: 'Skill 1', installs: 100 },
        { source: 'owner/repo', skillId: 'skill-2', name: 'Skill 2', installs: 200 },
      ];
      const escapedSkills = JSON.stringify(rawSkills).replace(/"/g, '\\"');
      const html = `<script>\\"trendingSkills\\":${escapedSkills}</script>`;

      fetchMock.mockResolvedValueOnce(new Response(html, { status: 200 }));

      const result = await fetchAllSkills('trending');

      expect(result).toEqual([
        { id: 'skill-1', name: 'Skill 1', installs: 100, topSource: 'owner/repo' },
        { id: 'skill-2', name: 'Skill 2', installs: 200, topSource: 'owner/repo' },
      ]);
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/trending'),
        expect.any(Object),
      );
    });

    it('should fall back to API when trending HTML parsing yields no results', async () => {
      const mockPage: SkillsApiResponse = {
        skills: [{ id: 'skill-1', name: 'Skill 1', installs: 100, topSource: 'owner/repo' }],
        hasMore: false,
      };

      fetchMock
        .mockResolvedValueOnce(new Response('<div>no skills</div>', { status: 200 }))
        .mockResolvedValueOnce(new Response(JSON.stringify(mockPage), { status: 200 }));

      const result = await fetchAllSkills('trending');

      expect(result).toHaveLength(1);
      expect(fetchMock).toHaveBeenNthCalledWith(
        1,
        expect.stringContaining('/trending'),
        expect.any(Object),
      );
      expect(fetchMock).toHaveBeenNthCalledWith(
        2,
        expect.stringContaining('skills.sh/api/skills'),
        expect.any(Object),
      );
    });
  });
});
