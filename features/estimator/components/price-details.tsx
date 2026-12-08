/** The text behind a price: the unit price stays in view, the explanation is folded away. */
export function PriceDetails({ basis, note }: { basis?: string | undefined; note?: string | undefined }) {
  return (
    <div className="text-sm text-muted-foreground">
      {basis ? <p className="tabular-nums">{basis}</p> : null}
      {note ? (
        <details>
          <summary className="flex min-h-11 w-fit cursor-pointer items-center underline hover:text-primary">
            How this is priced
          </summary>
          <p className="pb-1 leading-relaxed">{note}</p>
        </details>
      ) : null}
    </div>
  );
}
