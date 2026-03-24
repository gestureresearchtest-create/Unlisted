"use client";
import React from "react";
import { TabProps } from "./TabProps";

export function NewsTab({ renderField }: TabProps) {
    return (
        <div className="space-y-6">
            <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                            Platform Content & FAQ
                        </h4>
                        <p className="text-[9px] text-gray-400 mt-0.5">Application Data</p>
                    </div>
                </div>
                <div className="p-4 bg-white grid grid-cols-1 gap-6">
                    {renderField("Latest News Articles", "news", { textarea: true, rows: 4 })}
                    {renderField("Frequently Asked Questions", "faqs", { textarea: true, rows: 4 })}
                    {renderField("Deep-dive Articles", "articles", { textarea: true, rows: 4 })}
                </div>
            </div>
        </div>
    );
}
