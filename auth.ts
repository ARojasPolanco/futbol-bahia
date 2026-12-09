import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { trackEvent } from "@/lib/analytics";

const devLoginEnabled =
  process.env.NODE_ENV !== "production" &&
  process.env.AUTH_DEV_LOGIN === "true";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID ?? "google-not-configured",
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "google-not-configured",
    }),
    ...(devLoginEnabled
      ? [
          Credentials({
            name: "Dev",
            credentials: {
              email: { label: "Email", type: "email" },
              name: { label: "Nombre", type: "text" },
            },
            async authorize(credentials) {
              const email = String(credentials?.email ?? "")
                .trim()
                .toLowerCase();
              const name = String(credentials?.name ?? "").trim();

              if (!email) {
                return null;
              }

              return {
                id: email,
                email,
                name: name || "Jugador de prueba",
              };
            },
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      const email = user.email?.trim().toLowerCase();

      if (!email) {
        return false;
      }

      const provider = account?.provider ?? "google";
      const providerAccountId =
        account?.providerAccountId ?? user.id ?? email;
      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (!existingUser) {
        const [created] = await db
          .insert(users)
          .values({
            provider,
            providerAccountId,
            email,
            name: user.name ?? null,
            image: user.image ?? null,
            termsAcceptedAt: provider === "credentials" ? new Date() : null,
          })
          .returning({ id: users.id });

        await trackEvent({
          name: "user.signup",
          userId: created.id,
          metadata: { provider },
        });

        return true;
      }

      await db
        .update(users)
        .set({
          provider,
          providerAccountId,
          name: user.name ?? existingUser.name,
          image: user.image ?? existingUser.image,
          termsAcceptedAt:
            existingUser.termsAcceptedAt ??
            (provider === "credentials" ? new Date() : null),
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingUser.id));

      return true;
    },
    async jwt({ token, user }) {
      const email = (user?.email ?? token.email)?.trim().toLowerCase();

      if (!email) {
        return token;
      }

      const [dbUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (!dbUser) {
        return token;
      }

      token.userId = dbUser.id;
      token.username = dbUser.username;
      token.hashtag = dbUser.hashtag;
      token.name = dbUser.name;
      token.picture = dbUser.image;

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId ? String(token.userId) : "";
        session.user.username = token.username
          ? String(token.username)
          : null;
        session.user.hashtag = token.hashtag ? String(token.hashtag) : null;
      }

      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }

      if (new URL(url).origin === baseUrl) {
        return url;
      }

      return baseUrl;
    },
  },
});
