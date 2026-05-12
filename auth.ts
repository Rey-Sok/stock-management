import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizeStaffAllowedPaths } from "@/lib/staff-module-paths";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw: unknown) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
          select: {
            id: true,
            email: true,
            name: true,
            password: true,
            role: true,
            staffAllowedPaths: true,
          },
        });
        if (!user) return null;

        const ok = await compare(parsed.data.password, user.password);
        if (!ok) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          role: user.role,
          staffAllowedPaths:
            user.role === "STAFF"
              ? normalizeStaffAllowedPaths(user.staffAllowedPaths)
              : undefined,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({
      token,
      user,
    }: {
      token: Record<string, unknown>;
      user?: {
        id: string;
        role: string;
        staffAllowedPaths?: string[];
      };
    }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        if (user.role === "STAFF") {
          token.staffAllowedPaths = user.staffAllowedPaths ?? [];
        } else {
          delete token.staffAllowedPaths;
        }
      }
      if (token.id && token.role === "STAFF") {
        const row = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { staffAllowedPaths: true },
        });
        token.staffAllowedPaths = normalizeStaffAllowedPaths(row?.staffAllowedPaths);
      }
      return token;
    },
    async session({
      session,
      token,
    }: {
      session: {
        user?: {
          id?: string;
          role?: string;
          email?: string | null;
          name?: string | null;
          staffAllowedPaths?: string[];
        };
      };
      token: Record<string, unknown>;
    }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        if (token.role === "STAFF") {
          session.user.staffAllowedPaths = normalizeStaffAllowedPaths(token.staffAllowedPaths);
        } else {
          delete session.user.staffAllowedPaths;
        }
      }
      return session;
    },
  },
});
