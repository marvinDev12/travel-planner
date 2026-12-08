import { z } from "zod";

/** A link we are willing to render: web pages only. */
export const sourceUrl = z.url({ protocol: /^https?$/ });

export const webSources = (urls: string[] | undefined): string[] =>
  (urls ?? []).filter((url) => sourceUrl.safeParse(url).success);
