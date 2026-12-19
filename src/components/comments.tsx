"use client";

import Giscus from "@giscus/react";
import { useSyncExternalStore } from "react";
import { currentTheme, subscribe } from "./theme-toggle";

const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;

export function Comments({ term }: { term: string }) {
  // null on the server: the theme is only known in the browser.
  const theme = useSyncExternalStore(subscribe, currentTheme, () => null);
  if (!repoId || !categoryId || !theme) return null;

  return (
    <section aria-label="Comments">
      <Giscus
        repo="bbiasbas/BeeSquaredPortfolio"
        repoId={repoId}
        categoryId={categoryId}
        mapping="specific"
        term={term}
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme={theme}
        lang="en"
        loading="lazy"
      />
    </section>
  );
}
