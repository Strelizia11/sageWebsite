// The fountain-pen nib from the UDD-SAGE seal, laid on its side: its slit runs on as a
// gold line to the seal's four-point star. Decorative, so it is hidden from assistive tech.
export function PenRule() {
  return (
    <div className="pen-rule" aria-hidden="true">
      <svg className="pen-nib" viewBox="0 0 64 32" width="64" height="32">
        <defs>
          <linearGradient id="pen-barrel-fade" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="currentColor" stopOpacity="0" />
            <stop offset="1" stopColor="currentColor" />
          </linearGradient>
        </defs>
        <rect x="0" y="10" width="16" height="12" fill="url(#pen-barrel-fade)" />
        <rect x="14.5" y="5.5" width="5.5" height="21" rx="2.75" fill="currentColor" />
        <path
          d="M21 8C24 4.2 27.5 2.5 31.5 2.5C39 2.5 52 11.5 64 16C52 20.5 39 29.5 31.5 29.5C27.5 29.5 24 27.8 21 24Z"
          fill="currentColor"
        />
        <circle className="pen-nib-cut" cx="37" cy="16" r="2.8" />
        <path className="pen-nib-slit" d="M39.8 16H62.6" />
      </svg>
      <span className="pen-line" />
      <svg className="pen-star" viewBox="0 0 24 24" width="24" height="24">
        <path
          d="M12 0C12.4 7 17 11.6 24 12C17 12.4 12.4 17 12 24C11.6 17 7 12.4 0 12C7 11.6 11.6 7 12 0Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
