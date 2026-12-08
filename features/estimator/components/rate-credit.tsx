// The free exchange rate API requires this credit wherever its rates are shown.
export function RateCredit() {
  return (
    <p className="text-sm text-muted-foreground">
      <a
        href="https://www.exchangerate-api.com"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center underline hover:text-primary"
      >
        Rates by Exchange Rate API
      </a>
    </p>
  );
}
