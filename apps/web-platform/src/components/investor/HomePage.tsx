import { useState } from "react";
import { Search, Sparkles, TrendingUp, Eye, FileCheck, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type Bucket, buckets } from "@/lib/figma/data";

interface HomePageProps {
  onSearch: (query: string, bucket?: Bucket) => void;
}

export function HomePage({ onSearch }: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const suggestions = searchQuery.length > 0
    ? buckets
      .filter(b =>
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .slice(0, 5)
    : [];

  const handleSearch = (query: string, bucket?: Bucket) => {
    if (query.trim() || bucket) {
      onSearch(query, bucket);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      handleSearch(searchQuery);
      setShowSuggestions(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section - Search Focus */}
      <div className="max-w-[1440px] mx-auto px-6 pt-20 pb-12">
        <div className="max-w-3xl mx-auto text-center">
          {/* Headline */}
          <div className="mb-4 inline-flex items-center gap-2 px-4 py-2 bg-[#721B65]/10 rounded-full">
            <Sparkles className="h-4 w-4 text-[#721B65]" />
            <span className="text-sm font-medium text-[#721B65]">
              1500+ Unlisted & Pre-IPO Companies
            </span>
          </div>

          <h1 className="mb-4 text-[42px] leading-tight">
            Discover India's Top
            <br />
            <span className="text-[#721B65]">Unlisted Investment</span> Opportunities
          </h1>

          <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
            Unlisted Companies. Structured Data. Clear Insights.
          </p>

          {/* Search Box with AI */}
          <div className="relative mb-6">
            <div className="relative">
              <Sparkles className="absolute left-6 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[#721B65]" />
              <input
                type="text"
                placeholder="Search unlisted companies, sectors, deals…"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyPress={handleKeyPress}
                className="w-full pl-14 pr-36 py-5 text-base border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-[#721B65] focus:ring-4 focus:ring-[#721B65]/10 transition-all shadow-lg hover:shadow-xl"
              />
              <Button
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-[#721B65] hover:bg-[#5a1550] text-white"
                onClick={() => {
                  handleSearch(searchQuery);
                  setShowSuggestions(false);
                }}
              >
                Screen Now
              </Button>
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && searchQuery.length > 0 && (
              <div className="absolute top-full mt-2 w-full bg-white rounded-2xl border border-gray-200 shadow-xl z-10 overflow-hidden">
                {suggestions.length > 0 ? (
                  <div className="py-2">
                    {suggestions.map((bucket) => (
                      <button
                        key={bucket.id}
                        onClick={() => {
                          handleSearch(bucket.title, bucket);
                          setShowSuggestions(false);
                        }}
                        className="w-full px-6 py-3 text-left hover:bg-gray-50 transition-colors"
                      >
                        <div className="font-medium text-gray-900 mb-0.5">{bucket.title}</div>
                        <div className="text-sm text-gray-600">{bucket.description}</div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-6 py-4 text-center text-gray-600">
                    <p className="mb-2">No exact matches found.</p>
                    <Button
                      size="sm"
                      className="bg-[#721B65] hover:bg-[#5a1550] text-white"
                      onClick={() => {
                        handleSearch(searchQuery);
                        setShowSuggestions(false);
                      }}
                    >
                      Search all companies
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Category Chip */}
          <div className="flex justify-center">
            <button
              onClick={() => handleSearch("Most active stock in past 30 days")}
              className="px-5 py-2.5 bg-white border-2 border-gray-200 rounded-full text-sm font-medium text-gray-700 hover:border-[#721B65] hover:text-[#721B65] hover:bg-[#721B65]/5 transition-all shadow-sm"
            >
              Most active stock in past 30 days
            </button>
          </div>
        </div>
      </div>

      {/* How it works Section */}
      <div className="max-w-[1440px] mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="inline-block relative">
            How it works
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#721B65]"></div>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Card 1 */}
          <div className="bg-white rounded-2xl p-6 border-l-4 border-blue-500 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4">
              <Search className="h-6 w-6 text-white" />
            </div>
            <h3 className="mb-3">Discover & Screen</h3>
            <p className="text-sm text-gray-700 leading-relaxed mb-2">
              Explore unlisted and pre-IPO companies using structured screeners.
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              Filter by financials, sectors, ownership, and IPO readiness.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-2xl p-6 border-l-4 border-green-500 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mb-4">
              <Eye className="h-6 w-6 text-white" />
            </div>
            <h3 className="mb-3">Track & Analyse</h3>
            <p className="text-sm text-gray-700 leading-relaxed mb-2">
              Add companies to your watchlist and get alerts on news, financial updates, and sector developments.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-2xl p-6 border-l-4 border-orange-500 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center mb-4">
              <FileCheck className="h-6 w-6 text-white" />
            </div>
            <h3 className="mb-3">Execute & Monitor</h3>
            <p className="text-sm text-gray-700 leading-relaxed mb-2">
              Access facilitated unlisted trades with process support.
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              Track documentation, holdings, and portfolio updates.
            </p>
          </div>
        </div>
      </div>

      {/* Expandable Knowledge Sections */}
      <div className="max-w-[1440px] mx-auto px-6 pb-20">
        <div className="max-w-3xl mx-auto space-y-4">
          <ExpandableSection
            title="What are unlisted shares?"
            expanded={expandedSection === "what-are"}
            onToggle={() => toggleSection("what-are")}
          >
            <p className="text-gray-700 leading-relaxed mb-4">
              Unlisted shares are equity shares of companies that are not listed on public
              stock exchanges like NSE or BSE. These are typically high-growth startups,
              unicorns, or established private companies preparing for IPO.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Investing in unlisted shares allows you to participate in a company's growth
              journey before it goes public, potentially offering higher returns but with
              different liquidity and risk profiles compared to listed stocks.
            </p>
          </ExpandableSection>

          <ExpandableSection
            title="Who can invest in unlisted shares?"
            expanded={expandedSection === "who-can"}
            onToggle={() => toggleSection("who-can")}
          >
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-[#721B65] rounded-full mt-2 shrink-0" />
                <p className="text-gray-700">
                  <strong>Individual Investors:</strong> Indian residents with valid PAN and
                  bank accounts can invest in unlisted shares.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-[#721B65] rounded-full mt-2 shrink-0" />
                <p className="text-gray-700">
                  <strong>HNIs & Family Offices:</strong> High net-worth individuals looking
                  to diversify portfolios with pre-IPO opportunities.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-[#721B65] rounded-full mt-2 shrink-0" />
                <p className="text-gray-700">
                  <strong>Institutional Investors:</strong> VCs, PEs, and corporate investors
                  seeking strategic investments.
                </p>
              </div>
            </div>
          </ExpandableSection>

          <ExpandableSection
            title="Risks & considerations"
            expanded={expandedSection === "risks"}
            onToggle={() => toggleSection("risks")}
          >
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
              <p className="text-sm text-amber-900">
                <strong>Important:</strong> Unlisted shares carry different risks compared
                to listed securities. Please read carefully.
              </p>
            </div>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-[#721B65] mt-1">•</span>
                <span>
                  <strong>Liquidity Risk:</strong> Limited buyers and sellers compared to
                  public markets
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#721B65] mt-1">•</span>
                <span>
                  <strong>Information Asymmetry:</strong> Less publicly available information
                  than listed companies
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#721B65] mt-1">•</span>
                <span>
                  <strong>Valuation Risk:</strong> Pricing can be subjective and volatile
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#721B65] mt-1">•</span>
                <span>
                  <strong>Lock-in Periods:</strong> Some shares may have transfer restrictions
                </span>
              </li>
            </ul>
          </ExpandableSection>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-6 py-12 text-center">
          <h2 className="mb-3">Ready to explore unlisted opportunities?</h2>
          <p className="text-gray-600 mb-6">Start your search above or browse our curated screeners</p>
          <Button
            size="lg"
            className="bg-[#721B65] hover:bg-[#5a1550] text-white px-8"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Back to Search
          </Button>
        </div>
      </div>
    </div>
  );
}

interface ExpandableSectionProps {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function ExpandableSection({ title, expanded, onToggle, children }: ExpandableSectionProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <h3 className="text-left">{title}</h3>
        <ChevronDown
          className={`h-5 w-5 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""
            }`}
        />
      </button>
      {expanded && (
        <div className="px-6 pb-6 pt-2 border-t border-gray-100">
          {children}
        </div>
      )}
    </div>
  );
}