import { z } from "zod";

/** A link we are willing to render: web pages only. */
export const sourceUrl = z.url({ protocol: /^https?$/ });
