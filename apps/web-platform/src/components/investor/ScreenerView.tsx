import { useState } from "react";
import { ChevronDown, Edit2, X } from "lucide-react";
import { companies, type Company, type Bucket } from "@/lib/figma/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

interface ScreenerViewProps {
  bucket: Bucket;
  onCompanyClick: (company: Company) => void;
  onTrade: (company: Company) => void;
}

interface FilterConfig {
  revenue: { min: number; max: number };
  pat: { min: number; max: number };
  growth: { min: number; max: number };
  sectors: string[];
  tradeable: boolean;
}

export function ScreenerView({ bucket, onCompanyClick, onTrade }: ScreenerViewProps) {
  const [expandedFilter, setExpandedFilter] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterConfig>({
    revenue: { min: 0, max: 10000 },
    pat: { min: 0, max: 1000 },
    growth: { min: 0, max: 100 },
    sectors: [],
    tradeable: false,
  });

  // Apply filters
  let filteredCompanies = bucket.filter ? companies.filter(bucket.filter) : companies;

  if (filters.revenue.min > 0 || filters.revenue.max < 10000) {
    filteredCompanies = filteredCompanies.filter(
      (c) => c.revenue >= filters.revenue.min && c.revenue <= filters.revenue.max
    );
  }
  if (filters.pat.min > 0 || filters.pat.max < 1000) {
    filteredCompanies = filteredCompanies.filter(
      (c) => c.pat >= filters.pat.min && c.pat <= filters.pat.max
    );
  }
  if (filters.growth.min > 0 || filters.growth.max < 100) {
    filteredCompanies = filteredCompanies.filter(
      (c) => c.growth >= filters.growth.min && c.growth <= filters.growth.max
    );
  }
  if (filters.sectors.length > 0) {
    filteredCompanies = filteredCompanies.filter((c) =>
      filters.sectors.includes(c.sector)
    );
  }
  if (filters.tradeable) {
    filteredCompanies = filteredCompanies.filter((c) => c.availableForTrade);
  }

  const availableForTrade = filteredCompanies.filter((c) => c.availableForTrade).length;

  const uniqueSectors = Array.from(new Set(companies.map((c) => c.sector)));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-4 md:py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-1">{bucket.title}</h1>
          <p className="text-gray-600 text-sm md:text-base">{bucket.description}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Content */}
          <div className="lg:col-span-9 order-2 lg:order-1">
            {/* Filter Panels */}
            <div className="flex gap-2 md:gap-3 mb-6 flex-wrap">
              <FilterPanel
                label="Revenue"
                active={filters.revenue.min > 0 || filters.revenue.max < 10000}
                value={`₹${filters.revenue.min}-${filters.revenue.max} Cr`}
                expanded={expandedFilter === "revenue"}
                onToggle={() => setExpandedFilter(expandedFilter === "revenue" ? null : "revenue")}
                onClear={() => setFilters({ ...filters, revenue: { min: 0, max: 10000 } })}
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Min (Cr)</label>
                    <Input
                      type="number"
                      value={filters.revenue.min}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          revenue: { ...filters.revenue, min: Number(e.target.value) },
                        })
                      }
                      className="h-9"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Max (Cr)</label>
                    <Input
                      type="number"
                      value={filters.revenue.max}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          revenue: { ...filters.revenue, max: Number(e.target.value) },
                        })
                      }
                      className="h-9"
                    />
                  </div>
                </div>
              </FilterPanel>

              <FilterPanel
                label="PAT"
                active={filters.pat.min > 0 || filters.pat.max < 1000}
                value={`₹${filters.pat.min}-${filters.pat.max} Cr`}
                expanded={expandedFilter === "pat"}
                onToggle={() => setExpandedFilter(expandedFilter === "pat" ? null : "pat")}
                onClear={() => setFilters({ ...filters, pat: { min: 0, max: 1000 } })}
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Min (Cr)</label>
                    <Input
                      type="number"
                      value={filters.pat.min}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          pat: { ...filters.pat, min: Number(e.target.value) },
                        })
                      }
                      className="h-9"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Max (Cr)</label>
                    <Input
                      type="number"
                      value={filters.pat.max}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          pat: { ...filters.pat, max: Number(e.target.value) },
                        })
                      }
                      className="h-9"
                    />
                  </div>
                </div>
              </FilterPanel>

              <FilterPanel
                label="Growth %"
                active={filters.growth.min > 0 || filters.growth.max < 100}
                value={`${filters.growth.min}% - ${filters.growth.max}%`}
                expanded={expandedFilter === "growth"}
                onToggle={() => setExpandedFilter(expandedFilter === "growth" ? null : "growth")}
                onClear={() => setFilters({ ...filters, growth: { min: 0, max: 100 } })}
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Min %</label>
                    <Input
                      type="number"
                      value={filters.growth.min}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          growth: { ...filters.growth, min: Number(e.target.value) },
                        })
                      }
                      className="h-9"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Max %</label>
                    <Input
                      type="number"
                      value={filters.growth.max}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          growth: { ...filters.growth, max: Number(e.target.value) },
                        })
                      }
                      className="h-9"
                    />
                  </div>
                </div>
              </FilterPanel>

              <FilterPanel
                label="Sector"
                active={filters.sectors.length > 0}
                value={filters.sectors.length ? `${filters.sectors.length} selected` : "All"}
                expanded={expandedFilter === "sector"}
                onToggle={() => setExpandedFilter(expandedFilter === "sector" ? null : "sector")}
                onClear={() => setFilters({ ...filters, sectors: [] })}
              >
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {uniqueSectors.map((sector) => (
                    <div key={sector} className="flex items-center gap-2">
                      <Checkbox
                        id={sector}
                        checked={filters.sectors.includes(sector)}
                        onCheckedChange={(checked: boolean) => {
                          if (checked) {
                            setFilters({
                              ...filters,
                              sectors: [...filters.sectors, sector],
                            });
                          } else {
                            setFilters({
                              ...filters,
                              sectors: filters.sectors.filter((s) => s !== sector),
                            });
                          }
                        }}
                      />
                      <label htmlFor={sector} className="text-sm text-gray-700 cursor-pointer">
                        {sector}
                      </label>
                    </div>
                  ))}
                </div>
              </FilterPanel>

              <FilterPanel
                label="Tradeable"
                active={filters.tradeable}
                value={filters.tradeable ? "Yes" : "All"}
                expanded={false}
                onToggle={() => setFilters({ ...filters, tradeable: !filters.tradeable })}
                onClear={() => setFilters({ ...filters, tradeable: false })}
              />
            </div>

            {/* Results Table */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 md:px-6 py-3 text-left">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">Company</span>
                      </th>
                      <th className="hidden sm:table-cell px-4 md:px-6 py-3 text-left">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">Sector</span>
                      </th>
                      <th className="px-4 md:px-6 py-3 text-right">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">Revenue</span>
                      </th>
                      <th className="hidden md:table-cell px-4 md:px-6 py-3 text-right">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">PAT</span>
                      </th>
                      <th className="hidden sm:table-cell px-4 md:px-6 py-3 text-right">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">Growth</span>
                      </th>
                      <th className="px-4 md:px-6 py-3 text-right">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">Action</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredCompanies.map((company) => (
                      <tr
                        key={company.id}
                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                        onClick={() => onCompanyClick(company)}
                      >
                        <td className="px-4 md:px-6 py-4">
                          <div className="font-medium text-gray-900 text-sm md:text-base">{company.name}</div>
                          <div className="sm:hidden text-[10px] text-gray-500">{company.sector}</div>
                        </td>
                        <td className="hidden sm:table-cell px-4 md:px-6 py-4">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-700">
                            {company.sector}
                          </span>
                        </td>
                        <td className="px-4 md:px-6 py-4 text-right">
                          <div className="font-medium text-sm md:text-base">₹{company.revenue.toFixed(1)} Cr</div>
                          <div className="md:hidden text-[10px] text-gray-500">PAT: ₹{company.pat.toFixed(1)}</div>
                        </td>
                        <td className="hidden md:table-cell px-4 md:px-6 py-4 text-right font-medium text-sm">
                          ₹{company.pat.toFixed(1)} Cr
                        </td>
                        <td className="hidden sm:table-cell px-4 md:px-6 py-4 text-right">
                          <span className={`font-semibold text-sm ${company.growth > 40 ? "text-green-600" : "text-gray-900"}`}>
                            {company.growth.toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-4 md:px-6 py-4 text-right">
                          <Button
                            size="sm"
                            className="bg-[#721B65] hover:bg-[#5a1550] text-white text-[10px] h-7 px-2"
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              onTrade(company);
                            }}
                            disabled={!company.availableForTrade}
                          >
                            Trade
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Insights Sidebar (Now Grid-based) */}
          <div className="lg:col-span-3 order-1 lg:order-2 space-y-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-6 shadow-sm">
              <div className="flex lg:flex-col items-center lg:items-start justify-between lg:justify-start gap-4 mb-4 lg:mb-6">
                <div>
                  <div className="text-2xl font-bold text-gray-900 mb-0.5">{filteredCompanies.length}</div>
                  <div className="text-xs text-gray-600 uppercase tracking-wider font-semibold">Matches Found</div>
                </div>
                <div className="lg:mt-4">
                  <div className="text-xl font-semibold text-[#721B65] mb-0.5">{availableForTrade}</div>
                  <div className="text-xs text-gray-600 uppercase tracking-wider font-semibold">Tradeable Assets</div>
                </div>
              </div>
              <Button className="w-full bg-[#721B65] hover:bg-[#5a1550] text-white text-xs py-2 shadow-md shadow-[#721B65]/10">
                Talk to Expert
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface FilterPanelProps {
  label: string;
  active: boolean;
  value: string;
  expanded: boolean;
  onToggle: () => void;
  onClear: () => void;
  children?: React.ReactNode;
}

function FilterPanel({
  label,
  active,
  value,
  expanded,
  onToggle,
  onClear,
  children,
}: FilterPanelProps) {
  return (
    <div className="relative">
      <div
        className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all cursor-pointer ${active
          ? "bg-[#721B65] text-white border-[#721B65]"
          : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"
          }`}
        onClick={onToggle}
      >
        <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
        {active && (
          <>
            <span className="text-xs">·</span>
            <span className="text-xs">{value}</span>
          </>
        )}
        {children && !expanded && <ChevronDown className="h-3 w-3 ml-1" />}
        {active && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className="ml-1 hover:bg-white/20 rounded-full p-0.5"
          >
            <X className="h-3 w-3" />
          </button>
        )}
        {children && expanded && <Edit2 className="h-3 w-3 ml-1" />}
      </div>

      {/* Expanded Content */}
      {expanded && children && (
        <div className="absolute top-full mt-2 left-0 bg-white rounded-xl border border-gray-200 shadow-lg p-4 w-80 z-10">
          {children}
        </div>
      )}
    </div>
  );
}
