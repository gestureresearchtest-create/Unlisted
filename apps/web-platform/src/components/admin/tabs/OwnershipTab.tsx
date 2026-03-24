"use client";
import React from "react";
import { Users2 } from "lucide-react";
import { TabProps } from "./TabProps";

export function OwnershipTab({ form }: TabProps) {
    return (
        <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/50">
            <Users2 className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-sm font-bold text-gray-400">Ownership Data</p>
            <p className="text-[10px] text-gray-400 mt-1 italic">This section is currently under development or will be synced from Probe42.</p>
        </div>
    );
}
