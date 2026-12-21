export function LogoMark() {
  return (
    <svg
      width={37}
      height={37}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="40" height="40" rx="11" fill="var(--brand)" />
      <path
        d="M11 27V14l6 6.5L23 14v13"
        fill="none"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}