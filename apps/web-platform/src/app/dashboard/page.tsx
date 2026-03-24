"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clearAuthCookie } from "../actions/authActions";

export default function Dashboard() {
    const router = useRouter();

    const handleLogout = async () => {
        await clearAuthCookie();
        router.push("/login");
    };

    return (
        <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full text-center space-y-6">
                <h1 className="text-4xl font-bold">Investor Dashboard</h1>
                <p className="text-gray-400">Welcome to your secure dashboard.</p>
                <button
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded transition-colors"
                >
                    Logout
                </button>
            </div>
        </div>
    );
}
