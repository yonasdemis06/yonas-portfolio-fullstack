import { useEffect, useState } from 'react';
import { fallbackProjects } from '../data/projects';
import { fetchProjects } from '../lib/api';
import type { Project } from '../types';

/** Starts with bundled data so the page never flashes empty, then swaps in the API's list. */
export function useProjects(): Project[] {
  const [projects, setProjects] = useState<Project[]>(fallbackProjects);
  useEffect(() => {
    const ctrl = new AbortController();
    fetchProjects(ctrl.signal)
      .then((list) => list.length > 0 && setProjects(list))
      .catch(() => {/* offline API: keep fallback */});
    return () => ctrl.abort();
  }, []);
  return projects;
}
