import { supabase } from '@/services/supabase';
import type { Note, NoteInput, ServiceResult } from '@/types';

function toMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return 'Unknown error';
}

export async function getNotes(): Promise<ServiceResult<Note[]>> {
  try {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('updated_at', { ascending: false });
    if (error) return { data: null, error: error.message };
    return { data: data ?? [], error: null };
  } catch (err) {
    return { data: null, error: toMessage(err) };
  }
}

export async function createNote(input: NoteInput): Promise<ServiceResult<Note>> {
  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      return { data: null, error: userError?.message ?? 'Not authenticated' };
    }
    const { data, error } = await supabase
      .from('notes')
      .insert({
        user_id: userData.user.id,
        title: input.title,
        content: input.content ?? null,
      })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: toMessage(err) };
  }
}

export async function updateNote(
  id: string,
  input: Partial<NoteInput>,
): Promise<ServiceResult<Note>> {
  try {
    const { data, error } = await supabase
      .from('notes')
      .update({
        ...(input.title !== undefined && { title: input.title }),
        ...(input.content !== undefined && { content: input.content }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: toMessage(err) };
  }
}

export async function deleteNote(id: string): Promise<ServiceResult<true>> {
  try {
    const { error } = await supabase.from('notes').delete().eq('id', id);
    if (error) return { data: null, error: error.message };
    return { data: true, error: null };
  } catch (err) {
    return { data: null, error: toMessage(err) };
  }
}
