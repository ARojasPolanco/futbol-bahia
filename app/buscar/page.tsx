import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { users } from "@/db/schema";
import { SearchForm } from "@/components/search-form";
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
    <main className="shell narrow">
      <p className="eyebrow">Jugadores</p>
      <h1 className="title">Buscar jugadores.</h1>
      <p className="lead">
        Encontrá a alguien por su nombre de usuario o por su identificador
        completo.
      </p>

      <section className="panel">
        <SearchForm defaultValue={q} />
      </section>

      {username ? (
        <section className="player-list" aria-label="Resultados">
          {results.length === 0 ? (
            <p className="notice">No encontramos jugadores con ese dato.</p>
          ) : (
            results.map((user) => (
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
                  <div className="avatar avatar-fallback" aria-hidden="true">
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
            ))
          )}
        </section>
      ) : null}
    </main>
  );
}
