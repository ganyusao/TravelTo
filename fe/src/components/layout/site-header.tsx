import { auth } from "@/auth";
import { SiteHeaderClient } from "./site-header-client";

export async function SiteHeader() {
  const session = await auth();

  return (
    <SiteHeaderClient
      user={
        session?.user
          ? {
              name: session.user.name,
              email: session.user.email,
              image: session.user.image,
              role: session.user.role,
            }
          : undefined
      }
      token={session?.backendAccessToken}
    />
  );
}
