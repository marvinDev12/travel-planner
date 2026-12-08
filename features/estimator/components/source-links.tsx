import { webSources } from "../source-url";

/** Where an amount came from. Web research must be shown with clickable citations. */
export function SourceLinks({ urls }: { urls?: string[] | undefined }) {
  const links = webSources(urls);
  if (links.length === 0) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
      <span>Sources:</span>
      {links.map((url, i) => (
        <a
          key={url}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center break-all underline hover:text-primary"
        >
          {i + 1}. {new URL(url).hostname.replace(/^www\./, "")}
        </a>
      ))}
    </p>
  );
}
