import { useCallback, useEffect, useState } from 'react';
import * as notesService from '@/services/notesService';
import type { Note, NoteInput } from '@/types';

export type NotesStatus = 'idle' | 'loading' | 'error' | 'ready';

export interface UseNotesReturn {
  notes: Note[];
  status: NotesStatus;
  error: string | null;
  refresh: () => Promise<void>;
  create: (input: NoteInput) => Promise<Note | null>;
  update: (id: string, input: Partial<NoteInput>) => Promise<Note | null>;
  remove: (id: string) => Promise<boolean>;
}

export function useNotes(): UseNotesReturn {
  const [notes, setNotes] = useState<Note[]>([]);
  const [status, setStatus] = useState<NotesStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setStatus('loading');
    setError(null);
    const { data, error: err } = await notesService.getNotes();
    if (err) {
      setError(err);
      setStatus('error');
      return;
    }
    setNotes(data ?? []);
    setStatus('ready');
  }, []);

  const create = useCallback(async (input: NoteInput): Promise<Note | null> => {
    const { data, error: err } = await notesService.createNote(input);
    if (err || !data) {
      setError(err);
      return null;
    }
    setNotes((prev) => [data, ...prev]);
    return data;
  }, []);

  const update = useCallback(
    async (id: string, input: Partial<NoteInput>): Promise<Note | null> => {
      const { data, error: err } = await notesService.updateNote(id, input);
      if (err || !data) {
        setError(err);
        return null;
      }
      setNotes((prev) => prev.map((n) => (n.id === id ? data : n)));
      return data;
    },
    [],
  );

  const remove = useCallback(async (id: string): Promise<boolean> => {
    const { error: err } = await notesService.deleteNote(id);
    if (err) {
      setError(err);
      return false;
    }
    setNotes((prev) => prev.filter((n) => n.id !== id));
    return true;
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { notes, status, error, refresh, create, update, remove };
}
