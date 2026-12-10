import Link from "next/link";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";

type SiteHeaderProps = {
  variant?: "public" | "admin";
};

export async function SiteHeader({ variant = "public" }: SiteHeaderProps) {
  const session = await auth();
  const admin = isAdmin(session?.user?.email);
  const publicLinks = [
    { href: "/tabla", label: "Tabla" },
    { href: "/goleadores", label: "Goleadores" },
    { href: "/podios", label: "Podios" },
    { href: "/partidos", label: "Partidos" },
    { href: "/canchas", label: "Canchas" },
    { href: "/buscar", label: "Buscar" },
  ];
  const accountLinks = session?.user
    ? [
        { href: "/equipo", label: "Mi equipo" },
        { href: "/reportes", label: "Reportes" },
        { href: "/sanciones", label: "Sanciones" },
        { href: "/notificaciones", label: "Notificaciones" },
        ...(admin ? [{ href: "/admin", label: "Panel" }] : []),
      ]
    : [];
  const adminLinks = [
    { href: "/admin", label: "Panel" },
    { href: "/admin/usuarios", label: "Usuarios" },
    { href: "/admin/equipos", label: "Equipos" },
    { href: "/admin/reportes", label: "Reportes" },
    { href: "/admin/sanciones", label: "Sanciones" },
    { href: "/admin/disputas", label: "Disputas" },
    { href: "/admin/resultados", label: "Resultados" },
    { href: "/admin/canchas", label: "Canchas" },
    { href: "/admin/temporada", label: "Temporada" },
    { href: "/admin/analitica", label: "Analítica" },
    { href: "/admin/auditoria", label: "Auditoría" },
    { href: "/tabla", label: "Ver sitio" },
  ];
  const links = variant === "admin" ? adminLinks : publicLinks;
  const secondaryLinks = variant === "admin" ? [] : accountLinks;

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="site-brand" href="/">
          Fútbol Bahía<span>.</span>
        </Link>

        <nav className="site-nav" aria-label="Principal">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="site-account">
          {session?.user ? (
            <Link href="/cuenta">
              {session.user.name ?? "Mi cuenta"}
            </Link>
          ) : (
            <Link href="/#acceso">Ingresar</Link>
          )}
        </div>

        <details className="mobile-menu">
          <summary>Menú</summary>
          <nav aria-label="Menú mobile">
            {[...links, ...secondaryLinks].map((link) => (
              <Link key={`mobile-${link.href}`} href={link.href}>
                {link.label}
              </Link>
            ))}
            {session?.user ? (
              <Link href="/cuenta">Mi cuenta</Link>
            ) : (
              <Link href="/#acceso">Ingresar</Link>
            )}
          </nav>
        </details>
      </div>
    </header>
  );
}
