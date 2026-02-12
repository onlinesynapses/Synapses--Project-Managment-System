use crate::models::{CommandResult, PodmanImage};
use crate::shell::run_shell_command;

#[tauri::command]
pub async fn podman_available() -> bool {
    match run_shell_command(".".to_string(), "podman".to_string(), vec!["--version".to_string()]).await {
        Ok(result) => result.success,
        Err(_) => false,
    }
}

#[tauri::command]
pub async fn podman_build(path: String, dockerfile: String, tag: String) -> Result<CommandResult, String> {
    let dockerfile_path = std::path::Path::new(&path).join(&dockerfile);

    let result = run_shell_command(
        path,
        "podman".to_string(),
        vec![
            "build".to_string(),
            "-f".to_string(),
            dockerfile_path.to_string_lossy().to_string(),
            "-t".to_string(),
            tag,
            ".".to_string(),
        ],
    ).await?;

    Ok(result)
}

#[tauri::command]
pub async fn podman_run(image: String, command: String) -> Result<CommandResult, String> {
    let args: Vec<String> = command.split_whitespace().map(|s| s.to_string()).collect();
    let mut cmd_args = vec!["run".to_string(), "--rm".to_string(), image];
    cmd_args.extend(args);

    let result = run_shell_command(".".to_string(), "podman".to_string(), cmd_args).await?;
    Ok(result)
}

#[tauri::command]
pub async fn podman_test(path: String, image: String) -> Result<CommandResult, String> {
    // Run tests in container - assumes test command is configured
    let result = run_shell_command(
        path,
        "podman".to_string(),
        vec![
            "run".to_string(),
            "--rm".to_string(),
            "-v".to_string(),
            format!("{}:/app:Z", path),
            "-w".to_string(),
            "/app".to_string(),
            image,
            "sh".to_string(),
            "-c".to_string(),
            "test -f package.json && npm test || echo 'No tests specified'".to_string(),
        ],
    ).await?;

    Ok(result)
}

#[tauri::command]
pub async fn podman_images() -> Result<Vec<PodmanImage>, String> {
    let result = run_shell_command(
        ".".to_string(),
        "podman".to_string(),
        vec![
            "images".to_string(),
            "--format".to_string(),
            "{{.ID}}|{{.Repository}}|{{.Tag}}|{{.Created}}|{{.Size}}".to_string(),
        ],
    ).await?;

    if !result.success {
        return Err(format!("Failed to list images: {}", result.stderr));
    }

    let mut images = Vec::new();

    for line in result.stdout.lines() {
        let parts: Vec<&str> = line.split('|').collect();
        if parts.len() >= 5 {
            images.push(PodmanImage {
                id: parts[0].to_string(),
                repository: parts[1].to_string(),
                tag: parts[2].to_string(),
                created: parts[3].to_string(),
                size: parts[4].to_string(),
            });
        }
    }

    Ok(images)
}
