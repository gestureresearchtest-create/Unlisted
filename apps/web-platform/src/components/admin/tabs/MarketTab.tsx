"use client";
import React from "react";
import { TabProps } from "./TabProps";

export function MarketTab({ renderField }: TabProps) {
    return (
        <div className="grid grid-cols-2 gap-6">
            {renderField("CMP / LTP (₹)", "ltp", { type: "number" })}
            {renderField("Face Value (₹)", "faceValue", { type: "number" })}
            {renderField("Valuation (₹)", "valuationInr", { type: "number" })}
            {renderField("Paid-up Capital (₹)", "paidUpCapital", { type: "number" })}
            {renderField("Unlisted Peers", "unlistedPeers")}
            {renderField("Listed Industry Avg", "listedIndustryAvg")}
            {renderField("Global Industry Avg", "globalIndustryAvg")}
        </div>
    );
}
