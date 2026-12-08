import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { UsernameForm } from "@/components/username-form";
import { safeNextPath } from "@/lib/redirects";
import { saveUsername } from "./actions";

export const dynamic = "force-dynamic";

type UsernamePageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function UsernamePage({
  searchParams,
}: UsernamePageProps) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(next, "/cuenta");
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (session.user.username) {
    redirect(nextPath);
  }

  return (
    <main className="shell narrow">
      <p className="eyebrow">Paso final</p>
      <h1 className="title">Elegí tu nombre de usuario.</h1>
      <p className="lead">
        Así te van a encontrar otros jugadores y capitanes. Después lo vas a
        ver como <strong>nombre#hashtag</strong>.
      </p>

      <section className="panel">
        <p className="muted">
          Cuenta: <strong>{session.user.email}</strong>
        </p>
        <UsernameForm
          action={saveUsername}
          next={nextPath === "/cuenta" ? undefined : nextPath}
        />
      </section>
    </main>
  );
}
