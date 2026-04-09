import { useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { NoteEditor } from '@/components/NoteEditor';
import { useNotes } from '@/hooks/useNotes';
import { useToastStore } from '@/store/toastStore';
import type { NoteInput } from '@/types';

// Desktop layout: fixed sidebar + flexible editor, no mobile breakpoints.
export default function Dashboard() {
  const { notes, status, error, create, update, remove } = useNotes();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const show = useToastStore((s) => s.show);

  const selected = notes.find((n) => n.id === selectedId) ?? null;

  async function handleNew() {
    const created = await create({ title: 'Untitled', content: '' });
    if (created) {
      setSelectedId(created.id);
      show('Note created', 'success');
    } else {
      show('Could not create note', 'error');
    }
  }

  async function handleSave(input: NoteInput) {
    if (!selected) return;
    const updated = await update(selected.id, input);
    show(updated ? 'Saved' : 'Save failed', updated ? 'success' : 'error');
  }

  async function handleDelete() {
    if (!selected) return;
    const ok = await remove(selected.id);
    if (ok) {
      setSelectedId(null);
      show('Note deleted', 'success');
    } else {
      show('Could not delete note', 'error');
    }
  }

  if (status === 'idle' || (status === 'loading' && notes.length === 0)) {
    return <div className="centered">Loading notes…</div>;
  }

  if (status === 'error') {
    return (
      <div className="centered">
        <p className="form-error">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Sidebar notes={notes} selectedId={selectedId} onSelect={setSelectedId} onNew={handleNew} />
      <main className="main-content">
        <NoteEditor note={selected} onSave={handleSave} onDelete={handleDelete} />
      </main>
    </div>
  );
}
