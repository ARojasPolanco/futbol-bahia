"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="shell narrow">
      <p className="eyebrow">Error</p>
      <h1 className="title">Algo salió mal.</h1>
      <p className="lead">
        No pudimos completar la acción. Podés reintentar o volver al inicio.
      </p>
      {error.digest ? (
        <p className="muted">Código de error: {error.digest}</p>
      ) : null}
      <div className="actions">
        <button className="button primary" type="button" onClick={reset}>
          Reintentar
        </button>
        <Link className="button secondary" href="/">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
