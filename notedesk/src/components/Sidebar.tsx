import { useAuthStore } from '@/store/authStore';
import type { Note } from '@/types';

interface SidebarProps {
  notes: Note[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}

export function Sidebar({ notes, selectedId, onSelect, onNew }: SidebarProps) {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <h1>NoteDesk</h1>
        <button type="button" onClick={onNew} className="btn btn-primary">
          + New
        </button>
      </header>
      <nav className="sidebar-list">
        {notes.length === 0 ? (
          <p className="empty">No notes yet</p>
        ) : (
          notes.map((note) => (
            <button
              type="button"
              key={note.id}
              onClick={() => onSelect(note.id)}
              className={`sidebar-item${note.id === selectedId ? ' active' : ''}`}
            >
              <span className="sidebar-item-title">{note.title || 'Untitled'}</span>
              <span className="sidebar-item-date">
                {new Date(note.updated_at).toLocaleDateString()}
              </span>
            </button>
          ))
        )}
      </nav>
      <footer className="sidebar-footer">
        <span className="user-email" title={user?.email ?? ''}>
          {user?.email}
        </span>
        <button type="button" onClick={signOut} className="btn btn-ghost">
          Sign out
        </button>
      </footer>
    </aside>
  );
}
