import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SearchForm } from "@/components/search-form";
import { db } from "@/db";
import { users } from "@/db/schema";
import { normalizeHashtag, normalizeUsername } from "@/lib/username";

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const [usernamePart, hashtagPart] = q.split("#");
  const username = normalizeUsername(usernamePart ?? "");
  const hashtag = normalizeHashtag(hashtagPart ?? "");

  const results = username
    ? await db
        .select()
        .from(users)
        .where(
          and(
            eq(users.username, username),
            ...(hashtag ? [eq(users.hashtag, hashtag)] : []),
          ),
        )
        .limit(10)
    : [];

  return (
    <>
      <SiteHeader />
      <main className="shell narrow">
        <section className="page-head">
          <div>
            <p className="eyebrow">Jugadores</p>
            <h1 className="title">Buscar jugadores.</h1>
            <p className="lead">
              Encontrá a alguien por su nombre de usuario o por su
              identificador completo.
            </p>
          </div>
        </section>

        <section className="panel">
          <SearchForm defaultValue={q} />
        </section>

        {username ? (
          <section className="player-list" aria-label="Resultados">
            {results.length === 0 ? (
              <div className="panel empty-state compact">
                <p className="muted">
                  No encontramos jugadores con ese dato.
                </p>
              </div>
            ) : (
              <div className="player-grid">
                {results.map((user) => (
                  <Link
                    key={user.id}
                    href={`/jugadores/${user.username}`}
                    className="player-card"
                  >
                    {user.profilePhotoUrl ?? user.image ? (
                      <img
                        className="avatar"
                        src={user.profilePhotoUrl ?? user.image ?? ""}
                        alt=""
                        width={48}
                        height={48}
                      />
                    ) : (
                      <div
                        className="avatar avatar-fallback"
                        aria-hidden="true"
                      >
                        {user.name?.slice(0, 1).toUpperCase() ?? "J"}
                      </div>
                    )}
                    <div>
                      <strong>{user.name ?? "Jugador"}</strong>
                      <span>
                        @{user.username}#{user.hashtag ?? "FUTB"}
                      </span>
                      <span>{user.zone ?? "Zona sin completar"}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="panel empty-state compact">
            <p className="muted">
              Escribí un usuario para ver resultados. También podés buscar por
              el identificador completo, por ejemplo{" "}
              <strong>juan_perez#FUTB</strong>.
            </p>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
