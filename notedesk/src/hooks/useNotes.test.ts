import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';

vi.mock('@/services/notesService', () => ({
  getNotes: vi.fn(),
  createNote: vi.fn(),
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
}));

import * as notesService from '@/services/notesService';
import { useNotes } from '@/hooks/useNotes';
import type { Note } from '@/types';

const mockNote: Note = {
  id: '1',
  user_id: 'u1',
  title: 'Hello',
  content: 'World',
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

describe('useNotes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('loads notes on mount', async () => {
    vi.mocked(notesService.getNotes).mockResolvedValue({ data: [mockNote], error: null });
    const { result } = renderHook(() => useNotes());
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.notes).toEqual([mockNote]);
    expect(result.current.error).toBeNull();
  });

  it('sets error status when getNotes fails', async () => {
    vi.mocked(notesService.getNotes).mockResolvedValue({ data: null, error: 'boom' });
    const { result } = renderHook(() => useNotes());
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toBe('boom');
    expect(result.current.notes).toEqual([]);
  });

  it('prepends a newly created note', async () => {
    vi.mocked(notesService.getNotes).mockResolvedValue({ data: [], error: null });
    vi.mocked(notesService.createNote).mockResolvedValue({ data: mockNote, error: null });
    const { result } = renderHook(() => useNotes());
    await waitFor(() => expect(result.current.status).toBe('ready'));
    await act(async () => {
      await result.current.create({ title: 'Hello', content: 'World' });
    });
    expect(result.current.notes).toEqual([mockNote]);
    expect(notesService.createNote).toHaveBeenCalledWith({ title: 'Hello', content: 'World' });
  });

  it('removes a note from the list on success', async () => {
    vi.mocked(notesService.getNotes).mockResolvedValue({ data: [mockNote], error: null });
    vi.mocked(notesService.deleteNote).mockResolvedValue({ data: true, error: null });
    const { result } = renderHook(() => useNotes());
    await waitFor(() => expect(result.current.status).toBe('ready'));
    await act(async () => {
      const ok = await result.current.remove('1');
      expect(ok).toBe(true);
    });
    expect(result.current.notes).toEqual([]);
  });
});
