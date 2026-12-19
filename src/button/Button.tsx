import className from 'classnames';
import React from 'react';

type IButtonProps = {
  xl?: boolean;
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'booking';
  className?: string;
};

const Button = ({
  xl,
  children,
  href,
  onClick,
  variant = 'primary',
  className: extraClass,
}: IButtonProps) => {
  const btnClass = className(
    {
      btn: true,
      'btn-xl': xl && variant === 'primary',
      'btn-base': !xl && variant === 'primary',
      'btn-primary': variant === 'primary',
      'btn-booking': variant === 'booking',
    },
    extraClass,
  );

  const content = (
    <>
      <span>{children}</span>
      {variant === 'booking' && (
        <svg
          className="ml-2 inline-block size-3.5"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 12L12 4" />
          <path d="M5.5 4H12V10.5" />
        </svg>
      )}
      <style jsx>
        {`
          .btn {
            @apply inline-flex items-center justify-center text-center transition-all duration-200;
          }

          .btn-base {
            @apply rounded-md text-lg font-semibold py-2 px-4;
          }

          .btn-xl {
            @apply rounded-md font-extrabold text-xl py-4 px-6;
          }

          .btn-primary {
            @apply text-white bg-primary-500;
          }

          .btn-primary:hover {
            @apply bg-primary-600;
          }

          .btn-booking {
            @apply bg-[#E11D48] text-white text-xs font-bold uppercase tracking-[0.18em] py-3 px-5;
          }

          .btn-booking:hover {
            @apply bg-[#BE123C];
          }
        `}
      </style>
    </>
  );

  if (href) {
    return (
      <a href={href} onClick={onClick} className={btnClass}>
        {content}
      </a>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={btnClass}>
        {content}
      </button>
    );
  }

  return <div className={btnClass}>{content}</div>;
};

export { Button };
