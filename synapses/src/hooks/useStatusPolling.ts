import { git } from '@/lib/tauri-api';
import { useProjectStore } from '@/stores/projectStore';
import type { ProjectStatus } from '@/types';
import { useEffect, useRef } from 'react';

export function useStatusPolling(intervalMs: number = 30000) {
  const { projects, refreshProjectStatus, loadProjects } = useProjectStore();
  const intervalRef = useRef<number | null>(null);
  const isPollingRef = useRef(false);

  useEffect(() => {
    const pollStatus = async () => {
      if (isPollingRef.current) return;
      isPollingRef.current = true;

      try {
        // Refresh status for all projects concurrently
        const statusPromises = projects.map(async (project) => {
          try {
            const gitStatus = await git.status(project.local_path);
            let newStatus: ProjectStatus = 'unknown';

            if (gitStatus.clean) {
              newStatus = 'clean';
            } else if (gitStatus.uncommitted > 0 || gitStatus.modified.length > 0 || gitStatus.staged.length > 0) {
              newStatus = 'dirty';
            } else if (gitStatus.ahead > 0) {
              newStatus = 'unsynced';
            }

            // Only update if status changed
            if (newStatus !== project.status) {
              await refreshProjectStatus(project.id);
            }
          } catch (error) {
            // Project might not be a git repo or path no longer exists
            console.debug(`Failed to refresh status for ${project.name}:`, error);
          }
        });

        await Promise.allSettled(statusPromises);
      } catch (error) {
        console.error('Status polling error:', error);
      } finally {
        isPollingRef.current = false;
      }
    };

    // Initial poll
    if (projects.length > 0) {
      pollStatus();
    }

    // Set up interval
    intervalRef.current = window.setInterval(() => {
      if (projects.length > 0) {
        pollStatus();
      }
    }, intervalMs);

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [projects.length, intervalMs]);

  // Manual refresh function
  const manualRefresh = async () => {
    if (projects.length > 0) {
      for (const project of projects) {
        await refreshProjectStatus(project.id);
      }
    }
  };

  return { manualRefresh };
}
