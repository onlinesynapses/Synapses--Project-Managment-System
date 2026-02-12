use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Project {
    pub id: String,
    pub name: String,
    pub description: String,
    pub local_path: String,
    pub remotes: serde_json::Value,
    pub container: serde_json::Value,
    pub tags: Vec<String>,
    pub dependencies: Vec<String>,
    pub tech_stack: Vec<String>,
    pub context: serde_json::Value,
    pub status: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProjectContext {
    pub summary: String,
    pub architecture: String,
    pub current_state: String,
    pub gaps: Vec<String>,
    pub next_actions: Vec<String>,
    pub ai_prompt: String,
    pub last_updated: String,
}

impl Default for ProjectContext {
    fn default() -> Self {
        Self {
            summary: String::new(),
            architecture: String::new(),
            current_state: String::new(),
            gaps: vec![],
            next_actions: vec![],
            ai_prompt: String::new(),
            last_updated: chrono::Utc::now().to_rfc3339(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BuildResult {
    pub id: String,
    pub project_id: String,
    #[serde(rename = "type")]
    pub build_type: String,
    pub status: String,
    pub output: String,
    pub exit_code: i32,
    pub duration_ms: i64,
    pub timestamp: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SyncEvent {
    pub id: String,
    pub project_id: String,
    pub action: String,
    pub status: String,
    pub message: String,
    pub timestamp: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Tag {
    pub id: String,
    pub name: String,
    pub color: String,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Dependency {
    pub from_project_id: String,
    pub to_project_id: String,
    #[serde(rename = "type")]
    pub dep_type: String,
    pub label: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GitStatus {
    pub branch: String,
    pub ahead: i32,
    pub behind: i32,
    pub uncommitted: i32,
    pub untracked: i32,
    pub modified: Vec<String>,
    pub staged: Vec<String>,
    pub clean: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GitCommit {
    pub hash: String,
    pub message: String,
    pub author: String,
    pub date: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PodmanImage {
    pub id: String,
    pub repository: String,
    pub tag: String,
    pub created: String,
    pub size: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CommandResult {
    pub success: bool,
    pub stdout: String,
    pub stderr: String,
    pub exit_code: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DirEntry {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub is_file: bool,
    pub is_symlink: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProjectType {
    pub has_git: bool,
    pub has_dockerfile: bool,
    pub has_compose: bool,
    pub package_manager: Option<String>,
    pub languages: Vec<String>,
    pub frameworks: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StreamEvent {
    pub event: String,
    pub data: String,
}
