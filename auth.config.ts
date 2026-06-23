import type { NextAuthConfig } from "next-auth";

export const auth_config = {
  pages: { signIn: "/auth/login" },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
      if (isOnDashboard) return isLoggedIn; // Redirect unauthenticated users to login page
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
