import { useState } from "react";
import { X, Upload, CheckCircle2 } from "lucide-react";
import { type Company } from "@/lib/figma/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface InterestExpressionModalProps {
  company: Company;
  onClose: () => void;
}

export function InterestExpressionModal({ company, onClose }: InterestExpressionModalProps) {
  const [ticketSize, setTicketSize] = useState("");
  const [notes, setNotes] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = () => {
    setShowSuccess(true);
  };

  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="mb-2">Interest Submitted Successfully!</h2>
          <p className="text-gray-600 mb-6">
            Your expression of interest for {company.name} has been submitted. Our team will
            reach out to you shortly.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-left">
            <p className="text-sm text-blue-900">
              <strong>Priority Processing:</strong> High volume and repeat clients receive
              higher priority in our processing queue.
            </p>
          </div>
          <Button className="w-full" onClick={onClose}>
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
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="mb-1">Express Interest</h2>
            <p className="text-sm text-gray-600">
              Signup required • No KYC needed at this stage
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-6">
          {/* Company (pre-filled) */}
          <div>
            <Label className="mb-2 block">Company</Label>
            <Input value={company.name} disabled className="bg-gray-50" />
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
            onClick={handleSubmit}
            disabled={!ticketSize}
          >
            Submit Interest
          </Button>
        </div>
      </div>
    </div>
  );
}
