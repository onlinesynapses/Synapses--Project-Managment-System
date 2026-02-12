use tauri::Manager;
use tauri_plugin_sql::{Migration, MigrationKind};

mod commands;
mod db;
mod git;
mod models;
mod podman;
mod secrets;
mod shell;

pub use models::*;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![
        Migration {
            version: 1,
            description: "create initial schema",
            sql: include_str!("../migrations/001_initial.sql"),
            kind: MigrationKind::Up,
        },
    ];

    tauri::Builder::default()
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:synapses.db", migrations)
                .build(),
        )
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            // Filesystem
            commands::read_dir,
            commands::path_exists,
            commands::detect_project_type,
            // Git
            commands::git_status,
            commands::git_commit,
            commands::git_push,
            commands::git_pull,
            commands::git_fetch,
            commands::git_log,
            commands::git_diff,
            commands::git_init,
            commands::git_add_remote,
            // Podman
            commands::podman_build,
            commands::podman_run,
            commands::podman_test,
            commands::podman_images,
            commands::podman_available,
            // Shell
            commands::run_command,
            commands::stream_command,
            // Secrets
            commands::store_secret,
            commands::get_secret,
            commands::delete_secret,
            commands::validate_github_token,
            commands::validate_gitlab_token,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
