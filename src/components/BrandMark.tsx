import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="36" height="36" rx="10" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <g transform="translate(20 20) rotate(45)">
        <rect x="-11" y="-11" width="22" height="22" rx="6" fill="#FACC15" />
        <path d="M-11 -5C-11 -8.31371 -8.31371 -11 -5 -11H11V0H-11V-5Z" fill="#0EA5E9" />
        <path d="M-11 -11H0V11H-5C-8.31371 11 -11 8.31371 -11 5V-11Z" fill="#F43F5E" />
        <rect x="-4.5" y="-4.5" width="9" height="9" rx="2.5" fill="#F97316" />
      </g>
    </svg>
  );
};
