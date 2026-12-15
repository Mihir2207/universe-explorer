import type { Project } from '../types';
import { infinity } from './infinity';
import { phase4 } from './phase4';
import { phase5 } from './phase5';
import { phase6 } from './phase6';
import { phase7 } from './phase7';
import { legacy } from './legacy';

export const projects: Project[] = [...infinity, ...phase4, ...phase5, ...phase6, ...phase7, ...legacy];
export const projectById = new Map(projects.map((p) => [p.id, p]));

const byRelease = [...projects].sort((a, b) => a.release.localeCompare(b.release));
const byChrono = [...projects].sort((a, b) => a.chrono - b.chrono || a.release.localeCompare(b.release));
export const ordered = { release: byRelease, chrono: byChrono } as const;

/** Later projects that list this one as a source, with their stated reason. */
export function influences(id: string): { project: Project; why: string }[] {
  return byRelease.filter((p) => id in p.prev).map((project) => ({ project, why: project.prev[id] }));
}
