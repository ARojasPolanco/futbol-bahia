type PodiumPosition = 1 | 2 | 3;

const MEDALS: Record<
  PodiumPosition,
  {
    label: string;
    light: string;
    base: string;
    dark: string;
  }
> = {
  1: {
    label: "Oro",
    light: "#FFF1A8",
    base: "#F5C542",
    dark: "#9A6B00",
  },
  2: {
    label: "Plata",
    light: "#F4F4F4",
    base: "#C7C7C7",
    dark: "#666666",
  },
  3: {
    label: "Bronce",
    light: "#F6C08A",
    base: "#CD7F32",
    dark: "#7A431C",
  },
};

type PodiumBadgeProps = {
  position: PodiumPosition;
};

export function PodiumBadge({ position }: PodiumBadgeProps) {
  const medal = MEDALS[position];
  const gradientId = `podium-cup-${position}`;

  return (
    <span className="podium-badge">
      <svg
        viewBox="0 0 64 72"
        role="img"
        aria-label={`${position}.º puesto - Copa de ${medal.label}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={medal.light} />
            <stop offset="55%" stopColor={medal.base} />
            <stop offset="100%" stopColor={medal.dark} />
          </linearGradient>
        </defs>

        <path
          d="M16 6h32v12c0 12-7 21-16 21S16 30 16 18V6Z"
          fill={`url(#${gradientId})`}
          stroke={medal.dark}
          strokeWidth="2"
        />
        <path
          d="M16 10H8v6c0 7 4 11 10 11"
          fill="none"
          stroke={medal.dark}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M48 10h8v6c0 7-4 11-10 11"
          fill="none"
          stroke={medal.dark}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M29 38h6v13h-6z" fill={medal.dark} />
        <path d="M21 51h22v7H21z" fill={medal.dark} />
        <circle
          cx="47"
          cy="51"
          r="13"
          fill={medal.light}
          stroke={medal.dark}
          strokeWidth="2"
        />
        <text
          x="47"
          y="56"
          textAnchor="middle"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fontSize="15"
          fontWeight="800"
          fill={medal.dark}
        >
          {position}
        </text>
      </svg>
    </span>
  );
}
