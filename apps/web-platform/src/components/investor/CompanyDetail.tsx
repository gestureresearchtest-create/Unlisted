import { useState } from "react";
import { Building2, MessageSquare, Send, Bell, Star, ExternalLink, AlertCircle, Lock, Award } from "lucide-react";
import { type Company } from "@/lib/figma/data";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { type UserTier } from "@/lib/figma/userContext";
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend 
} from 'recharts';

interface CompanyDetailProps {
  company: Company;
  onExpressInterest: (company: Company) => void;
  userTier: UserTier;
}

export function CompanyDetail({ company, onExpressInterest, userTier }: CompanyDetailProps) {
  const router = typeof window !== 'undefined' ? require('next/navigation').useRouter() : null;

  const handleLoginRedirect = () => {
    if (router) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  };

  const DataWall = ({
    type = 'premium',
    title,
    description,
    icon: Icon = Lock
  }: {
    type?: 'premium' | 'login';
    title?: string;
    description?: string;
    icon?: any;
  }) => (
    <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center rounded-xl p-6 text-center border border-white/50">
      <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 max-w-sm w-full border border-gray-100 flex flex-col items-center relative overflow-hidden">
        <div className={`w-14 h-14 rounded-[16px] flex items-center justify-center mb-5 ${type === 'login' ? 'bg-gray-100/80 text-gray-500 border border-gray-100' : 'bg-purple-50/50 text-[#721B65] border border-purple-100'}`}>
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="text-[17px] font-bold text-gray-900 mb-2">
          {title || (type === 'login' ? 'Login Required' : 'Premium Feature')}
        </h3>
        <p className="text-[13px] text-gray-500 mb-8 leading-relaxed max-w-[280px]">
          {description || (type === 'login'
            ? 'Sign in or create a free account to view detailed insights and metrics.'
            : 'Upgrade to Premium to access full historical data, cap tables, and legal docs.')}
        </p>

        {type === 'login' ? (
          <Button
            onClick={handleLoginRedirect}
            className="w-full bg-[#111827] hover:bg-black text-white px-8 rounded-xl h-11 text-sm font-semibold transition-colors shadow-md"
          >
            Login to View
          </Button>
        ) : (
          <Button
            className="w-full bg-[#721B65] hover:bg-[#5a1550] text-white px-8 rounded-xl h-11 text-sm font-semibold shadow-md transition-colors"
          >
            Upgrade to Premium
          </Button>
        )}
      </div>
    </div>
  );
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      content: `I can help you understand ${company.name}. What would you like to know?`,
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [financialView, setFinancialView] = useState<"standalone" | "consolidated">("standalone");
  const [chartType, setChartType] = useState<"price" | "mcap-ebitda" | "ocf-pat">("ocf-pat");

  const isPremium = userTier === "premium";
  const isLoggedIn = userTier !== "anonymous";

  const suggestedQuestions = [
    "What are the key financials?",
    "Who are the major competitors?",
    "What's the growth trajectory?",
    "Tell me about the management team",
  ];

  const handleSendMessage = () => {
    if (!isPremium) return; // Gate chat functionality
    if (!inputMessage.trim()) return;

    setChatMessages([
      ...chatMessages,
      { role: "user", content: inputMessage },
      {
        role: "assistant",
        content: `Based on ${company.name}'s performance, they have shown consistent growth. Would you like more specific details?`,
      },
    ]);
    setInputMessage("");
  };

  const getIPOStatusColor = (status?: string) => {
    switch (status) {
      case "DRHP Filed":
        return "bg-blue-100 text-blue-700";
      case "DRHP Approved":
        return "bg-green-100 text-green-700";
      case "RHP Filed":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Safe formatting for valuation
  const fmtValuation = (v?: number) => v ? `₹${(v / 1e7).toFixed(1)} Cr` : '—';

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-0">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-4 md:py-6">
        {/* Header Overview */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-6 mb-6">
          <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 md:w-16 md:h-16 bg-[#721B65] rounded-xl flex items-center justify-center shrink-0">
                <Building2 className="h-6 w-6 md:h-8 md:w-8 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl md:text-2xl font-bold mb-1.5 truncate text-gray-900">{company.name}</h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] md:text-xs text-gray-500 font-medium">
                  <span className="shrink-0">CIN: {company.cin}</span>
                  <span className="hidden sm:inline text-gray-300">•</span>
                  <span className="shrink-0 font-bold text-gray-900">LTP: ₹{company.ltp || '—'}</span>
                  <span className="hidden sm:inline text-gray-300">•</span>
                  <span className="shrink-0">{company.sector}</span>
                  {company.subSector && (
                    <>
                      <span className="hidden sm:inline text-gray-300">•</span>
                      <span className="shrink-0">{company.subSector}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Button variant="outline" size="sm" className="flex-1 md:flex-none border-gray-200 text-gray-700 font-semibold h-9 rounded-lg">
                <Star className="h-4 w-4 mr-2" />
                Watchlist
              </Button>
              <Button variant="outline" size="sm" className="flex-1 md:flex-none border-gray-200 text-gray-700 font-semibold h-9 rounded-lg">
                <Bell className="h-4 w-4 mr-2" />
                Alert
              </Button>
              <Button
                size="sm"
                className="flex-1 md:flex-none bg-[#721B65] hover:bg-[#5a1550] text-white font-semibold h-9 rounded-lg px-6"
                onClick={() => onExpressInterest(company)}
              >
                Interest
              </Button>
            </div>
          </div>

          <Badge className="bg-gray-100/80 text-gray-600 border-0 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
            {company.stage || "PUBLISHED"}
          </Badge>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <div className="overflow-x-auto no-scrollbar border-b border-gray-200">
                  <TabsList className="flex w-max lg:w-full justify-start bg-white rounded-none h-auto p-0">
                    <TabsTrigger
                      value="overview"
                      className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-6 md:px-8 py-4 text-[13px] font-semibold text-gray-500 whitespace-nowrap transition-colors"
                    >
                      Overview
                    </TabsTrigger>
                    <TabsTrigger
                      value="financials"
                      className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-6 md:px-8 py-4 text-[13px] font-semibold text-gray-500 whitespace-nowrap transition-colors"
                    >
                      Financials
                    </TabsTrigger>
                    <TabsTrigger
                      value="news"
                      className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-6 md:px-8 py-4 text-[13px] font-semibold text-gray-500 whitespace-nowrap transition-colors"
                    >
                      News
                    </TabsTrigger>
                    <TabsTrigger
                      value="peers"
                      className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-6 md:px-8 py-4 text-[13px] font-semibold text-gray-500 whitespace-nowrap transition-colors"
                    >
                      Peers
                    </TabsTrigger>
                    <TabsTrigger
                      value="captable"
                      className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-6 md:px-8 py-4 text-[13px] font-semibold text-gray-500 whitespace-nowrap transition-colors"
                    >
                      Cap Table
                    </TabsTrigger>
                    <TabsTrigger
                      value="docs"
                      className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-6 md:px-8 py-4 text-[13px] font-semibold text-gray-500 whitespace-nowrap transition-colors"
                    >
                      Docs
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* Overview Tab */}
                <TabsContent value="overview" className="p-8 space-y-10">
                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-[13px] border border-gray-100 rounded-xl p-5 shadow-sm">
                    <div>
                      <div className="text-[11px] font-medium text-gray-500 mb-1">Location</div>
                      <div className="font-bold text-gray-900 truncate">{company.city || "—"}, {company.state || "—"}</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-gray-500 mb-1">Founded Year</div>
                      <div className="font-semibold text-gray-700">{company.foundedYear || "—"}</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-gray-500 mb-1">Paid Up Capital</div>
                      <div className="font-semibold text-gray-700">{company.paidUpCapital ? `₹${company.paidUpCapital} Cr` : "—"}</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-gray-500 mb-1">Website</div>
                      <div className="font-semibold text-gray-700 truncate">
                        {company.website ? <a href={company.website.startsWith('http') ? company.website : `https://${company.website}`} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline">{company.website.replace(/^https?:\/\//, '')}</a> : "—"}
                      </div>
                    </div>
                  </div>

                  {/* Business Description */}
                  <Section title="Business Description">
                    <p className="text-[13px] text-gray-700 leading-relaxed mb-4 whitespace-pre-line">
                      {company.description || "Description not available for this company."}
                    </p>
                    {company.sector && (
                      <p className="text-[11px] text-gray-500 italic mt-2">
                        Sector: {company.sector} | Sub-Sector: {company.subSector}
                      </p>
                    )}
                  </Section>

                  {/* Scorecard Section - Premium Feature */}
                  <Section title="Analyst Scorecard">
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-[13px] text-gray-600">
                        Summarised by our team from filings + news
                      </p>
                      {!isPremium && (
                        <Badge className="bg-gradient-to-r from-[#721B65] to-[#a12e91] text-white border-0">
                          Premium
                        </Badge>
                      )}
                    </div>

                    {!isLoggedIn || !isPremium ? (
                      <div className="relative">
                        <DataWall
                          type={!isLoggedIn ? 'login' : 'premium'}
                          title={!isLoggedIn ? 'Analyst Scorecard Locked' : 'Premium Analyst Ratings'}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-40 blur-sm pointer-events-none">
                          <ScoreCard
                            title="Financials"
                            score={82}
                            color="blue"
                            bullets={["Revenue growth 28%+ CAGR", "Healthy PAT margins"]}
                          />
                          <ScoreCard
                            title="Business Quality"
                            score={75}
                            color="green"
                            bullets={["Top-5 market position", "Diversified client base"]}
                          />
                          <ScoreCard
                            title="Management Quality"
                            score={78}
                            color="purple"
                            bullets={["Experienced leadership team", "Low promoter churn"]}
                          />
                          <ScoreCard
                            title="Corporate Governance"
                            score={85}
                            color="orange"
                            bullets={["Clean audit reports", "Timely MCA filings"]}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ScoreCard
                          title="Financials Health"
                          score={company.scores?.health || "N/A"}
                          color="blue"
                          bullets={["Evaluated based on historical performance"]}
                        />
                        <ScoreCard
                          title="Corporate Governance"
                          score={company.scores?.governance || "N/A"}
                          color="green"
                          bullets={["Clean audit reports & compliance"]}
                        />
                        <ScoreCard
                          title="Capital Structure"
                          score={company.scores?.cap || "N/A"}
                          color="purple"
                          bullets={["Promoter holding and equity structure"]}
                        />
                        <ScoreCard
                          title="Compliance"
                          score={company.scores?.compliance || "N/A"}
                          color="orange"
                          bullets={["Timeliness of MCA & statutory filings"]}
                        />
                      </div>
                    )}
                  </Section>

                  {/* Business Highlights & Segments */}
                  {company.highlights && (
                    <Section title="Key Highlights & Business Segments">
                      <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-line">
                        {company.highlights}
                      </div>
                    </Section>
                  )}


                  {/* Market Share & Positioning */}
                  {company.marketPeers && (
                    <Section title="Market Positioning">
                      <div className="flex flex-wrap gap-2 mb-4">
                        {company.marketPeers.unlisted && <Badge className="bg-gray-600 hover:bg-gray-700 text-white border-0 text-[11px] rounded transition-colors px-2 py-0.5">Unlisted Peers Available</Badge>}
                        {company.marketPeers.listedAvg && <Badge className="bg-gray-600 hover:bg-gray-700 text-white border-0 text-[11px] rounded transition-colors px-2 py-0.5">Listed Benchmarks Mapped</Badge>}
                      </div>
                      <p className="text-[13px] text-gray-700 leading-relaxed whitespace-pre-line">
                        {company.marketPeers.unlisted || "Positioning metrics based on proprietary peer assessment models."}
                      </p>
                    </Section>
                  )}

                  {/* Directors & Management */}
                  <Section title="Directors & Board Overview">
                    <div className="space-y-4">
                      {company.managementTeam && (
                        <div className="border border-gray-100 rounded-xl p-5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] text-gray-700 text-[13px] whitespace-pre-line mb-4">
                          {company.managementTeam}
                          {company.boardStructure && (
                            <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
                              <strong className="text-gray-900 block mb-1">Board Structure:</strong>
                              {company.boardStructure}
                            </div>
                          )}
                        </div>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {company.directors && company.directors.length > 0 ? (
                          company.directors.map((director: any, idx: number) => (
                            <div key={idx} className="border border-gray-100 rounded-xl p-5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)]">
                              <div className="font-bold text-gray-900 text-[14px] mb-0.5">{director.name}</div>
                              <div className="text-[12px] text-gray-500">{director.designation}</div>
                              {director.din && (
                                <div className="text-[11px] text-gray-400 mt-2">DIN: {director.din}</div>
                              )}
                            </div>
                          ))
                        ) : (
                          !company.managementTeam && (
                            <div className="border border-gray-100 rounded-xl p-5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] text-[13px] text-gray-700">
                              No director information available.
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </Section>



                  {/* Future Plans / Target / Strategy replaced with Admin's target score input representation */}
                  {company.scores?.target && (
                    <Section title="Future Plans & Target Outline">
                      <div className="border border-gray-100 rounded-xl p-5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] text-[13px] text-gray-700 whitespace-pre-line">
                        {company.scores.target}
                      </div>
                    </Section>
                  )}

                  {/* Additional Sections */}
                  <Section title="Auditor Overview">
                    <div className="border border-gray-100 rounded-xl p-5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] overflow-hidden">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-[13px]">
                        <div>
                          <div className="text-[11px] font-medium text-gray-500 mb-1">Auditor</div>
                          <div className="font-bold text-gray-900 truncate">{company.auditorName || "Not Available"}</div>
                        </div>
                        <div>
                          <div className="text-[11px] font-medium text-gray-500 mb-1">IPO Timeline</div>
                          <div className="font-medium text-gray-700">{company.ipoDetails?.timeline || "N/A"}</div>
                        </div>
                        <div>
                          <div className="text-[11px] font-medium text-gray-500 mb-1">BRLM</div>
                          <div className="font-medium text-gray-700">{company.ipoDetails?.brlm || "N/A"}</div>
                        </div>
                        <div>
                          <div className="text-[11px] font-medium text-gray-500 mb-1">GMP</div>
                          <div className="font-medium text-gray-700">{company.ipoDetails?.gmp || "N/A"}</div>
                        </div>
                      </div>
                    </div>
                  </Section>

                  <Section title="Employee Data">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="border border-gray-100 rounded-xl p-6 text-center shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-center items-center">
                        <div className="text-lg md:text-xl font-bold text-[#721B65] mb-1 flex items-center gap-1">
                          <span className="text-base font-medium">+</span> {company.employees}
                        </div>
                        <div className="text-[11px] md:text-[12px] text-gray-500">Total Employees</div>
                      </div>
                      <div className="border border-gray-100 rounded-xl p-6 text-center shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-center items-center">
                        <div className="text-lg md:text-xl font-bold text-green-600 mb-1 flex items-center gap-1">
                          ↑ 12%
                        </div>
                        <div className="text-[11px] md:text-[12px] text-gray-500">YoY Growth</div>
                      </div>
                      <div className="border border-gray-100 rounded-xl p-6 text-center shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] flex flex-col justify-center items-center">
                        <div className="text-[12px] md:text-[13px] font-bold text-gray-900 mb-1.5">
                          Engineering, Sales, Ops
                        </div>
                        <div className="text-[9px] md:text-[10px] text-gray-500 uppercase font-bold tracking-wider">Key Functions</div>
                      </div>
                    </div>
                  </Section>

                  <Section title="Social & Workplace Signals">
                    <div className="flex flex-wrap gap-2 md:gap-3">
                      <Button variant="outline" size="sm" className="gap-2 text-xs h-8 px-3">
                        <ExternalLink className="h-3 w-3" />
                        Google
                      </Button>
                      <Button variant="outline" size="sm" className="gap-2 text-xs h-8 px-3">
                        <ExternalLink className="h-3 w-3" />
                        Glassdoor
                      </Button>
                      <Button variant="outline" size="sm" className="gap-2 text-xs h-8 px-3">
                        <ExternalLink className="h-3 w-3" />
                        LinkedIn
                      </Button>
                      <Button variant="outline" size="sm" className="gap-2 text-xs h-8 px-3">
                        <ExternalLink className="h-3 w-3" />
                        Instagram
                      </Button>
                    </div>
                  </Section>
                </TabsContent>

                {/* Financials Tab */}
                <TabsContent value="financials" className="p-6 space-y-6">
                  {/* Chart Toggle */}
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <Button
                        variant={chartType === "price" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setChartType("price")}
                        className={chartType === "price" ? "bg-[#721B65]" : ""}
                      >
                        Price
                      </Button>
                      <Button
                        variant={chartType === "mcap-ebitda" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setChartType("mcap-ebitda")}
                        className={chartType === "mcap-ebitda" ? "bg-[#721B65]" : ""}
                      >
                        MCAP/EBITDA
                      </Button>
                      <Button
                        variant={chartType === "ocf-pat" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setChartType("ocf-pat")}
                        className={chartType === "ocf-pat" ? "bg-[#721B65]" : ""}
                      >
                        OCF/PAT
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant={financialView === "standalone" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFinancialView("standalone")}
                        className={financialView === "standalone" ? "bg-[#721B65]" : ""}
                      >
                        Standalone
                      </Button>
                      <Button
                        variant={financialView === "consolidated" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFinancialView("consolidated")}
                        className={financialView === "consolidated" ? "bg-[#721B65]" : ""}
                      >
                        Consolidated
                      </Button>
                    </div>
                  </div>

                  {/* Live Charts (Section 1C) */}
                  <div className="h-[300px] bg-white border border-gray-100 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                    {(!isLoggedIn || !isPremium) && (
                      <DataWall
                        type={!isLoggedIn ? 'login' : 'premium'}
                        title="Charts & Valuation Locked"
                        description={!isLoggedIn 
                          ? "Create a free account to view historical price trends and cash flow stability."
                          : "Upgrade to Premium to unlock detailed valuation ratios and historical MCAP/EBITDA projections."}
                      />
                    )}

                    <div className={`h-full ${(!isLoggedIn || !isPremium) ? 'opacity-20 blur-[3px] pointer-events-none' : ''}`}>
                      <ResponsiveContainer width="100%" height="100%">
                        {chartType === "price" ? (
                          <LineChart data={[
                            ...(company.chartData?.priceHistory || []).map((p: any) => ({ ...p, type: 'Funding' })),
                            ...(company.ltp ? [{ 
                                date: new Date().toISOString().split('T')[0], 
                                price: Number(company.ltp), 
                                label: 'CMP (Current)',
                                type: 'CMP'
                            }] : [])
                          ].sort((a,b) => a.date.localeCompare(b.date))}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="date" fontSize={10} axisLine={false} tickLine={false} tickMargin={10} />
                            <YAxis fontSize={10} axisLine={false} tickLine={false} orientation="right" />
                            <Tooltip 
                              cursor={{ stroke: '#721B65', strokeWidth: 1, strokeDasharray: '3 3' }}
                              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px' }}
                              formatter={(value: any) => [`₹${value.toLocaleString()}`, 'Price']}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="price" 
                              stroke="#721B65" 
                              strokeWidth={3} 
                              dot={(props: any) => {
                                const { cx, cy, payload } = props;
                                if (payload.type === 'CMP') {
                                    return <circle cx={cx} cy={cy} r={6} fill="#F59E0B" stroke="#fff" strokeWidth={2} />;
                                }
                                return <circle cx={cx} cy={cy} r={3} fill="#721B65" />;
                              }} 
                              activeDot={{ r: 8 }}
                            />
                          </LineChart>
                        ) : chartType === "ocf-pat" ? (
                          <BarChart data={company.chartData?.ocfPatHistory || []}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="fy" fontSize={10} axisLine={false} tickLine={false} />
                            <YAxis fontSize={10} axisLine={false} tickLine={false} />
                            <Tooltip 
                              cursor={{fill: '#f8f8f8'}}
                              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', fontSize: '11px' }} 
                            />
                            <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '10px', paddingBottom: '20px' }} />
                            <Bar dataKey="pat" name="PAT (Cr)" fill="#721B65" radius={[6, 6, 0, 0]} barSize={30} />
                            <Bar dataKey="ocf" name="OCF (Cr)" fill="#818CF8" radius={[6, 6, 0, 0]} barSize={30} />
                          </BarChart>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full space-y-4">
                            <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                              {[
                                { label: 'Revenue Growth', val: company.revenueGrowth || '—', color: 'text-purple-600' },
                                { label: 'EBITDA Margin', val: company.ebitdaMargin || '—', color: 'text-blue-600' },
                                { label: 'Net Margin', val: company.netMargin || '—', color: 'text-green-600' },
                                { label: 'Return on Equity', val: company.roe || '—', color: 'text-indigo-600' },
                              ].map(m => (
                                <div key={m.label} className="bg-gray-50 rounded-xl p-4 text-center">
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{m.label}</p>
                                  <p className={`text-xl font-black ${m.color}`}>{m.val}%</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Financial Tables */}
                  {(() => {
                    const fAny: any = company.financials;
                    const normalizedFinancials = Array.isArray(fAny)
                      ? fAny
                      : (fAny?.pnl || []).map((p: any) => {
                        const b = (fAny?.balanceSheet || []).find((b: any) => b.fy === p.fy) || {};
                        return {
                          fy: p.fy,
                          revenue: p.operating_revenue || p.revenue || "—",
                          ebitda: p.ebitda || "—",
                          pat: p.pat || "—",
                          netWorth: b.net_worth || p.netWorth || "—"
                        };
                      });

                    return (
                      <Section title="Profit & Loss">
                        <div className="relative">
                          {(!isLoggedIn || !isPremium) && (
                            <DataWall
                              type={!isLoggedIn ? 'login' : 'premium'}
                              title="Detailed Financials Locked"
                              description={!isLoggedIn
                                ? "Create a free account to view summary historical financials and key metrics."
                                : "Upgrade to Premium to view full historical P&L, Balance Sheet and detailed Cash Flows."}
                            />
                          )}

                          <div className={`overflow-x-auto ${!isLoggedIn || !isPremium ? 'opacity-30 blur-[2px] pointer-events-none select-none' : ''}`}>
                            <table className="w-full text-sm">
                              <thead className="bg-gray-50 border-b">
                                <tr>
                                  <th className="text-left p-3">
                                    <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">Particulars (₹ Cr)</span>
                                  </th>
                                  {normalizedFinancials?.length > 0 ? normalizedFinancials.map((f: any) => (
                                    <th key={f.fy} className="text-right p-3">
                                      <span className="text-[11px] font-bold uppercase tracking-widest text-gray-900">{f.fy}</span>
                                    </th>
                                  )) : (
                                    <>
                                      <th className="text-right p-3"><span className="text-[11px] font-bold uppercase tracking-widest text-gray-900">FY24</span></th>
                                      <th className="text-right p-3"><span className="text-[11px] font-bold uppercase tracking-widest text-gray-900">FY23</span></th>
                                      <th className="text-right p-3"><span className="text-[11px] font-bold uppercase tracking-widest text-gray-900">FY22</span></th>
                                    </>
                                  )}
                                </tr>
                              </thead>
                              <tbody className="divide-y">
                                <tr>
                                  <td className="p-3 font-medium text-gray-700">Revenue</td>
                                  {normalizedFinancials?.length > 0 ? normalizedFinancials.map((f: any) => (
                                    <td key={f.fy} className="text-right p-3">{f.revenue && f.revenue !== '—' ? `₹${f.revenue}` : '—'}</td>
                                  )) : (
                                    <>
                                      <td className="text-right p-3">₹{company.revenue || '—'}</td>
                                      <td className="text-right p-3">—</td>
                                      <td className="text-right p-3">—</td>
                                    </>
                                  )}
                                </tr>
                                <tr>
                                  <td className="p-3 font-medium text-gray-700">EBITDA</td>
                                  {normalizedFinancials?.length > 0 ? normalizedFinancials.map((f: any) => (
                                    <td key={f.fy} className="text-right p-3">{f.ebitda && f.ebitda !== '—' ? `₹${f.ebitda}` : '—'}</td>
                                  )) : (
                                    <>
                                      <td className="text-right p-3">—</td>
                                      <td className="text-right p-3">—</td>
                                      <td className="text-right p-3">—</td>
                                    </>
                                  )}
                                </tr>
                                <tr>
                                  <td className="p-3 font-medium text-gray-700">PAT</td>
                                  {normalizedFinancials?.length > 0 ? normalizedFinancials.map((f: any) => (
                                    <td key={f.fy} className="text-right p-3">{f.pat && f.pat !== '—' ? `₹${f.pat}` : '—'}</td>
                                  )) : (
                                    <>
                                      <td className="text-right p-3">₹{company.pat || '—'}</td>
                                      <td className="text-right p-3">—</td>
                                      <td className="text-right p-3">—</td>
                                    </>
                                  )}
                                </tr>
                                <tr>
                                  <td className="p-3 font-medium text-gray-700">Net Worth</td>
                                  {normalizedFinancials?.length > 0 ? normalizedFinancials.map((f: any) => (
                                    <td key={f.fy} className="text-right p-3">{f.netWorth && f.netWorth !== '—' ? `₹${f.netWorth}` : '—'}</td>
                                  )) : (
                                    <>
                                      <td className="text-right p-3">—</td>
                                      <td className="text-right p-3">—</td>
                                      <td className="text-right p-3">—</td>
                                    </>
                                  )}
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </Section>
                    );
                  })()}
                </TabsContent>

                {/* News Tab */}
                <TabsContent value="news" className="p-6">
                  <div className="space-y-4">
                    <NewsCard
                      headline={`${company.name} Reports Strong Q4 Performance`}
                      summary="Company announced quarterly results showing revenue growth of 15% YoY with improved margins."
                      type="Business update"
                    />
                    <NewsCard
                      headline="Market Buzz Around Potential IPO Filing"
                      summary="Industry sources suggest company may file DRHP in coming months, targeting listing in FY25."
                      type="IPO update"
                    />
                  </div>
                </TabsContent>

                {/* Peers Tab */}
                <TabsContent value="peers" className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="text-left p-3">Company</th>
                          <th className="text-right p-3">Revenue</th>
                          <th className="text-right p-3">PAT</th>
                          <th className="text-right p-3">Growth</th>
                          <th className="text-right p-3">Promoter %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        <tr className="bg-[#721B65]/5">
                          <td className="p-3 font-medium">{company.name}</td>
                          <td className="text-right p-3">₹{company.revenue} Cr</td>
                          <td className="text-right p-3">₹{company.pat} Cr</td>
                          <td className="text-right p-3">{company.growth}%</td>
                          <td className="text-right p-3">{company.promoterHolding}%</td>
                        </tr>
                        <tr>
                          <td className="p-3">Industry Average</td>
                          <td className="text-right p-3">₹{(company.revenue * 0.8).toFixed(1)} Cr</td>
                          <td className="text-right p-3">₹{(company.pat * 0.75).toFixed(1)} Cr</td>
                          <td className="text-right p-3">{(company.growth * 0.7).toFixed(1)}%</td>
                          <td className="text-right p-3">62%</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </TabsContent>

                {/* Cap Table Tab */}
                <TabsContent value="captable" className="p-6 space-y-6">
                  <Section title="Promoter Holding Trend">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                          <tr>
                            <th className="text-left p-3">Year</th>
                            <th className="text-right p-3">Promoter %</th>
                            <th className="text-right p-3">Change</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          <tr>
                            <td className="p-3">FY24</td>
                            <td className="text-right p-3">{company.promoterHolding}%</td>
                            <td className="text-right p-3 text-gray-500">-</td>
                          </tr>
                          <tr>
                            <td className="p-3">FY23</td>
                            <td className="text-right p-3">{(company.promoterHolding || 0) + 2.5}%</td>
                            <td className="text-right p-3 text-red-600">-2.5%</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </Section>

                  <Section title="Recent Funding Rounds">
                    <div className="space-y-3">
                      <div className="border border-gray-200 rounded-xl p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-semibold">Series B</div>
                            <div className="text-sm text-gray-600">Dec 2023</div>
                          </div>
                          <Badge>₹150 Cr</Badge>
                        </div>
                        <p className="text-sm text-gray-700">
                          Led by ABC Ventures, DEF Capital participating
                        </p>
                      </div>
                    </div>
                  </Section>
                </TabsContent>

                {/* Docs Tab */}
                <TabsContent value="docs" className="p-6">
                  <div className="grid grid-cols-2 gap-4">
                    <DocCard title="Financial Statements" count={12} />
                    <DocCard title="Charge Documents" count={5} />
                    <DocCard title="Incorporation Docs" count={8} />
                    <DocCard title="MCA Filings" count={24} />
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-blue-900 mb-1">
                          Found incorrect or missing data?
                        </h4>
                        <p className="text-sm text-blue-800 mb-3">
                          Help us improve data quality by reporting corrections
                        </p>
                        <Input placeholder="Paste correction URL or details..." className="bg-white" />
                        <Button size="sm" className="mt-2 bg-blue-600 hover:bg-blue-700">
                          Submit Correction
                        </Button>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Right Column - AI Chatbot */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden lg:sticky lg:top-24 h-[500px] lg:h-[calc(100vh-120px)] flex flex-col shadow-sm relative">
              {!isPremium && (
                <DataWall
                  type={!isLoggedIn ? 'login' : 'premium'}
                  title="AI Analyst Locked"
                  description={!isLoggedIn
                    ? "Sign in to chat with our financial AI model regarding this company's performance."
                    : "Upgrade to Premium to unlock our AI Analyst. Ask about historical data, competitive moat, and management quality."}
                />
              )}
              <div className="p-4 md:p-6 pb-2">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center shrink-0">
                    <MessageSquare className="h-4 w-4 md:h-4 md:w-4 text-[#C27CBF]" />
                  </div>
                  <h3 className="text-[15px] font-bold text-gray-900">AI Analyst</h3>
                </div>
                <p className="text-[11px] text-gray-500 mt-2">Ask about financials, moat, or management</p>
              </div>

              <ScrollArea className="flex-1 p-4 md:p-6 bg-white">
                <div className={`space-y-4 ${!isPremium ? 'opacity-10 pointer-events-none select-none' : ''}`}>
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`rounded-2xl px-4 py-3 max-w-[90%] md:max-w-[85%] ${msg.role === "user"
                          ? "bg-[#721B65] text-white shadow-sm"
                          : "bg-gray-50 border border-gray-100 text-gray-700"
                          }`}
                      >
                        <p className="text-[13px] leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  ))}

                  {chatMessages.length === 1 && (
                    <div className="mt-8 space-y-3">
                      <div className="grid grid-cols-1 gap-2.5">
                        {suggestedQuestions.map((q, idx) => (
                          <button
                            key={idx}
                            disabled={!isPremium}
                            onClick={() => setInputMessage(q)}
                            className="w-full text-left px-4 py-3 text-[12px] bg-white hover:bg-gray-50 rounded-xl transition-all border border-gray-100 shadow-[0_2px_8px_-4px_rgba(0,0,0,0.05)] hover:shadow-md hover:border-gray-200 text-gray-600 font-medium disabled:cursor-not-allowed"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="p-4 md:p-6 pt-2 bg-white">
                <div className="relative">
                  <Input
                    placeholder={isPremium ? "Ask a question..." : "Upgrade to unlock chat"}
                    value={inputMessage}
                    disabled={!isPremium}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    className="w-full pl-4 pr-12 h-12 text-[13px] rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-1 focus:ring-gray-200 disabled:bg-gray-50"
                  />
                  <Button
                    size="icon"
                    disabled={!isPremium}
                    className="absolute right-1 top-1 bg-[#D1AECF] hover:bg-[#C27CBF] text-white shrink-0 h-10 w-10 shadow-none rounded-xl"
                    onClick={handleSendMessage}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div >
    </div >
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-4 text-[15px] font-bold text-gray-900">{title}</h3>
      {children}
    </div>
  );
}

function NewsCard({ headline, summary, type }: { headline: string; summary: string; type: string }) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case "IPO update":
        return "bg-purple-100 text-purple-700";
      case "Business update":
        return "bg-blue-100 text-blue-700";
      case "Fund raise":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl p-4 hover:border-[#721B65] transition-colors">
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-semibold text-gray-900">{headline}</h4>
        <Badge className={`${getTypeColor(type)} border-0 text-xs`}>{type}</Badge>
      </div>
      <p className="text-sm text-gray-600">{summary}</p>
    </div>
  );
}

function DocCard({ title, count }: { title: string; count: number }) {
  return (
    <button className="border border-gray-200 rounded-xl p-4 hover:border-[#721B65] hover:bg-gray-50 transition-all text-left">
      <div className="font-semibold mb-1">{title}</div>
      <div className="text-sm text-gray-600">{count} documents</div>
    </button>
  );
}

function ScoreCard({ title, score, color, bullets }: { title: string; score: string | number; color: string; bullets: string[] }) {
  const getColorClass = (color: string) => {
    switch (color) {
      case "blue":
        return "bg-blue-100 text-blue-700";
      case "green":
        return "bg-green-100 text-green-700";
      case "purple":
        return "bg-purple-100 text-purple-700";
      case "orange":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const isNumeric = !isNaN(Number(score));

  return (
    <div className="border border-gray-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-semibold text-gray-900">{title}</h4>
        <Badge className={`${getColorClass(color)} border-0 text-xs`}>
          {score}{isNumeric && score !== "N/A" && "%"}
        </Badge>
      </div>
      <ul className="text-sm text-gray-600 space-y-1">
        {bullets.map((bullet, idx) => (
          <li key={idx}>{bullet}</li>
        ))}
      </ul>
    </div>
  );
}