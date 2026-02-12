use crate::models::CommandResult;
use std::process::Stdio;
use tokio::process::Command;

pub async fn run_shell_command(
    cwd: String,
    command: String,
    args: Vec<String>,
) -> Result<CommandResult, String> {
    let output = Command::new(&command)
        .args(&args)
        .current_dir(&cwd)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .output()
        .await
        .map_err(|e| format!("Failed to execute command: {}", e))?;

    let stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();
    let success = output.status.success();
    let exit_code = output.status.code().unwrap_or(-1);

    Ok(CommandResult {
        success,
        stdout,
        stderr,
        exit_code,
    })
}

#[tauri::command]
pub async fn run_command(cwd: String, command: String, args: Vec<String>) -> Result<CommandResult, String> {
    run_shell_command(cwd, command, args).await
}

#[tauri::command]
pub async fn stream_command(
    cwd: String,
    command: String,
    args: Vec<String>,
) -> Result<String, String> {
    // For now, return the output as a stream would
    // In production, this would use Tauri's event system
    let result = run_shell_command(cwd, command, args).await?;

    if result.success {
        Ok(result.stdout)
    } else {
        Err(result.stderr)
    }
}
