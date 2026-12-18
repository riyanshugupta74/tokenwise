interface LogoProps {
  size?: 'sm' | 'md';
}

export function Logo({ size = 'md' }: LogoProps) {
  const box = size === 'sm' ? 'h-6 w-6 rounded-md' : 'h-8 w-8 rounded-[9px]';
  const icon = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div
      className={`flex ${box} items-center justify-center bg-gradient-to-br from-[#1F2937] to-[#0B0F19] text-white shadow-sm ring-1 ring-black/15`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={icon}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tw-emerald" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        {/* Outer hexagonal prism */}
        <path
          d="M12 3L19.5 7.25V16.75L12 21L4.5 16.75V7.25L12 3Z"
          stroke="url(#tw-emerald)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        {/* Inner routing / token node */}
        <path
          d="M12 8V12M12 12L16 14.5M12 12L8 14.5"
          stroke="white"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="8" r="1.5" fill="#34D399" />
        <circle cx="16" cy="14.5" r="1.25" fill="white" />
        <circle cx="8" cy="14.5" r="1.25" fill="white" />
      </svg>
    </div>
  );
}
