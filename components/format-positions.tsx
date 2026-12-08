type FormatPosition = {
  format: string;
  position: number;
  totalTeams: number;
  played: number;
  points: number;
  goalDifference: number;
};

type FormatPositionsProps = {
  positions: FormatPosition[];
};

export function FormatPositions({ positions }: FormatPositionsProps) {
  if (positions.length === 0) {
    return (
      <p className="muted">
        Todavía no hay posiciones oficiales en la temporada activa.
      </p>
    );
  }

  return (
    <ul className="format-position-list">
      {positions.map((row) => (
        <li key={row.format} className="format-position-row">
          <span className="role-pill">{row.format}</span>
          <strong>
            {row.position}.º de {row.totalTeams}
          </strong>
          <span>
            {row.points} pts · {row.played} PJ · DG {row.goalDifference}
          </span>
        </li>
      ))}
    </ul>
  );
}
