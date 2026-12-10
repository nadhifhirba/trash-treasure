import { Info } from 'lucide-react';
import type { ReactNode } from 'react';

export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="disclose">
      <Info size={22} aria-hidden="true" />
      <p>
        <strong>{title}</strong> {children}
      </p>
    </aside>
  );
}
