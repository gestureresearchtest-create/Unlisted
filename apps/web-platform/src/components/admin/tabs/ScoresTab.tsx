"use client";
import React from "react";
import { TabProps } from "./TabProps";

export function ScoresTab({ renderField }: TabProps) {
    return (
        <div className="space-y-6">
            <h3 className="text-sm font-bold mb-4">Internal Assessment Scores</h3>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                {renderField("Health Score", "scoreHealth")}
                {renderField("Governance", "scoreGovernance")}
                {renderField("Cap Structure", "scoreCap")}
                {renderField("Compliance", "scoreCompliance")}
                {renderField("Target Insight", "scoreTarget")}
                {renderField("Status Badge", "statusBadge", { placeholder: "e.g. Pre-IPO" })}
            </div>
        </div>
    );
}
