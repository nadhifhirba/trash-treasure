type WasteType = "plastik" | "kertas" | "logam" | "kaca" | "elektronik";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: "false" as const,
};

function PlastikIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
      <path d="M10 2h4v3l1.6 2.4A3 3 0 0 1 16 9v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9a3 3 0 0 1 .4-1.6L10 5z" />
      <path d="M8 12h8" />
    </svg>
  );
}

function KertasIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
      <path d="M9 12h6" />
      <path d="M9 16h6" />
    </svg>
  );
}

function LogamIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
      <path d="M7 8h10v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" />
      <path d="M7 8c0-1.7 2.2-3 5-3s5 1.3 5 3" />
      <path d="M7 12h10" />
    </svg>
  );
}

function KacaIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
      <path d="M8 3h8l-1 14a3 3 0 0 1-6 0z" />
      <path d="M8 8h8" />
    </svg>
  );
}

function ElektronikIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
      <path d="M9 3v4M15 3v4" />
      <path d="M7 7h10v5a5 5 0 0 1-10 0z" />
      <path d="M12 17v4" />
      <path d="M9 21h6" />
    </svg>
  );
}

const icons = {
  plastik: PlastikIcon,
  kertas: KertasIcon,
  logam: LogamIcon,
  kaca: KacaIcon,
  elektronik: ElektronikIcon,
};

export function WasteIcon({
  type,
  size = 20,
  className,
}: {
  type: WasteType;
  size?: number;
  className?: string;
}) {
  const Icon = icons[type];
  return (
    <span className={className} style={{ display: "inline-flex" }}>
      <Icon size={size} />
    </span>
  );
}
