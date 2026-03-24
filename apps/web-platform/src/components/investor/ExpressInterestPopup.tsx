import { useState } from "react";
import { X, Upload, CheckCircle2, Lock } from "lucide-react";
import { type Company } from "@/lib/figma/data";
import { type UserTier } from "@/lib/figma/userContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ExpressInterestPopupProps {
  company: Company;
  onClose: () => void;
  userTier: UserTier;
  hasKYC: boolean;
}

export function ExpressInterestPopup({ company, onClose, userTier, hasKYC }: ExpressInterestPopupProps) {
  const [activeTab, setActiveTab] = useState<"interest" | "trade">("interest");
  const [ticketSize, setTicketSize] = useState("");
  const [intent, setIntent] = useState<"buy" | "sell">("buy");
  const [notes, setNotes] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Trade form
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  const isLoggedIn = userTier !== "anonymous";
  const isPremium = userTier === "premium";

  const handleSubmitInterest = () => {
    setShowSuccess(true);
  };

  const handleSubmitTrade = () => {
    setShowSuccess(true);
  };

  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="mb-2">
            {activeTab === "interest" ? "Interest Submitted Successfully!" : "Trade Request Submitted!"}
          </h2>
          <p className="text-gray-600 mb-6">
            {activeTab === "interest"
              ? `Your expression of interest for ${company.name} has been submitted. Our team will reach out to you shortly.`
              : `Your trade request for ${company.name} has been submitted. Our team will process it and contact you.`
            }
          </p>
          {activeTab === "interest" && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-left">
              <p className="text-sm text-blue-900">
                <strong>Priority Processing:</strong> High volume and repeat clients receive
                higher priority in our processing queue.
              </p>
            </div>
          )}
          <Button className="w-full bg-[#721B65] hover:bg-[#5a1550]" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4 flex items-center justify-between">
          <div className="min-w-0 flex-1 mr-4">
            <h2 className="text-lg md:text-xl font-bold mb-0.5 truncate">{company.name}</h2>
            <p className="text-[10px] md:text-sm text-gray-600 font-medium">
              {isLoggedIn ? (isPremium ? "Premium Access" : "Free Account") : "Login required"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <X className="h-5 w-5 md:h-6 md:w-6" />
          </button>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as "interest" | "trade")} className="w-full">
          <TabsList className="w-full justify-start border-b border-gray-200 bg-white rounded-none h-auto p-0 px-4 md:px-6">
            <TabsTrigger
              value="interest"
              className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-3 md:px-4 py-3 text-xs md:text-sm font-bold uppercase tracking-wider"
            >
              Interest
            </TabsTrigger>
            <TabsTrigger
              value="trade"
              className="data-[state=active]:border-b-2 data-[state=active]:border-[#721B65] data-[state=active]:text-[#721B65] rounded-none px-3 md:px-4 py-3 text-xs md:text-sm font-bold uppercase tracking-wider"
            >
              Trade
            </TabsTrigger>
          </TabsList>

          {/* Express Interest Tab */}
          <TabsContent value="interest" className="p-4 md:p-6 space-y-4 md:space-y-6 mt-0">
            {!isLoggedIn ? (
              <div className="text-center py-8">
                <Lock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="mb-2">Login Required</h3>
                <p className="text-gray-600 mb-6">
                  Please login to express interest in this company
                </p>
                <Button className="bg-[#721B65] hover:bg-[#5a1550] text-white">
                  Login / Sign Up
                </Button>
              </div>
            ) : (
              <>
                {/* Company (pre-filled) */}
                <div>
                  <Label className="mb-2 block">Company</Label>
                  <Input value={company.name} disabled className="bg-gray-50" />
                </div>

                {/* Intent */}
                <div>
                  <Label className="mb-2 block">Intent</Label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIntent("buy")}
                      className={`flex-1 py-2.5 rounded-xl border-2 font-medium transition-all ${intent === "buy"
                        ? "border-[#721B65] bg-[#721B65]/5 text-[#721B65]"
                        : "border-gray-200 text-gray-700 hover:border-gray-300"
                        }`}
                    >
                      Buy
                    </button>
                    <button
                      onClick={() => setIntent("sell")}
                      className={`flex-1 py-2.5 rounded-xl border-2 font-medium transition-all ${intent === "sell"
                        ? "border-[#721B65] bg-[#721B65]/5 text-[#721B65]"
                        : "border-gray-200 text-gray-700 hover:border-gray-300"
                        }`}
                    >
                      Sell
                    </button>
                  </div>
                </div>

                {/* Ticket Size */}
                <div>
                  <Label htmlFor="ticket-size" className="mb-2 block">
                    Ticket Size
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      ₹
                    </span>
                    <Input
                      id="ticket-size"
                      type="text"
                      placeholder="Enter amount (e.g., 10,00,000)"
                      value={ticketSize}
                      onChange={(e) => setTicketSize(e.target.value)}
                      className="pl-7"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum ticket size: ₹5,00,000
                  </p>
                </div>

                {/* Notes */}
                <div>
                  <Label htmlFor="notes" className="mb-2 block">
                    Additional Notes (Optional)
                  </Label>
                  <Textarea
                    id="notes"
                    placeholder="Any specific requirements or questions..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    className="resize-none"
                  />
                </div>

                {/* Upload Proof (Optional) */}
                <div>
                  <Label className="mb-2 block">Upload Proof (Optional)</Label>
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#721B65] transition-colors cursor-pointer"
                    onClick={() => document.getElementById("proof-upload")?.click()}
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
                          Upload supporting documents
                        </p>
                        <p className="text-xs text-gray-500">
                          Bank statement, existing holdings, etc. (PDF, PNG, JPG)
                        </p>
                      </div>
                    )}
                    <input
                      id="proof-upload"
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

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-900">
                    <strong>Note:</strong> This is an expression of interest. Our team will
                    verify details and connect with you to complete the transaction. High volume
                    and repeat clients get higher priority.
                  </p>
                </div>

                {/* Submit Button */}
                <Button
                  className="w-full bg-[#721B65] hover:bg-[#5a1550] text-white"
                  size="lg"
                  onClick={handleSubmitInterest}
                  disabled={!ticketSize}
                >
                  Submit Interest
                </Button>
              </>
            )}
          </TabsContent>

          {/* Trade Tab */}
          <TabsContent value="trade" className="p-4 md:p-6 space-y-4 md:space-y-6 mt-0">
            {!isLoggedIn ? (
              <div className="text-center py-8">
                <Lock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="mb-2">Login to Trade</h3>
                <p className="text-gray-600 mb-6">
                  Please login to place trade orders
                </p>
                <Button className="bg-[#721B65] hover:bg-[#5a1550] text-white">
                  Login / Sign Up
                </Button>
              </div>
            ) : !hasKYC ? (
              <div className="text-center py-8">
                <Lock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="mb-2">Complete KYC to Trade</h3>
                <p className="text-gray-600 mb-6">
                  KYC verification is required to place trade orders
                </p>
                <Button className="bg-[#721B65] hover:bg-[#5a1550] text-white">
                  Complete KYC
                </Button>
              </div>
            ) : !isPremium ? (
              <div className="text-center py-8">
                <Lock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="mb-2">Premium Feature</h3>
                <p className="text-gray-600 mb-6">
                  Upgrade to Premium to access direct trading
                </p>
                <Button className="bg-[#721B65] hover:bg-[#5a1550] text-white">
                  Upgrade to Premium
                </Button>
              </div>
            ) : (
              <>
                {/* Company */}
                <div>
                  <Label className="mb-2 block">Company</Label>
                  <Input value={company.name} disabled className="bg-gray-50" />
                </div>

                {/* Side */}
                <div>
                  <Label className="mb-2 block">Side</Label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIntent("buy")}
                      className={`flex-1 py-2.5 rounded-xl border-2 font-medium transition-all ${intent === "buy"
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-gray-200 text-gray-700 hover:border-gray-300"
                        }`}
                    >
                      Buy
                    </button>
                    <button
                      onClick={() => setIntent("sell")}
                      className={`flex-1 py-2.5 rounded-xl border-2 font-medium transition-all ${intent === "sell"
                        ? "border-red-600 bg-red-50 text-red-700"
                        : "border-gray-200 text-gray-700 hover:border-gray-300"
                        }`}
                    >
                      Sell
                    </button>
                  </div>
                </div>

                {/* Quantity */}
                <div>
                  <Label htmlFor="quantity" className="mb-2 block">
                    Quantity
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    placeholder="Enter number of shares"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>

                {/* Price */}
                <div>
                  <Label htmlFor="price" className="mb-2 block">
                    Price per Share
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      ₹
                    </span>
                    <Input
                      id="price"
                      type="number"
                      placeholder="Enter price"
                      value={price}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPrice(e.target.value)}
                      className="pl-7"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Last traded: ₹{company.lastTradedPrice.toLocaleString()}
                  </p>
                </div>

                {/* Estimated Value */}
                {quantity && price && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Estimated Value:</span>
                      <span className="text-xl font-bold text-[#721B65]">
                        ₹{(parseFloat(quantity) * parseFloat(price)).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  className="w-full bg-[#721B65] hover:bg-[#5a1550] text-white"
                  size="lg"
                  onClick={handleSubmitTrade}
                  disabled={!quantity || !price}
                >
                  Submit Trade Request
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  This is a trade request. Final execution subject to availability and compliance.
                </p>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
