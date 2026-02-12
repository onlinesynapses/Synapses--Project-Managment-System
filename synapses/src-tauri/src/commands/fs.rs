use crate::models::{DirEntry, ProjectType};
use std::path::Path;
use walkdir::WalkDir;

#[tauri::command]
pub async fn read_dir(path: String) -> Result<Vec<DirEntry>, String> {
    let mut entries = Vec::new();

    match std::fs::read_dir(&path) {
        Ok(dir) => {
            for entry in dir.flatten() {
                let metadata = entry.metadata().ok();
                let is_dir = metadata.as_ref().map(|m| m.is_dir()).unwrap_or(false);
                let is_file = metadata.as_ref().map(|m| m.is_file()).unwrap_or(false);
                let is_symlink = metadata.as_ref().map(|m| m.is_symlink()).unwrap_or(false);

                entries.push(DirEntry {
                    name: entry.file_name().to_string_lossy().to_string(),
                    path: entry.path().to_string_lossy().to_string(),
                    is_dir,
                    is_file,
                    is_symlink,
                });
            }
            Ok(entries)
        }
        Err(e) => Err(format!("Failed to read directory: {}", e)),
    }
}

#[tauri::command]
pub async fn path_exists(path: String) -> bool {
    Path::new(&path).exists()
}

#[tauri::command]
pub async fn detect_project_type(path: String) -> Result<ProjectType, String> {
    let path = Path::new(&path);

    if !path.is_dir() {
        return Err("Path is not a directory".to_string());
    }

    let mut has_git = false;
    let mut has_dockerfile = false;
    let mut has_compose = false;
    let mut package_manager = None;
    let mut languages = Vec::new();
    let mut frameworks = Vec::new();

    // Check for git
    if path.join(".git").is_dir() {
        has_git = true;
    }

    // Check for docker files
    if path.join("Dockerfile").is_file() || path.join("dockerfile").is_file() {
        has_dockerfile = true;
    }

    if path.join("docker-compose.yml").is_file() ||
       path.join("docker-compose.yaml").is_file() ||
       path.join("compose.yml").is_file() ||
       path.join("compose.yaml").is_file() {
        has_compose = true;
    }

    // Detect package managers and languages
    if path.join("package.json").is_file() {
        package_manager = Some("npm".to_string());
        languages.push("JavaScript".to_string());

        // Check for framework indicators
        let package_json = std::fs::read_to_string(path.join("package.json")).unwrap_or_default();
        if package_json.contains("react") {
            frameworks.push("React".to_string());
        }
        if package_json.contains("vue") {
            frameworks.push("Vue".to_string());
        }
        if package_json.contains("next") {
            frameworks.push("Next.js".to_string());
        }
        if package_json.contains("svelte") {
            frameworks.push("Svelte".to_string());
        }
    }

    if path.join("Cargo.toml").is_file() {
        package_manager = Some("cargo".to_string());
        languages.push("Rust".to_string());
    }

    if path.join("go.mod").is_file() {
        package_manager = Some("go modules".to_string());
        languages.push("Go".to_string());
    }

    if path.join("requirements.txt").is_file() || path.join("pyproject.toml").is_file() {
        package_manager = Some("pip".to_string());
        languages.push("Python".to_string());
    }

    if path.join("pom.xml").is_file() || path.join("build.gradle").is_file() {
        languages.push("Java".to_string());
    }

    // Check for TypeScript
    if path.join("tsconfig.json").is_file() {
        if !languages.contains(&"JavaScript".to_string()) {
            languages.push("JavaScript".to_string());
        }
        languages.push("TypeScript".to_string());
    }

    Ok(ProjectType {
        has_git,
        has_dockerfile,
        has_compose,
        package_manager,
        languages,
        frameworks,
    })
}
