import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type UserTier } from "@/lib/figma/userContext";

interface LiveDealsProps {
  userTier: UserTier;
}

export function LiveDeals({ userTier }: LiveDealsProps) {
  const isPremium = userTier === "premium";

  const deals = [
    {
      id: "DL24-0428",
      participant: "User 14",
      company: "PharmaTech Solutions",
      qty: 500,
      price: 1250,
      side: "Buy",
      timestamp: "2024-02-05 14:23",
    },
    {
      id: "DL24-0427",
      participant: "User 32",
      company: "FinTech Dynamics",
      qty: 1200,
      price: 2150,
      side: "Sell",
      timestamp: "2024-02-05 13:45",
    },
    {
      id: "DL24-0426",
      participant: "User 87",
      company: "CloudNet Solutions",
      qty: 800,
      price: 3200,
      side: "Buy",
      timestamp: "2024-02-05 12:10",
    },
    {
      id: "DL24-0425",
      participant: "User 56",
      company: "GreenEnergy Innovations",
      qty: 350,
      price: 980,
      side: "Buy",
      timestamp: "2024-02-05 11:30",
    },
    {
      id: "DL24-0424",
      participant: "User 91",
      company: "LogiChain Systems",
      qty: 600,
      price: 1650,
      side: "Sell",
      timestamp: "2024-02-05 10:15",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="mb-1">Live Deals</h1>
          <p className="text-gray-600">
            Live indicative deal activity – real-time market pulse
          </p>
        </div>

        {/* Disclaimer Banner */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
          <div className="text-sm text-blue-900">
            <strong>Disclaimer:</strong> Deal activity shown is indicative and for informational
            purposes only. Actual trade execution, pricing, and settlement are subject to
            availability, negotiation, and bilateral agreements. Not a public exchange or
            regulated market. Premium members gain access to full deal flow data.
          </div>
        </div>

        {/* Deals Table */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden relative">
          {/* Blur overlay for free users */}
          {!isPremium && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
              <div className="text-center bg-white rounded-2xl border border-gray-200 p-8 shadow-xl max-w-md">
                <div className="w-16 h-16 bg-[#721B65]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="h-8 w-8 text-[#721B65]" />
                </div>
                <h2 className="mb-2">Premium Feature</h2>
                <p className="text-gray-600 mb-6">
                  Unlock access to live deal flow data, including participant details, quantities,
                  and indicative prices.
                </p>
                <button className="w-full py-3 bg-[#721B65] hover:bg-[#5a1550] text-white rounded-xl font-medium transition-colors">
                  Upgrade to Premium
                </button>
              </div>
            </div>
          )}

          <div className={`overflow-x-auto ${!isPremium ? "blur-sm" : ""}`}>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Deal ID
                    </span>
                  </th>
                  <th className="px-6 py-3 text-left">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Participant
                    </span>
                  </th>
                  <th className="px-6 py-3 text-left">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Company
                    </span>
                  </th>
                  <th className="px-6 py-3 text-right">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Qty
                    </span>
                  </th>
                  <th className="px-6 py-3 text-right">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Price (Indicative)
                    </span>
                  </th>
                  <th className="px-6 py-3 text-center">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Side
                    </span>
                  </th>
                  <th className="px-6 py-3 text-right">
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Date/Time
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {deals.map((deal) => (
                  <tr key={deal.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm text-gray-900">{deal.id}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-700">{deal.participant}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-900">{deal.company}</span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      {deal.qty.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      ₹{deal.price.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge
                        className={`${deal.side === "Buy"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                          } border-0`}
                      >
                        {deal.side}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-gray-600">
                      {deal.timestamp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Disclaimer */}
        <div className="mt-6 p-4 bg-gray-100 border border-gray-200 rounded-2xl">
          <p className="text-sm text-gray-700 text-center">
            All deal activity is indicative. Please verify with your advisor before executing
            any trades. Data refreshes every 5 minutes.
          </p>
        </div>
      </div>
    </div>
  );
}
