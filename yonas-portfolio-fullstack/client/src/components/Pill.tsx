import type { ReactNode } from 'react';
import Magnetic from './Magnetic';

interface Props {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  fill?: boolean;
  disabled?: boolean;
  className?: string;
  magnetic?: boolean;
  ariaLabel?: string;
}

export default function Pill({ children, href, onClick, type = 'button', fill, disabled, className = '', magnetic = true, ariaLabel }: Props) {
  const cls = `pill ${fill ? 'pill-fill' : ''} ${disabled ? 'opacity-60 pointer-events-none' : ''} ${className}`;
  const el = href ? (
    <a href={href} className={cls} aria-label={ariaLabel}>{children}</a>
  ) : (
    <button type={type} onClick={onClick} disabled={disabled} className={cls} aria-label={ariaLabel}>{children}</button>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
