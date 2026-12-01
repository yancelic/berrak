import type { Dream } from '@/db/dreams';

import { buildExport } from './export';

jest.mock('expo-file-system', () => ({}));
jest.mock('expo-sharing', () => ({}));

const dream: Dream = {
  id: 1,
  createdAt: '2026-12-02T05:48:00.000Z',
  dreamDate: '2026-12-01',
  title: 'Deniz',
  body: 'Mavi su',
  audioUri: 'file:///audio/1.m4a',
  isLucid: true,
  clarity: 4,
  mood: 'calm',
  tags: ['deniz'],
};

describe('buildExport', () => {
  it('includes every field except the audio path', () => {
    const out = JSON.parse(buildExport([dream, { ...dream, id: 2, audioUri: null }], new Date('2026-12-02T08:00:00Z')));
    expect(out.exportedAt).toBe('2026-12-02T08:00:00.000Z');
    expect(out.dreams).toHaveLength(2);
    expect(out.dreams[0]).toEqual({
      id: 1,
      createdAt: '2026-12-02T05:48:00.000Z',
      dreamDate: '2026-12-01',
      title: 'Deniz',
      body: 'Mavi su',
      isLucid: true,
      clarity: 4,
      mood: 'calm',
      tags: ['deniz'],
      hasRecording: true,
    });
    expect(out.dreams[1].hasRecording).toBe(false);
  });
});
