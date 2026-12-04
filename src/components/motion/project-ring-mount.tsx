"use client";

import { useSyncExternalStore } from "react";
import { ProjectRing } from "./project-ring";

const subscribe = () => () => {};

/** Renders the ring only on the client, so the server and first paint show just the reserved box. */
export function ProjectRingMount({ projects }: { projects: Parameters<typeof ProjectRing>[0]["projects"] }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? <ProjectRing projects={projects} /> : null;
}
