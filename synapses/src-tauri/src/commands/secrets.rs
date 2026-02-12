use keyring::Entry;

#[tauri::command]
pub async fn store_secret(key: String, value: String) -> Result<(), String> {
    let entry = Entry::new("synapses", &key).map_err(|e| format!("Keyring error: {}", e))?;
    entry.set_password(&value).map_err(|e| format!("Store failed: {}", e))?;
    Ok(())
}

#[tauri::command]
pub async fn get_secret(key: String) -> Result<Option<String>, String> {
    let entry = Entry::new("synapses", &key).map_err(|e| format!("Keyring error: {}", e))?;
    match entry.get_password() {
        Ok(value) => Ok(Some(value)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(format!("Get failed: {}", e)),
    }
}

#[tauri::command]
pub async fn delete_secret(key: String) -> Result<(), String> {
    let entry = Entry::new("synapses", &key).map_err(|e| format!("Keyring error: {}", e))?;
    entry.delete_password().map_err(|e| format!("Delete failed: {}", e))?;
    Ok(())
}

#[tauri::command]
pub async fn validate_github_token(token: String) -> Result<bool, String> {
    Ok(token.starts_with("ghp_") || token.starts_with("github_pat_"))
}

#[tauri::command]
pub async fn validate_gitlab_token(token: String, _base_url: Option<String>) -> Result<bool, String> {
    Ok(token.starts_with("glpat-") || token.len() >= 20)
}
