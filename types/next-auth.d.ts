declare module "next-auth/jwt" {
  export function getToken(options: {
    req: { headers: Headers };
    secret?: string;
  }): Promise<Record<string, unknown> | null>;

  interface JWT {
    id?: string;
    role?: "ADMIN" | "STAFF" | "MANAGER";
    staffAllowedPaths?: string[];
  }
}

declare module "next-auth/providers/credentials" {
  export default function Credentials(options: unknown): unknown;
}

declare module "next-auth" {
  type UserRole = "ADMIN" | "STAFF" | "MANAGER";

  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      role: UserRole;
      /** Present when `role` is `STAFF`: paths granted by an admin. */
      staffAllowedPaths?: string[];
    };
  }

  interface User {
    id: string;
    email: string;
    name?: string | null;
    role: UserRole;
    staffAllowedPaths?: string[];
  }

  function NextAuth(config: unknown): {
    handlers: { GET: unknown; POST: unknown };
    auth: (...args: unknown[]) => Promise<Session | null>;
    signIn: (...args: unknown[]) => Promise<{ error?: string } | undefined>;
    signOut: (...args: unknown[]) => Promise<unknown>;
  };

  export default NextAuth;
}
