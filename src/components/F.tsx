import type { ReactNode } from 'react';

export function F({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={className ? `fig ${className}` : 'fig'}>{children}</span>;
}
