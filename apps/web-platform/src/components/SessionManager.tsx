"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { clearAuthCookie } from "@/app/actions/authActions";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export function SessionManager() {
    const [showModal, setShowModal] = useState(false);
    const router = useRouter();
    const timerRef = useRef<NodeJS.Timeout>(null);

    const resetTimer = useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        // Only set timer if not already showing modal
        if (!showModal) {
            timerRef.current = setTimeout(() => {
                setShowModal(true);
            }, TIMEOUT_MS);
        }
    }, [showModal]);

    useEffect(() => {
        const events = ["mousemove", "keydown", "scroll", "click"];

        events.forEach((event) => {
            window.addEventListener(event, resetTimer);
        });

        // Initialize timer
        resetTimer();

        return () => {
            events.forEach((event) => {
                window.removeEventListener(event, resetTimer);
            });
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [resetTimer]);

    const handleLogout = async () => {
        await clearAuthCookie();
        setShowModal(false);
        router.push("/login"); // Redirect to login
    };

    return (
        <Dialog open={showModal} onOpenChange={(open) => {
            if (!open) handleLogout();
        }}>
            <DialogContent className="sm:max-w-md bg-gray-900 border border-gray-800 text-white">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Session Expired</DialogTitle>
                    <DialogDescription className="text-gray-400 mt-2">
                        Your session has expired due to 30 minutes of inactivity. For your security, you have been automatically logged out. Please log in again to continue.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-4">
                    <Button onClick={handleLogout} className="bg-[#a12d91] hover:bg-[#721B65] text-white">
                        Back to Login
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
