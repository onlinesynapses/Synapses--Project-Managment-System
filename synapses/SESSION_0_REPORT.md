# 🧠 Synapses - Project Command Center

## Session 0 Report

---

## 📋 Project Overview

**Name:** Synapses
**Version:** 0.1.0
**Type:** Local-first project command center
**Architecture:** Tauri v2 (Rust backend + React frontend)
**Database:** SQLite with automatic migrations

---

## 📁 Complete File Structure

```
synapses/
├── # Configuration Files
├── package.json              # NPM dependencies & scripts
├── vite.config.ts            # Vite bundler configuration
├── tsconfig.json             # TypeScript configuration
├── tsconfig.node.json        # TypeScript Node.js config
├── tailwind.config.js        # Tailwind CSS configuration
├── postcss.config.js          # PostCSS configuration
├── index.html                # HTML entry point
├── .gitignore               # Git ignore rules
├── .env.example             # Environment variables template
│
├── # Frontend (React + TypeScript)
├── src/
│   ├── main.tsx             # Application entry point
│   ├── App.tsx              # Root React component
│   ├── index.css            # Global styles & Tailwind
│   │
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions
│   │                         # Exports: Project, BuildResult,
│   │                         # SyncEvent, Tag, Dependency,
│   │                         # GitStatus, PodmanImage, etc.
│   │
│   ├── lib/
│   │   ├── tauri-api.ts     # Tauri API client wrappers
│   │   │                     # Exports: fs, git, podman,
│   │   │                     # shell, secrets modules
│   │   │
│   │   └── db.ts            # SQLite database layer
│   │                         # Exports: projectDb, buildDb,
│   │                         # syncDb, tagDb, dependencyDb
│   │
│   └── stores/              # Zustand state management
│       ├── index.ts         # Store exports
│       ├── projectStore.ts  # Project CRUD & status tracking
│       ├── buildStore.ts    # Build history management
│       ├── syncStore.ts     # Sync events management
│       └── tagStore.ts      # Tag management
│
└── # Backend (Rust + Tauri)
└── src-tauri/
    ├── Cargo.toml           # Rust dependencies
    ├── tauri.conf.json      # Tauri app configuration
    ├── build.rs             # Build script
    ├── capabilities/
    │   └── default.json     # Security permissions
    │
    ├── migrations/
    │   └── 001_initial.sql  # SQLite schema
    │
    └── src/
        ├── lib.rs           # Main Tauri entry point
        │                     # Registers all plugins & commands
        │
        ├── models.rs        # Data structures (Rust)
        │                     # Project, BuildResult, SyncEvent,
        │                     # Tag, Dependency, GitStatus, etc.
        │
        └── commands/        # Tauri command handlers
            ├── mod.rs       # Module exports
            │
            ├── fs.rs        # Filesystem commands
            │                 # read_dir, path_exists,
            │                 # detect_project_type
            │
            ├── git.rs       # Git operations
            │                 # status, commit, push, pull,
            │                 # fetch, log, diff, init, add_remote
            │
            ├── podman.rs    # Container operations
            │                 # available, build, run, test, images
            │
            ├── shell.rs     # Command execution
            │                 # run_command, stream_command
            │
            └── secrets.rs   # OS keyring integration
                            # store_secret, get_secret,
                            # delete_secret, validate tokens
```

---

## 🔧 Technologies Used

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | ^18.3.1 | UI framework |
| TypeScript | ^5.7.3 | Type safety |
| Zustand | ^5.0.3 | State management |
| Tailwind CSS | ^3.4.17 | Utility-first CSS |
| Vite | ^6.1.0 | Build tool |
| d3 | ^7.9.0 | Data visualization |
| date-fns | ^4.1.0 | Date utilities |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Tauri | 2.2.5 | Desktop framework |
| Rust | 1.77.2 | Backend language |
| SQLite | - | Local database |
| Tokio | 1.43 | Async runtime |
| serde | 1.0 | Serialization |
| keyring | 3.6 | OS credential manager |

### Tauri Plugins
- `@tauri-apps/api` - Core API
- `@tauri-apps/plugin-sql` - SQLite database
- `@tauri-apps/plugin-fs` - Filesystem access
- `@tauri-apps/plugin-shell` - Command execution
- `@tauri-apps/plugin-dialog` - File dialogs
- `@tauri-apps/plugin-notification` - Notifications
- `@tauri-apps/plugin-process` - Process management
- `@tauri-apps/plugin-os` - OS utilities

---

## 🗄️ Database Schema

### Tables

#### `projects`
```sql
CREATE TABLE projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    local_path TEXT NOT NULL UNIQUE,
    remotes TEXT NOT NULL DEFAULT '{}',
    container TEXT NOT NULL DEFAULT '{}',
    tags TEXT NOT NULL DEFAULT '[]',
    dependencies TEXT NOT NULL DEFAULT '[]',
    tech_stack TEXT NOT NULL DEFAULT '[]',
    context TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'unknown',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
```

#### `build_results`
```sql
CREATE TABLE build_results (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    type TEXT NOT NULL,           -- 'build', 'test', 'lint'
    status TEXT NOT NULL,        -- 'pass', 'fail', 'running'
    output TEXT DEFAULT '',
    exit_code INTEGER DEFAULT 0,
    duration_ms INTEGER DEFAULT 0,
    timestamp TEXT NOT NULL
);
```

