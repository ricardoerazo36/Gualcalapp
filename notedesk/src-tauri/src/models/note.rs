use serde::{Deserialize, Serialize};

// Mirrors the Supabase `notes` row so future native commands can operate on
// the same shape the frontend already knows.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Note {
    pub id: String,
    pub user_id: String,
    pub title: String,
    pub content: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}
