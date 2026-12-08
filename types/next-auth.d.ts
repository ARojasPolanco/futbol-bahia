import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string | null;
      hashtag: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    username?: string | null;
    hashtag?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    username?: string | null;
    hashtag?: string | null;
  }
}
