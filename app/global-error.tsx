"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body>
        <main className="shell narrow">
          <p className="eyebrow">Error</p>
          <h1 className="title">Algo salió mal.</h1>
          <p className="lead">
            La aplicación tuvo un problema inesperado. Reintentá en unos
            segundos.
          </p>
          {error.digest ? (
            <p className="muted">Código de error: {error.digest}</p>
          ) : null}
          <button className="button primary" type="button" onClick={reset}>
            Reintentar
          </button>
        </main>
      </body>
    </html>
  );
}
