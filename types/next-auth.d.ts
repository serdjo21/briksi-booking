import type { Role } from "@/generated/prisma/client";
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      firstName: string;
      lastName: string;
      phone: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    firstName: string;
    lastName: string;
    phone: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    firstName: string;
    lastName: string;
    phone: string | null;
  }
}