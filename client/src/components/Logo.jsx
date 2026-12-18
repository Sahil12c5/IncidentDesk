export default function Logo({ size = 28 }) {
  return (
    <span className="logo-lockup">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#2563EB" />
        <path
          d="M7 19h5.5l2.7-7.5 4.6 13 3-6.5H29"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="18" r="2.2" fill="#93C5FD" />
      </svg>
      <span>IncidentDesk</span>
    </span>
  );
}
