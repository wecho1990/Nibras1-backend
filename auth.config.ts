// Edge-compatible auth config — NO Prisma/Node.js imports
// Used by middleware.ts which runs in Edge Runtime
import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  providers: [],
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      // Persist role and id into the JWT on sign-in
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      // Expose role and id on the session object (used by middleware + server components)
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const role = (auth?.user as any)?.role;
      const isAdmin = isLoggedIn && role === "ADMIN";
      const isLoginPage = nextUrl.pathname === "/admin/login";

      if (isLoginPage) {
        // Only redirect to dashboard if the user is actually an admin
        if (isAdmin) {
          return Response.redirect(new URL("/admin", nextUrl));
        }
        return true;
      }

      // All other /admin/* routes require an authenticated admin
      return isAdmin;
    },
  },
  session: { strategy: "jwt" },
};
