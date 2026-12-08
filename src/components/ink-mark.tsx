// Where the homepage's ink line reaches a section: a gold segment, then the seal's four-point
// star. PenJourney draws the segment and lights the star as the visitor scrolls to them.
export function InkMark({ size = 24 }: { size?: number }) {
  return (
    <>
      <span className="ink-segment" data-ink="segment" aria-hidden="true" />
      <InkStar size={size} />
    </>
  );
}

export function InkStar({ size = 24 }: { size?: number }) {
  return (
    <svg
      className="ink-star"
      data-ink="star"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <path
        d="M12 0C12.4 7 17 11.6 24 12C17 12.4 12.4 17 12 24C11.6 17 7 12.4 0 12C7 11.6 11.6 7 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}
