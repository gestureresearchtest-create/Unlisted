import { buckets, type Bucket } from "@/lib/figma/data";
import { Badge } from "@/components/ui/badge";

interface DiscoveryHomeProps {
  onBucketClick: (bucket: Bucket) => void;
}

export function DiscoveryHome({ onBucketClick }: DiscoveryHomeProps) {
  const functionalBuckets = buckets.filter((b) => b.category === "functional");
  const valuationBuckets = buckets.filter((b) => b.category === "valuation");
  const regulatoryBuckets = buckets.filter((b) => b.category === "regulatory");
  const ownershipBuckets = buckets.filter((b) => b.category === "ownership");
  const sectoralBuckets = buckets.filter((b) => b.category === "sectoral");

  return (
    <div className="min-h-screen bg-gray-50 pb-12 md:pb-0">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Screener Results</h1>
          <p className="text-gray-600 text-sm md:text-base">
            Browse curated screeners to discover unlisted companies matching your criteria
          </p>
        </div>

        {/* Functional Screeners */}
        <ScreenerSection
          title="Functional Screeners"
          buckets={functionalBuckets}
          onBucketClick={onBucketClick}
        />

        {/* Valuation-based Screeners */}
        <ScreenerSection
          title="Valuation-based Screeners"
          buckets={valuationBuckets}
          onBucketClick={onBucketClick}
        />

        {/* Regulatory & Corporate Actions */}
        <ScreenerSection
          title="Regulatory & Corporate Actions"
          buckets={regulatoryBuckets}
          onBucketClick={onBucketClick}
        />

        {/* Ownership-based Screeners */}
        <ScreenerSection
          title="Ownership-based Screeners"
          buckets={ownershipBuckets}
          onBucketClick={onBucketClick}
        />

        {/* Sectoral Screeners */}
        <ScreenerSection
          title="Sectoral Screeners"
          helperText="As new companies are added, the system auto-detects sectors and adds them under existing sector baskets, or creates a new basket when needed."
          buckets={sectoralBuckets}
          onBucketClick={onBucketClick}
        />
      </div>
    </div>
  );
}

interface ScreenerSectionProps {
  title: string;
  helperText?: string;
  buckets: Bucket[];
  onBucketClick: (bucket: Bucket) => void;
}

function ScreenerSection({ title, helperText, buckets, onBucketClick }: ScreenerSectionProps) {
  return (
    <div className="mb-12">
      <div className="mb-4">
        <h2 className="mb-1">{title}</h2>
        {helperText && <p className="text-sm text-gray-500">{helperText}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {buckets.map((bucket) => (
          <BucketCard key={bucket.id} bucket={bucket} onClick={() => onBucketClick(bucket)} />
        ))}
      </div>
    </div>
  );
}

interface BucketCardProps {
  bucket: Bucket;
  onClick: () => void;
}

function BucketCard({ bucket, onClick }: BucketCardProps) {
  return (
    <button
      onClick={onClick}
      className="group bg-white rounded-2xl border border-gray-200 p-5 text-left hover:border-[#721B65] hover:shadow-lg transition-all duration-200"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-[15px] font-semibold text-gray-900 group-hover:text-[#721B65] transition-colors pr-2">
          {bucket.title}
        </h3>
        <Badge
          variant="secondary"
          className="bg-[#721B65]/10 text-[#721B65] hover:bg-[#721B65]/20 rounded-full px-2.5 py-0.5 text-xs shrink-0"
        >
          {bucket.count}
        </Badge>
      </div>
      <p className="text-sm text-gray-600 leading-relaxed">{bucket.description}</p>
    </button>
  );
}
