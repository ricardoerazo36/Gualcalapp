export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string | null;
  created_at: string;
  updated_at: string;
}

export interface NoteInput {
  title: string;
  content?: string | null;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

export interface AppInfo {
  version: string;
  platform: string;
}

// Minimal typed view of the Supabase schema. Extend as more tables are added.
export interface Database {
  public: {
    Tables: {
      notes: {
        Row: Note;
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          content?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          content?: string | null;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
