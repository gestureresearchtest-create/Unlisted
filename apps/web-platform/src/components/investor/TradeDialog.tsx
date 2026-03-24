import { useState } from "react";
import { X, TrendingUp, TrendingDown, Upload, CheckCircle2 } from "lucide-react";
import { type Company } from "@/lib/figma/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface TradeDialogProps {
  company: Company;
  onClose: () => void;
}

export function TradeDialog({ company, onClose }: TradeDialogProps) {
  const [activeTab, setActiveTab] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("");
  const [urgency, setUrgency] = useState("normal");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleBuy = () => {
    setShowSuccess(true);
  };

  const handleSell = () => {
    setShowSuccess(true);
  };

  const buyersVsSellers = {
    buyers: 67,
    sellers: 33,
  };

  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="mb-2">Order Submitted Successfully!</h2>
          <p className="text-gray-600 mb-6">
            Your {activeTab} order for {company.name} has been submitted. Our team will
            reach out to you shortly.
          </p>
          <Button
            className="w-full bg-green-600 hover:bg-green-700 text-white mb-3"
            onClick={() =>
              window.open("https://wa.me/919876543210?text=I%20want%20to%20complete%20KYC", "_blank")
            }
          >
            Continue to WhatsApp KYC
          </Button>
          <Button variant="outline" className="w-full" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="mb-1">Trade {company.name}</h2>
            <p className="text-sm text-gray-600">
              Last Traded Price: ₹{company.lastTradedPrice.toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tabs */}
        <Tabs
          defaultValue="buy"
          className="w-full"
          onValueChange={(v: string) => setActiveTab(v as "buy" | "sell")}
        >
          <TabsList className="w-full justify-start border-b border-gray-200 bg-white rounded-none h-auto p-0 px-6">
            <TabsTrigger
              value="buy"
              className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-6 py-4 gap-2"
            >
              <TrendingUp className="h-4 w-4" />
              Buy
            </TabsTrigger>
            <TabsTrigger
              value="sell"
              className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-6 py-4 gap-2"
            >
              <TrendingDown className="h-4 w-4" />
              Sell
            </TabsTrigger>
          </TabsList>

          {/* Buy Tab */}
          <TabsContent value="buy" className="p-6 space-y-6">
            {/* Interest Indicator */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Market Interest</span>
                <span className="text-xs text-gray-500">Last 30 days</span>
              </div>
              <div className="flex gap-2 mb-2">
                <div
                  className="h-2 bg-green-500 rounded-full"
                  style={{ width: `${buyersVsSellers.buyers}%` }}
                />
                <div
                  className="h-2 bg-red-500 rounded-full"
                  style={{ width: `${buyersVsSellers.sellers}%` }}
                />
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-green-600 font-medium">
                  {buyersVsSellers.buyers}% Buyers
                </span>
                <span className="text-red-600 font-medium">
                  {buyersVsSellers.sellers}% Sellers
                </span>
              </div>
            </div>

            {/* Quantity Input */}
            <div>
              <Label htmlFor="buy-quantity" className="mb-2 block">
                Quantity (Shares)
              </Label>
              <Input
                id="buy-quantity"
                type="number"
                placeholder="Enter number of shares"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="text-base"
              />
              {quantity && (
                <p className="text-sm text-gray-600 mt-2">
                  Estimated Value: ₹
                  {(Number(quantity) * company.lastTradedPrice).toLocaleString()}
                </p>
              )}
            </div>

            {/* Urgency */}
            <div>
              <Label className="mb-3 block">Urgency</Label>
              <RadioGroup value={urgency} onValueChange={setUrgency}>
                <div className="flex items-center space-x-2 mb-2">
                  <RadioGroupItem value="low" id="low" />
                  <label htmlFor="low" className="text-sm cursor-pointer">
                    Low - I can wait for the best price
                  </label>
                </div>
                <div className="flex items-center space-x-2 mb-2">
                  <RadioGroupItem value="normal" id="normal" />
                  <label htmlFor="normal" className="text-sm cursor-pointer">
                    Normal - Standard processing
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="high" />
                  <label htmlFor="high" className="text-sm cursor-pointer">
                    High - I need this ASAP
                  </label>
                </div>
              </RadioGroup>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-900">
                <strong>Note:</strong> This is an expression of interest. Our team will
                connect with you to complete the transaction and KYC process.
              </p>
            </div>

            {/* Submit Button */}
            <Button
              className="w-full bg-[#721B65] hover:bg-[#5a1550] text-white"
              size="lg"
              onClick={handleBuy}
              disabled={!quantity}
            >
              Submit Buy Order
            </Button>
          </TabsContent>

          {/* Sell Tab */}
          <TabsContent value="sell" className="p-6 space-y-6">
            {/* Quantity Input */}
            <div>
              <Label htmlFor="sell-quantity" className="mb-2 block">
                Quantity (Shares)
              </Label>
              <Input
                id="sell-quantity"
                type="number"
                placeholder="Enter number of shares"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="text-base"
              />
              {quantity && (
                <p className="text-sm text-gray-600 mt-2">
                  Estimated Value: ₹
                  {(Number(quantity) * company.lastTradedPrice).toLocaleString()}
                </p>
              )}
            </div>

            {/* File Upload */}
            <div>
              <Label className="mb-2 block">Proof of Holding</Label>
              <div
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-[#721B65] transition-colors cursor-pointer"
                onClick={() => document.getElementById("file-upload")?.click()}
              >
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                {uploadedFile ? (
                  <div>
                    <p className="text-sm font-medium text-gray-900">{uploadedFile.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {(uploadedFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      Upload CML or Holding Certificate
                    </p>
                    <p className="text-xs text-gray-500">PDF, PNG, or JPG (Max 5MB)</p>
                  </div>
                )}
                <input
                  id="file-upload"
                  type="file"
                  className="hidden"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setUploadedFile(e.target.files[0]);
                    }
                  }}
                />
              </div>
            </div>

            {/* Verification Status */}
            {uploadedFile && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <p className="text-sm text-yellow-900">
                  <strong>Pending Verification:</strong> Your holding certificate will be
                  verified by our team within 24 hours.
                </p>
              </div>
            )}

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-900">
                <strong>Note:</strong> Selling unlisted shares requires verification of
                ownership. Our team will verify your holdings before processing the order.
              </p>
            </div>

            {/* Submit Button */}
            <Button
              className="w-full bg-[#721B65] hover:bg-[#5a1550] text-white"
              size="lg"
              onClick={handleSell}
              disabled={!quantity || !uploadedFile}
            >
              Submit Sell Order
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
