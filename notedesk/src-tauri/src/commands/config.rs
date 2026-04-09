use std::fs;
use std::path::PathBuf;

use serde_json::Value;
use tauri::{AppHandle, Manager};

use crate::error::AppError;

const CONFIG_FILENAME: &str = "user-config.json";
// Reject absurdly large payloads early; local config is meant to be small.
const MAX_CONFIG_BYTES: usize = 256 * 1024;

fn config_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::Path(e.to_string()))?;
    if !dir.exists() {
        fs::create_dir_all(&dir)?;
    }
    Ok(dir.join(CONFIG_FILENAME))
}

#[tauri::command]
pub fn save_local_config(app: AppHandle, config: String) -> Result<(), AppError> {
    if config.len() > MAX_CONFIG_BYTES {
        return Err(AppError::Validation(format!(
            "config payload exceeds {MAX_CONFIG_BYTES} bytes"
        )));
    }
    // Parse-only validation: ensures we never write malformed JSON to disk.
    let _: Value = serde_json::from_str(&config)
        .map_err(|e| AppError::Validation(format!("invalid JSON payload: {e}")))?;
    let path = config_path(&app)?;
    fs::write(path, config)?;
    Ok(())
}

#[tauri::command]
pub fn load_local_config(app: AppHandle) -> Result<String, AppError> {
    let path = config_path(&app)?;
    if !path.exists() {
        return Ok("{}".to_string());
    }
    let contents = fs::read_to_string(&path)?;
    // Re-validate on read so corrupted files surface as a typed error instead of garbage.
    let _: Value = serde_json::from_str(&contents)
        .map_err(|e| AppError::Validation(format!("stored config is not valid JSON: {e}")))?;
    Ok(contents)
}
