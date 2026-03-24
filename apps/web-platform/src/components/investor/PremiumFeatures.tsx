import { MessageSquare, FileText, Award, Bell, TrendingUp, Star, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type UserTier } from "@/lib/figma/userContext";

interface PremiumFeaturesProps {
  userTier: UserTier;
}

export function PremiumFeatures({ userTier }: PremiumFeaturesProps) {
  const isPremium = userTier === "premium";
  const isLoggedIn = userTier !== "anonymous";

  const features = [
    { id: "chatbot", icon: MessageSquare, label: "AI Chatbot" },
    { id: "report", icon: FileText, label: "Report (Downloadable)" },
    { id: "scorecard", icon: Award, label: "Scorecard" },
    { id: "alerts", icon: Bell, label: "Alerts" },
    { id: "deals", icon: TrendingUp, label: "Live Deals Flow" },
    { id: "watchlist", icon: Star, label: "Watchlist" },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3>Premium Features</h3>
        {isPremium && (
          <Badge className="bg-gradient-to-r from-[#721B65] to-[#a12e91] text-white border-0">
            Premium
          </Badge>
        )}
      </div>

      <div className="space-y-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.id}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${isPremium
                  ? "bg-white border-gray-200 hover:border-[#721B65]"
                  : "bg-gray-50 border-gray-100 opacity-60"
                }`}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${isPremium ? "bg-[#721B65]/10" : "bg-gray-200"
                  }`}
              >
                <Icon className={`h-5 w-5 ${isPremium ? "text-[#721B65]" : "text-gray-400"}`} />
              </div>
              <span className={`flex-1 font-medium ${isPremium ? "text-gray-900" : "text-gray-500"}`}>
                {feature.label}
              </span>
              {!isPremium && <Lock className="h-4 w-4 text-gray-400" />}
            </div>
          );
        })}
      </div>

      {!isPremium && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600 mb-3">
            {isLoggedIn ? "Upgrade to unlock all features" : "Login to unlock premium features"}
          </p>
          <button className="w-full py-2.5 bg-[#721B65] hover:bg-[#5a1550] text-white rounded-xl font-medium transition-colors">
            {isLoggedIn ? "Upgrade to Premium" : "Login"}
          </button>
        </div>
      )}
    </div>
  );
}
