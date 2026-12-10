const baseUrl = process.argv[2] ?? "http://localhost:3000";
const durationSeconds = Number(process.argv[3] ?? 15);
const concurrency = Number(process.argv[4] ?? 20);
const endpoints = [
  "/",
  "/tabla?formato=F5",
  "/goleadores?formato=F5",
  "/podios",
  "/partidos",
  "/canchas",
  "/api/health",
];

const started = Date.now();
const deadline = started + durationSeconds * 1000;
const latencies = [];
const statuses = new Map();
let errors = 0;

async function worker(workerId) {
  let index = workerId;

  while (Date.now() < deadline) {
    const endpoint = endpoints[index % endpoints.length];
    index += 1;
    const requestStarted = performance.now();

    try {
      const response = await fetch(`${baseUrl}${endpoint}`);
      const elapsed = performance.now() - requestStarted;

      latencies.push(elapsed);
      statuses.set(response.status, (statuses.get(response.status) ?? 0) + 1);

      if (!response.ok) {
        errors += 1;
      }

      await response.arrayBuffer();
    } catch {
      errors += 1;
    }
  }
}

await Promise.all(
  Array.from({ length: concurrency }, (_, index) => worker(index)),
);

const total = latencies.length;
const sorted = [...latencies].sort((a, b) => a - b);
const percentile = (value) =>
  sorted.length === 0
    ? 0
    : sorted[Math.min(sorted.length - 1, Math.floor((value / 100) * sorted.length))];
const elapsedSeconds = (Date.now() - started) / 1000;
const average = total === 0 ? 0 : latencies.reduce((sum, value) => sum + value, 0) / total;

console.log(
  JSON.stringify(
    {
      baseUrl,
      durationSeconds,
      concurrency,
      total,
      errors,
      rps: Math.round((total / elapsedSeconds) * 10) / 10,
      averageMs: Math.round(average * 10) / 10,
      p50Ms: Math.round(percentile(50) * 10) / 10,
      p95Ms: Math.round(percentile(95) * 10) / 10,
      p99Ms: Math.round(percentile(99) * 10) / 10,
      statuses: Object.fromEntries(statuses),
    },
    null,
    2,
  ),
);
