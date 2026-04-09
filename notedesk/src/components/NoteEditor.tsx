import { useEffect, useState } from 'react';
import type { Note, NoteInput } from '@/types';

interface NoteEditorProps {
  note: Note | null;
  onSave: (input: NoteInput) => Promise<void>;
  onDelete: () => Promise<void>;
}

export function NoteEditor({ note, onSave, onDelete }: NoteEditorProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(note?.title ?? '');
    setContent(note?.content ?? '');
    setDirty(false);
  }, [note?.id, note?.title, note?.content]);

  if (!note) {
    return (
      <div className="editor editor-empty">
        <p>Select a note or create a new one.</p>
      </div>
    );
  }

  async function handleSave() {
    setSaving(true);
    await onSave({ title: title.trim() || 'Untitled', content });
    setSaving(false);
    setDirty(false);
  }

  return (
    <section className="editor">
      <input
        className="editor-title"
        value={title}
        placeholder="Title"
        onChange={(e) => {
          setTitle(e.target.value);
          setDirty(true);
        }}
      />
      <textarea
        className="editor-content"
        value={content}
        placeholder="Start writing…"
        onChange={(e) => {
          setContent(e.target.value);
          setDirty(true);
        }}
      />
      <div className="editor-actions">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!dirty || saving}
          onClick={handleSave}
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className="btn btn-danger" onClick={onDelete}>
          Delete
        </button>
      </div>
    </section>
  );
}