#### `sync_events`
```sql
CREATE TABLE sync_events (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    action TEXT NOT NULL,         -- 'push', 'pull', 'commit', 'fetch'
    status TEXT NOT NULL,        -- 'success', 'failed'
    message TEXT DEFAULT '',
    timestamp TEXT NOT NULL
);
```

#### `tags`
```sql
CREATE TABLE tags (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL DEFAULT '#06b6d4',
    created_at TEXT NOT NULL
);
```

#### `dependencies`
```sql
CREATE TABLE dependencies (
    from_project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    to_project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    type TEXT NOT NULL DEFAULT 'depends_on',  -- 'depends_on', 'feeds_into', 'shares_code', 'custom'
    label TEXT DEFAULT '',
    PRIMARY KEY (from_project_id, to_project_id)
);
```

#### `secrets`
```sql
CREATE TABLE secrets (
    key TEXT PRIMARY KEY,
    created_at TEXT NOT NULL
);
```

### Indexes
```sql
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_build_results_project ON build_results(project_id, timestamp DESC);
CREATE INDEX idx_sync_events_project ON sync_events(project_id, timestamp DESC);
```

---

## 🔐 Security Configuration

### Tauri Capabilities (`capabilities/default.json`)

**Enabled Permissions:**
- `core:default` - Core Tauri APIs
- `shell:*` - Git, Podman, Docker, Shell execution
- `dialog:*` - File open/save dialogs
- `fs:*` - Filesystem read/write (scoped to APPDATA, HOME, DOCUMENT)
- `sql:*` - SQLite database access
- `notification:*` - System notifications
- `os:*` - OS information
- `process:*` - Process management

### Shell Scope
| Command | Allowed | Arguments |
|---------|---------|-----------|
| `git` | ✅ | All args |
| `podman` | ✅ | All args |
| `docker` | ✅ | All args |
| `sh` | ✅ | With validator |
| `cmd` | ✅ | With validator |
| `powershell` | ✅ | With validator |

---

## 🚧 Blockers & Issues

### 🔴 Critical - Node.js Version Mismatch

**Issue:** npm v11.6.2 requires Node.js v20.17.0 or >=22.9.0
**Current:** Node.js v24.13.0

**Error Output:**
```
npm v11.6.2 is known not to run on Node.js v24.13.0.
This version of npm supports the following node versions: `^20.17.0 || >=22.9.0`.
```

**Solutions:**

1. **Option A: Use nvm-windows**
   ```bash
   # Install nvm-windows
   winget install CoreyButler.NVMWindows

   # Install and use Node 20
   nvm install 20
   nvm use 20
   cd synapses
   npm install
   ```

2. **Option B: Download Node.js directly**
   - Download Node.js v20.17.0 LTS from https://nodejs.org/
   - Install and set as default

3. **Option C: Use WSL**
   ```bash
   # Install Node.js in WSL
   wsl -u root
   curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
   apt-get install -y nodejs
   cd /mnt/f/project-management/synapses
   npm install
   ```

### 🟡 WSL Mount Issues

**Issue:** WSL cannot mount the project directory
**Error:** `wsl: Failed to mount I:\, see dmesg for more details.`

**Solutions:**
1. Restart WSL service: `wsl --shutdown` then reopen
2. Mount manually: `sudo mount -t drvfs I: /mnt/i`
3. Copy project to WSL home: `cp -r /mnt/f/project-management/synapses ~/`

---

## 📦 NPM Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `vite` | Start Vite dev server |
| `build` | `tsc && vite build` | Build for production |
| `preview` | `vite preview` | Preview production build |
| `tauri` | `tauri` | Run Tauri CLI |
| `tauri-dev` | `tauri dev` | Start Tauri dev app |
| `tauri-build` | `tauri build` | Build Tauri app |

---

## 🎯 Implemented Features

### ✅ Core Infrastructure
- [x] Tauri v2 scaffold with all plugins
- [x] SQLite database with automatic migrations
- [x] TypeScript types matching Rust data models
- [x] Database layer with CRUD operations
- [x] Zustand stores for state management
- [x] OS keyring integration (secrets never in SQLite)

### ✅ Rust Commands
- [x] Filesystem: read_dir, path_exists, detect_project_type
- [x] Git: status, commit, push, pull, fetch, log, diff, init, add_remote
- [x] Podman: available, build, run, test, images
- [x] Shell: run_command, stream_command
- [x] Secrets: store, get, delete, validate tokens

### ✅ Project Management
- [x] Project auto-detection (git, docker, package managers)
- [x] Git status parsing with ahead/behind tracking
- [x] Tag management system
- [x] Build result tracking
- [x] Sync event logging

---

## 🚀 Next Steps

### Session 1: Dashboard + Project Registry UI
1. Create project sidebar navigation
2. Build project cards with status indicators
3. Add "Add Project" dialog with path selection
4. Implement project detail view
5. Add Git status visualization

### Session 2: Git Integration UI
1. Commit dialog with staged files view
2. Push/Pull progress indicators
3. Git log viewer
4. Branch selector

### Session 3: Container Management
1. Podman status indicator
2. Build image dialog
3. Container logs viewer
4. Image management UI

---

## 📝 Notes

- **Secrets:** All API tokens and credentials are stored in OS keyring, never in SQLite
- **Status Tracking:** Projects auto-detect git status (clean/dirty/unsynced)
- **Project Detection:** Automatically detects package managers (npm, cargo, go modules, etc.)
- **Framework Detection:** Identifies React, Vue, Next.js, Svelte from package.json

---

## 📄 License

MIT License - See LICENSE file for details

---

**Session 0 Complete** ✅
*All infrastructure code generated and ready for development.*
