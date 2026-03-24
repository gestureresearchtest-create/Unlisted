import { useState } from "react";
import { Newspaper, FileText, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Publications() {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filters = [
    { id: "all", label: "All" },
    { id: "ipo", label: "IPO" },
    { id: "unlisted", label: "Unlisted" },
    { id: "funding", label: "Fund Raising" },
    { id: "sector", label: "Sector" },
  ];

  const marketNews = [
    {
      id: "1",
      headline: "Tech Unicorn Files DRHP for ₹5,000 Cr IPO",
      summary:
        "Major technology company has filed its draft papers with SEBI, marking one of the largest IPO filings in the unlisted space this year. The company plans to raise capital for expansion and debt repayment.",
      category: "IPO",
      date: "2024-01-29",
      link: "#",
    },
    {
      id: "2",
      headline: "Unlisted Pharma Stocks See 40% Surge in Trading Volume",
      summary:
        "Healthcare and pharmaceutical unlisted companies witnessed significant uptick in trading activity following positive regulatory developments and strong quarterly results from listed peers.",
      category: "Unlisted",
      date: "2024-01-28",
      link: "#",
    },
    {
      id: "3",
      headline: "Series D Funding: FinTech Startup Raises $200M",
      summary:
        "Leading digital payments company closes largest funding round in the sector this quarter, with participation from global investors. The funds will be used for geographic expansion and product development.",
      category: "Fund Raising",
      date: "2024-01-27",
      link: "#",
    },
    {
      id: "4",
      headline: "Renewable Energy Sector Attracts Record Investments",
      summary:
        "Clean energy companies in the unlisted space are seeing unprecedented investor interest, driven by favorable policy changes and increasing focus on ESG compliance across industries.",
      category: "Sector",
      date: "2024-01-26",
      link: "#",
    },
  ];

  const newFilings = [
    {
      id: "1",
      company: "CloudTech Innovations Pvt Ltd",
      filing: "DRHP Filing",
      summary:
        "Company has filed draft red herring prospectus for initial public offering. The proposed IPO consists of fresh issue of equity shares aggregating up to ₹800 crores and offer for sale of up to 2 crore equity shares.",
      date: "2024-01-29",
      link: "#",
    },
    {
      id: "2",
      company: "GreenEnergy Solutions Ltd",
      filing: "Annual Return (MGT-7)",
      summary:
        "Annual return filed with MCA showing updated shareholding pattern. Promoter holding remains stable at 65.4%. No significant changes in board composition or capital structure.",
      date: "2024-01-28",
      link: "#",
    },
    {
      id: "3",
      company: "RetailX Commerce Pvt Ltd",
      filing: "Charge Registration",
      summary:
        "Creation of charge registered with Registrar of Companies. New term loan facility of ₹150 crores sanctioned by consortium of banks for working capital and expansion requirements.",
      date: "2024-01-27",
      link: "#",
    },
    {
      id: "4",
      company: "HealthCare Diagnostics Ltd",
      filing: "RHP Filing",
      summary:
        "Red herring prospectus filed following DRHP approval. Issue opens for subscription next month with price band expected to be announced shortly. Book running lead managers appointed.",
      date: "2024-01-26",
      link: "#",
    },
  ];

  const filteredNews =
    activeFilter === "all"
      ? marketNews
      : marketNews.filter(
        (news) => news.category.toLowerCase() === activeFilter.toLowerCase()
      );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="mb-1">Publications & Research</h1>
          <p className="text-gray-600">
            Latest news and filings — AI summarised by our analysts
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeFilter === filter.id
                  ? "bg-[#721B65] text-white"
                  : "bg-white text-gray-700 border border-gray-200 hover:border-[#721B65] hover:text-[#721B65]"
                }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Market News */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Newspaper className="h-5 w-5 text-[#721B65]" />
              <h2>Latest News – AI Summarised</h2>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Sources: VCCircle, YourStory, Moneycontrol IPO, Chittorgarh, SEBI
            </p>

            <div className="space-y-4">
              {filteredNews.map((news) => (
                <NewsCard key={news.id} news={news} />
              ))}
            </div>

            {filteredNews.length === 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
                <p className="text-gray-600">No news articles for this filter</p>
                <button
                  onClick={() => setActiveFilter("all")}
                  className="text-[#721B65] text-sm mt-2 hover:underline"
                >
                  View all news
                </button>
              </div>
            )}
          </div>

          {/* Right: New Filings */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-5 w-5 text-[#721B65]" />
              <h2>New Filings by Unlisted Companies</h2>
            </div>

            <div className="space-y-4">
              {newFilings.map((filing) => (
                <FilingCard key={filing.id} filing={filing} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface NewsCardProps {
  news: {
    headline: string;
    summary: string;
    category: string;
    date: string;
    link: string;
  };
}

function NewsCard({ news }: NewsCardProps) {
  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "ipo":
        return "bg-purple-100 text-purple-700";
      case "unlisted":
        return "bg-blue-100 text-blue-700";
      case "fund raising":
        return "bg-green-100 text-green-700";
      case "sector":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 hover:border-[#721B65] transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <Badge className={`${getCategoryColor(news.category)} border-0 text-xs`}>
          {news.category}
        </Badge>
        <span className="text-xs text-gray-500">
          {new Date(news.date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })}
        </span>
      </div>

      <h3 className="mb-2 group-hover:text-[#721B65] transition-colors">
        {news.headline}
      </h3>

      <p className="text-sm text-gray-600 leading-relaxed mb-3">{news.summary}</p>

      <button className="text-sm text-[#721B65] font-medium flex items-center gap-1 hover:gap-2 transition-all">
        Read more
        <ExternalLink className="h-3 w-3" />
      </button>
    </div>
  );
}

interface FilingCardProps {
  filing: {
    company: string;
    filing: string;
    summary: string;
    date: string;
    link: string;
  };
}

function FilingCard({ filing }: FilingCardProps) {
  const getFilingColor = (filingType: string) => {
    if (filingType.includes("DRHP")) return "bg-blue-100 text-blue-700";
    if (filingType.includes("RHP")) return "bg-purple-100 text-purple-700";
    if (filingType.includes("Charge")) return "bg-orange-100 text-orange-700";
    return "bg-gray-100 text-gray-700";
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 hover:border-[#721B65] transition-colors group">
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-gray-900 group-hover:text-[#721B65] transition-colors pr-2">
          {filing.company}
        </h3>
        <span className="text-xs text-gray-500 shrink-0">
          {new Date(filing.date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })}
        </span>
      </div>

      <Badge className={`${getFilingColor(filing.filing)} border-0 text-xs mb-3`}>
        {filing.filing}
      </Badge>

      <p className="text-sm text-gray-600 leading-relaxed mb-3">{filing.summary}</p>

      <button className="text-sm text-[#721B65] font-medium flex items-center gap-1 hover:gap-2 transition-all">
        View filing
        <ExternalLink className="h-3 w-3" />
      </button>
    </div>
  );
}