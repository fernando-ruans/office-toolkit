#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[tauri::command]
fn save_file_dialog(file_name: String, bytes: Vec<u8>) -> Result<bool, String> {
    let path = rfd::FileDialog::new().set_file_name(&file_name).save_file();

    if let Some(path) = path {
        std::fs::write(path, bytes).map_err(|e| format!("Falha ao salvar arquivo: {e}"))?;
        Ok(true)
    } else {
        Ok(false)
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![save_file_dialog])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
