"use server";

import { signIn, signOut } from "@/auth";
import { registerWithEmailPassword } from "@/lib/api/auth";
import { ApiHttpError } from "@/lib/api/client";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

export async function signInWithGoogleAction() {
  await signIn("google", { redirectTo: "/post-login" });
}

export async function signInWithCredentialsAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/login?error=missing");
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/post-login",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=invalid");
    }
    throw error;
  }
}

export async function registerWithCredentialsAction(formData: FormData) {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!fullName || !email || !password) {
    redirect("/register?error=missing");
  }
  if (password.length < 6) {
    redirect("/register?error=short");
  }
  if (password !== confirmPassword) {
    redirect("/register?error=mismatch");
  }

  let registerError: string | null = null;
  try {
    await registerWithEmailPassword({ fullName, email, password, phone });
  } catch (error) {
    registerError = error instanceof ApiHttpError ? error.message : "Đăng ký thất bại, vui lòng thử lại.";
  }

  if (registerError) {
    redirect(`/register?error=${encodeURIComponent(registerError)}`);
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/post-login",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?registered=1");
    }
    throw error;
  }
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
