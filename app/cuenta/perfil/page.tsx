import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ProfileForm } from "@/components/profile-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { saveProfile } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!session.user.username) {
    redirect("/onboarding/username");
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!user) {
    redirect("/");
  }

  return (
    <>
      <SiteHeader />
      <main className="shell narrow">
        <section className="page-head">
          <div>
            <p className="eyebrow">Perfil deportivo</p>
            <h1 className="title">Completá cómo jugás.</h1>
            <p className="lead">
              Esta información ayuda a que te encuentren y a que los capitanes
              sepan dónde encajás.
            </p>
          </div>
        </section>

        <section className="panel">
          <ProfileForm
            action={saveProfile}
            defaults={{
              name: user.name ?? "",
              birthdate: user.birthdate ?? "",
              foot: user.foot ?? "",
              positions: user.positions ?? [],
              playFormat: user.playFormat ?? "",
              level: user.level ?? "",
              zone: user.zone ?? "",
              availability: user.availability ?? "",
              bio: user.bio ?? "",
              photoUrl: user.profilePhotoUrl,
              cloudinaryConfigured: isCloudinaryConfigured(),
            }}
          />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
