mod commands;
mod error;
mod models;

pub use error::AppError;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::app_info::get_app_info,
            commands::config::save_local_config,
            commands::config::load_local_config,
        ])
        .run(tauri::generate_context!())
        .expect("error while running NoteDesk");
}
