import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <strong>Fútbol Bahía</strong>
        <span>Liga amateur · Bahía Blanca · Beta</span>
      </div>
      <nav aria-label="Legal y ayuda">
        <Link href="/como-funciona">Cómo funciona</Link>
        <Link href="/faq">Preguntas frecuentes</Link>
        <Link href="/legal/terminos">Términos</Link>
        <Link href="/legal/privacidad">Privacidad</Link>
      </nav>
    </footer>
  );
}
