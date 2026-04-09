use serde::Serialize;
use tauri::AppHandle;

use crate::error::AppError;

#[derive(Debug, Serialize)]
pub struct AppInfo {
    pub version: String,
    pub platform: String,
}

#[tauri::command]
pub fn get_app_info(app: AppHandle) -> Result<AppInfo, AppError> {
    let package_info = app.package_info();
    Ok(AppInfo {
        version: package_info.version.to_string(),
        platform: std::env::consts::OS.to_string(),
    })
}
