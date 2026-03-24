"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function setAuthCookieAndRedirect(token: string, redirectTo: string = "/dashboard") {
    // Store JWT in HTTPOnly cookie
    (await cookies()).set({
        name: "auth_token",
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 30 * 24 * 60 * 60, // 30 days (persistent login)
        sameSite: "lax",
    });

    // Mock: Create User record in DB with role='free_user'
    console.log("Mock DB: User record created with role='free_user'");
    redirect(redirectTo);
}

export async function clearAuthCookie() {
    (await cookies()).delete("auth_token");
}
