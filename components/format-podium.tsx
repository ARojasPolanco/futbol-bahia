import Link from "next/link";
import { PodiumBadge } from "@/components/podium-badge";

type PodiumAward = {
  position: 1 | 2 | 3;
  teamName: string;
  teamSlug: string;
  played: number;
  points: number;
};

type FormatPodiumProps = {
  format: string;
  awards: PodiumAward[];
};

export function FormatPodium({ format, awards }: FormatPodiumProps) {
  return (
    <div className="format-podium">
      <p className="eyebrow">División {format}</p>
      <ul className="podium-list">
        {awards.map((award) => (
          <li key={`${format}-${award.position}`} className="podium-row">
            <PodiumBadge position={award.position} />
            <div>
              <Link href={`/equipos/${award.teamSlug}`}>
                {award.teamName}
              </Link>
              <span>
                {award.points} pts · {award.played} PJ
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
