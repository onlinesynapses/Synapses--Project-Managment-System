use crate::models::{GitCommit, GitStatus};
use crate::shell::run_shell_command;
use regex::Regex;

#[tauri::command]
pub async fn git_status(path: String) -> Result<GitStatus, String> {
    // Check if git repo
    let result = run_shell_command(path.clone(), "git".to_string(), vec!["status".to_string(), "--porcelain".to_string(), "-b".to_string()]).await?;

    if !result.success {
        return Err("Not a git repository".to_string());
    }

    let output = result.stdout;
    let lines: Vec<&str> = output.lines().collect();

    let mut branch = "main".to_string();
    let mut ahead = 0;
    let mut behind = 0;
    let mut modified = Vec::new();
    let mut staged = Vec::new();
    let mut untracked = 0;

    // Parse branch line
    if let Some(first_line) = lines.first() {
        if first_line.starts_with("##") {
            let branch_info = &first_line[3..];

            // Parse ahead/behind
            if let Some(idx) = branch_info.find("[") {
                let branch_name = &branch_info[..idx];
                branch = branch_name.split("...").next().unwrap_or(branch_name).to_string();

                let stats = &branch_info[idx+1..branch_info.len()-1];
                let ahead_re = Regex::new(r"ahead (\d+)").unwrap();
                let behind_re = Regex::new(r"behind (\d+)").unwrap();

                if let Some(cap) = ahead_re.captures(stats) {
                    ahead = cap[1].parse().unwrap_or(0);
                }
                if let Some(cap) = behind_re.captures(stats) {
                    behind = cap[1].parse().unwrap_or(0);
                }
            } else {
                branch = branch_info.split("...").next().unwrap_or(branch_info).to_string();
            }
        }
    }

    // Parse file status
    for line in lines.iter().skip(1) {
        if line.len() < 2 {
            continue;
        }
        let status = &line[..2];
        let file = &line[3..];

        match status.chars().next() {
            Some('M') | Some('A') | Some('D') | Some('R') | Some('C') => {
                staged.push(file.to_string());
            }
            _ => {}
        }

        match status.chars().nth(1) {
            Some('M') | Some('D') => {
                modified.push(file.to_string());
            }
            Some('?') => {
                untracked += 1;
            }
            _ => {}
        }
    }

    let uncommitted = modified.len() + staged.len();
    let clean = uncommitted == 0 && untracked == 0 && ahead == 0 && behind == 0;

    Ok(GitStatus {
        branch,
        ahead,
        behind,
        uncommitted: uncommitted as i32,
        untracked,
        modified,
        staged,
        clean,
    })
}

#[tauri::command]
pub async fn git_commit(path: String, message: String) -> Result<(), String> {
    // Stage all changes first
    let stage_result = run_shell_command(path.clone(), "git".to_string(), vec!["add".to_string(), ".".to_string()]).await?;

    if !stage_result.success {
        return Err(format!("Failed to stage changes: {}", stage_result.stderr));
    }

    // Commit
    let result = run_shell_command(path, "git".to_string(), vec!["commit".to_string(), "-m".to_string(), message]).await?;

    if !result.success {
        return Err(format!("Failed to commit: {}", result.stderr));
    }

    Ok(())
}

#[tauri::command]
pub async fn git_push(path: String, remote: String, branch: String) -> Result<(), String> {
    let result = run_shell_command(path, "git".to_string(), vec!["push".to_string(), remote, branch]).await?;

    if !result.success {
        return Err(format!("Failed to push: {}", result.stderr));
    }

    Ok(())
}

#[tauri::command]
pub async fn git_pull(path: String) -> Result<String, String> {
    let result = run_shell_command(path, "git".to_string(), vec!["pull".to_string()]).await?;

    if !result.success {
        return Err(format!("Failed to pull: {}", result.stderr));
    }

    Ok(result.stdout)
}

#[tauri::command]
pub async fn git_fetch(path: String) -> Result<(), String> {
    let result = run_shell_command(path, "git".to_string(), vec!["fetch".to_string()]).await?;

    if !result.success {
        return Err(format!("Failed to fetch: {}", result.stderr));
    }

    Ok(())
}

#[tauri::command]
pub async fn git_log(path: String, limit: u32) -> Result<Vec<GitCommit>, String> {
    let format = "%H|%s|%an|%ai".to_string();
    let result = run_shell_command(
        path,
        "git".to_string(),
        vec![
            "log".to_string(),
            format!("-n{}", limit),
            format!("--pretty=format:{}", format),
        ],
    ).await?;

    if !result.success {
        return Err(format!("Failed to get log: {}", result.stderr));
    }

    let mut commits = Vec::new();

    for line in result.stdout.lines() {
        let parts: Vec<&str> = line.split('|').collect();
        if parts.len() >= 4 {
            commits.push(GitCommit {
                hash: parts[0].to_string(),
                message: parts[1].to_string(),
                author: parts[2].to_string(),
                date: parts[3].to_string(),
            });
        }
    }

    Ok(commits)
}

#[tauri::command]
pub async fn git_diff(path: String) -> Result<String, String> {
    let result = run_shell_command(path, "git".to_string(), vec!["diff".to_string()]).await?;
    Ok(result.stdout)
}

#[tauri::command]
pub async fn git_init(path: String) -> Result<(), String> {
    let result = run_shell_command(path, "git".to_string(), vec!["init".to_string()]).await?;

    if !result.success {
        return Err(format!("Failed to init git: {}", result.stderr));
    }

    Ok(())
}

#[tauri::command]
pub async fn git_add_remote(path: String, name: String, url: String) -> Result<(), String> {
    let result = run_shell_command(path, "git".to_string(), vec!["remote".to_string(), "add".to_string(), name, url]).await?;

    if !result.success {
        return Err(format!("Failed to add remote: {}", result.stderr));
    }

    Ok(())
}
