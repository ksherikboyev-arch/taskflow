export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#8B5CF6" />
      <path
        d="M9.5 11.5H22.5M9.5 16.5H17.5M9.5 21.5H14.5"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="21.5" cy="20.5" r="2.5" fill="white" />
    </svg>
  );
}
