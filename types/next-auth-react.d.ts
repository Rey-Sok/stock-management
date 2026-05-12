declare module "next-auth/react" {
  import type * as React from "react";
  import type { Session } from "next-auth";

  export function SessionProvider(props: {
    children: React.ReactNode;
    session?: Session | null;
  }): React.JSX.Element;

  export function useSession(): {
    data: Session | null;
    status: "loading" | "authenticated" | "unauthenticated";
    update: (data?: unknown) => Promise<Session | null>;
  };

  export function signIn(
    provider?: string,
    options?: Record<string, unknown>
  ): Promise<{ error?: string; ok?: boolean; url?: string | null } | undefined>;

  export function signOut(options?: { callbackUrl?: string }): Promise<unknown>;
}
