"use client";

import { useSyncExternalStore } from "react";
import type { RingProject } from "@/lib/content/ring";
import { ProjectRing } from "./project-ring";

const subscribe = () => () => {};

/** Renders the ring only on the client, so the server and first paint show just the reserved box. */
export function ProjectRingMount({ projects }: { projects: RingProject[] }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? <ProjectRing projects={projects} /> : null;
}
