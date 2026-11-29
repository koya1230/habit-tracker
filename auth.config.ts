import type { NextAuthConfig } from "next-auth";

const protectedPaths = ["/habits", "/records"];

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isProtected = protectedPaths.some((path) =>
        nextUrl.pathname.startsWith(path)
      );
      const isAuthPage =
        nextUrl.pathname === "/login" || nextUrl.pathname === "/signup";

      if (isProtected) return isLoggedIn;
      if (isAuthPage && isLoggedIn) {
        return Response.redirect(new URL("/habits", nextUrl));
      }
      return true;
    },
    session({ session, token }) {
        if (token.sub) {
            session.user.id = token.sub;
        }
        return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;