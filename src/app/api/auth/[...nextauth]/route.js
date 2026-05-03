import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcrypt";
import dbConnect from "@/lib/db";
import User from "@/models/User";

const providers = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      await dbConnect();
      if (!credentials?.email || !credentials?.password) throw new Error("Invalid credentials");
      const user = await User.findOne({ email: credentials.email });
      if (!user || !user.password) throw new Error("Invalid credentials");
      const isCorrect = await bcrypt.compare(credentials.password, user.password);
      if (!isCorrect) throw new Error("Invalid credentials");
      if (!user.isActive) throw new Error("Account deactivated");
      if (user.approvalStatus === "restricted") throw new Error("Account restricted");
      return user;
    },
  }),
];

if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
  providers.push(GithubProvider({ clientId: process.env.GITHUB_ID, clientSecret: process.env.GITHUB_SECRET }));
}
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET }));
}

export const authOptions = {
  providers,
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account.provider === "google" || account.provider === "github") {
        await dbConnect();
        let existingUser = await User.findOne({ email: user.email });
        if (!existingUser) {
          existingUser = await User.create({
            name: user.name || profile.name,
            email: user.email,
            password: "", 
            role: "Customer"
          });
        }
        if (!existingUser.isActive || existingUser.approvalStatus === "restricted") {
          return false;
        }
        user._id = existingUser._id.toString();
        user.role = existingUser.role;
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user._id || user.id;
        token.role = user.role;
      }
      if (trigger === "update" && session?.role) token.role = session.role;
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role || "Customer";
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET || "fallback_secret",
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
