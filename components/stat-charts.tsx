export type ChartTone = "accent" | "win" | "draw" | "loss";

export type ChartDatum = {
  label: string;
  value: number;
  hint?: string;
  tone?: ChartTone;
};

export type ChartSegment = {
  label: string;
  value: number;
  tone: ChartTone;
};

type ChartCardProps = {
  title: string;
  caption?: string;
};

function ChartHead({ title, caption }: ChartCardProps) {
  return (
    <div className="chart-card-head">
      <h3>{title}</h3>
      {caption ? <p className="muted">{caption}</p> : null}
    </div>
  );
}

export function BarChart({
  title,
  caption,
  data,
  emptyLabel = "Sin datos todavía.",
}: ChartCardProps & {
  data: ChartDatum[];
  emptyLabel?: string;
}) {
  const max = Math.max(1, ...data.map((datum) => datum.value));
  const summary = data
    .map((datum) => `${datum.label}: ${datum.value}`)
    .join(", ");

  return (
    <article className="chart-card">
      <ChartHead title={title} caption={caption} />
      {data.length === 0 ? (
        <p className="muted">{emptyLabel}</p>
      ) : (
        <div
          className="chart-bars"
          role="img"
          aria-label={`${title}. ${summary}`}
        >
          {data.map((datum, index) => (
            <div className="chart-bar" key={`${datum.label}-${index}`}>
              <div className="chart-bar-track">
                <div
                  className={`chart-bar-fill tone-${datum.tone ?? "accent"}`}
                  style={{
                    height: `${Math.max(4, (datum.value / max) * 100)}%`,
                  }}
                >
                  <span className="chart-bar-value">{datum.value}</span>
                </div>
              </div>
              <span
                className="chart-bar-label"
                title={datum.hint ?? datum.label}
              >
                {datum.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

export function SplitBar({
  title,
  caption,
  segments,
  emptyLabel = "Sin datos todavía.",
}: ChartCardProps & {
  segments: ChartSegment[];
  emptyLabel?: string;
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const summary = segments
    .map((segment) => `${segment.label}: ${segment.value}`)
    .join(", ");

  return (
    <article className="chart-card">
      <ChartHead title={title} caption={caption} />
      {total === 0 ? (
        <p className="muted">{emptyLabel}</p>
      ) : (
        <>
          <div
            className="split-bar"
            role="img"
            aria-label={`${title}. ${summary}`}
          >
            {segments
              .filter((segment) => segment.value > 0)
              .map((segment) => (
                <span
                  key={segment.label}
                  className={`tone-${segment.tone}`}
                  style={{ width: `${(segment.value / total) * 100}%` }}
                />
              ))}
          </div>
          <ul className="split-legend">
            {segments.map((segment) => (
              <li key={segment.label}>
                <i className={`tone-${segment.tone}`} aria-hidden="true" />
                {segment.label} <strong>{segment.value}</strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}

export function LineChart({
  title,
  caption,
  values,
  labels,
  emptyLabel = "Sin datos todavía.",
}: ChartCardProps & {
  values: number[];
  labels: string[];
  emptyLabel?: string;
}) {
  const max = Math.max(1, ...values);
  const width = 240;
  const height = 80;
  const padding = 8;
  const step =
    values.length > 1 ? (width - padding * 2) / (values.length - 1) : 0;
  const points = values.map((value, index) => ({
    x: padding + index * step,
    y: height - padding - (value / max) * (height - padding * 2),
  }));
  const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");
  const summary = values.map((value, index) => {
    const label = labels[index] ?? `Partido ${index + 1}`;
    return `${label}: ${value}`;
  });

  return (
    <article className="chart-card">
      <ChartHead title={title} caption={caption} />
      {values.length === 0 ? (
        <p className="muted">{emptyLabel}</p>
      ) : (
        <>
          <svg
            className="chart-line"
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={`${title}. ${summary.join(", ")}`}
          >
            <polyline
              points={polyline}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {points.map((point, index) => (
              <circle
                key={`${point.x}-${point.y}`}
                cx={point.x}
                cy={point.y}
                r="3"
                fill="currentColor"
              >
                <title>{summary[index]}</title>
              </circle>
            ))}
          </svg>
          <div className="chart-line-labels">
            <span>{labels[0] ?? ""}</span>
            <span>{labels[labels.length - 1] ?? ""}</span>
          </div>
        </>
      )}
    </article>
  );
}

export function ComparisonChart({
  title,
  caption,
  rows,
  emptyLabel = "Sin datos todavía.",
}: ChartCardProps & {
  rows: ChartDatum[];
  emptyLabel?: string;
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));

  return (
    <article className="chart-card">
      <ChartHead title={title} caption={caption} />
      {rows.length === 0 ? (
        <p className="muted">{emptyLabel}</p>
      ) : (
        <div className="comparison-list">
          {rows.map((row) => (
            <div className="comparison-row" key={row.label}>
              <div className="comparison-head">
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </div>
              <div className="comparison-track">
                <span
                  className={`tone-${row.tone ?? "accent"}`}
                  style={{
                    width: `${Math.max(3, (row.value / max) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
