import { useState } from "react";
import { Star, TrendingUp, Lock } from "lucide-react";
import { companies, type Company } from "@/lib/figma/data";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { type UserTier } from "@/lib/figma/userContext";

interface WatchlistProps {
  onCompanyClick: (company: Company) => void;
  onTrade: (company: Company) => void;
  userTier: UserTier;
}

export function Watchlist({ onCompanyClick, onTrade, userTier }: WatchlistProps) {
  const [tradeableOnly, setTradeableOnly] = useState(false);

  const isPremium = userTier === "premium";
  const FREE_LIMIT = 5;

  // Mock watchlist - in reality this would be user-specific
  const watchlistCompanies = companies.slice(0, isPremium ? 10 : 6);

  const filteredCompanies = tradeableOnly
    ? watchlistCompanies.filter((c) => c.availableForTrade)
    : watchlistCompanies;

  const displayedCompanies = isPremium ? filteredCompanies : filteredCompanies.slice(0, FREE_LIMIT);
  const hasExceededLimit = !isPremium && filteredCompanies.length > FREE_LIMIT;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="mb-1">My Watchlist</h1>
            <p className="text-gray-600">
              Companies you're tracking - {displayedCompanies.length}
              {!isPremium && ` of ${FREE_LIMIT} max`} companies
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="tradeable"
              checked={tradeableOnly}
              onCheckedChange={(checked: boolean) => setTradeableOnly(checked)}
            />
            <label
              htmlFor="tradeable"
              className="text-sm font-medium cursor-pointer select-none"
            >
              Tradeable only
            </label>
          </div>
        </div>

        {/* Free Plan Banner */}
        {!isPremium && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-medium text-blue-900">Free plan: Max {FREE_LIMIT} companies</p>
                <p className="text-sm text-blue-700">Upgrade to Premium for unlimited watchlist</p>
              </div>
            </div>
            <Button className="bg-[#721B65] hover:bg-[#5a1550] text-white">
              Upgrade to Premium
            </Button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Company
                    </span>
                  </th>
                  <th className="px-6 py-3 text-left">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Sector
                    </span>
                  </th>
                  <th className="px-6 py-3 text-right">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      CMP
                    </span>
                  </th>
                  <th className="px-6 py-3 text-right">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      PAT
                    </span>
                  </th>
                  <th className="px-6 py-3 text-right">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Growth %
                    </span>
                  </th>
                  <th className="px-6 py-3 text-right">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Trade
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {displayedCompanies.map((company) => (
                  <tr
                    key={company.id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => onCompanyClick(company)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-[#721B65] fill-[#721B65]" />
                        <span className="font-medium text-gray-900">{company.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                        {company.sector}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      ₹{company.cmp.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      ₹{company.pat.toFixed(1)} Cr
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${company.growth > 40 ? "text-green-600" : "text-gray-900"
                          }`}
                      >
                        {company.growth > 40 && <TrendingUp className="h-3 w-3" />}
                        {company.growth.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        size="sm"
                        className="bg-[#721B65] hover:bg-[#5a1550] text-white"
                        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                          e.stopPropagation();
                          onTrade(company);
                        }}
                        disabled={!company.availableForTrade}
                      >
                        {company.availableForTrade ? "Trade" : "Not Available"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Exceeded limit message */}
        {hasExceededLimit && (
          <div className="mt-4 text-center p-4 bg-gray-50 rounded-xl">
            <p className="text-gray-600">
              You have {filteredCompanies.length - FREE_LIMIT} more companies.{" "}
              <button className="text-[#721B65] font-medium hover:underline">
                Upgrade to Premium
              </button>{" "}
              to view all.
            </p>
          </div>
        )}

        {displayedCompanies.length === 0 && (
          <div className="text-center py-12">
            <Star className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">
              {tradeableOnly
                ? "No tradeable companies in your watchlist"
                : "Your watchlist is empty"}
            </p>
            {tradeableOnly && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setTradeableOnly(false)}
              >
                Show all companies
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
