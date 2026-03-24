import { useState } from "react";
import { Upload, Trash2, AlertCircle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Portfolio() {
  const [uploadedPortfolio, setUploadedPortfolio] = useState<File | null>(null);

  // Mock recent expressions
  const recentExpressions = [
    {
      id: "1",
      company: "PharmaTech Solutions",
      date: "2024-01-28",
      size: "₹25 Lakhs",
      status: "In Progress",
      nextStep: "KYC verification pending",
      daysOld: 2,
    },
    {
      id: "2",
      company: "FinTech Dynamics",
      date: "2024-01-26",
      size: "₹50 Lakhs",
      status: "Under Review",
      nextStep: "Awaiting seller confirmation",
      daysOld: 4,
    },
    {
      id: "3",
      company: "CloudNet Solutions",
      date: "2024-01-25",
      size: "₹15 Lakhs",
      status: "Completed",
      nextStep: "Documentation sent",
      daysOld: 5,
    },
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedPortfolio(file);
    }
  };

  const handleDeletePortfolio = () => {
    setUploadedPortfolio(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="mb-1">Portfolio & Holdings</h1>
          <p className="text-gray-600">Track your expressions of interest and holdings</p>
        </div>

        {/* Recent Expressions of Interest */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="mb-1">Recent Expressions of Interest</h2>
              <p className="text-sm text-gray-600">Last 7 days of activity</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Company
                      </span>
                    </th>
                    <th className="px-6 py-3 text-left">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Date
                      </span>
                    </th>
                    <th className="px-6 py-3 text-left">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Size
                      </span>
                    </th>
                    <th className="px-6 py-3 text-left">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Status
                      </span>
                    </th>
                    <th className="px-6 py-3 text-left">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Next Step
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentExpressions.map((expression) => (
                    <tr
                      key={expression.id}
                      className={`hover:bg-gray-50 transition-colors ${expression.daysOld >= 7 ? "bg-amber-50" : ""
                        }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">
                            {expression.company}
                          </span>
                          {expression.daysOld >= 7 && (
                            <AlertCircle className="h-4 w-4 text-amber-600" />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {new Date(expression.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 font-medium">{expression.size}</td>
                      <td className="px-6 py-4">
                        <Badge
                          className={
                            expression.status === "Completed"
                              ? "bg-green-100 text-green-700 border-0"
                              : expression.status === "In Progress"
                                ? "bg-blue-100 text-blue-700 border-0"
                                : "bg-amber-100 text-amber-700 border-0"
                          }
                        >
                          {expression.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {expression.nextStep}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {recentExpressions.some((e) => e.daysOld >= 7) && (
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-amber-900 mb-1">
                  Action Required on Open Items
                </h4>
                <p className="text-sm text-amber-800">
                  Some expressions are open for more than 7 days and may require your
                  attention. Our team will prioritize these for faster resolution.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Uploaded Portfolio */}
        <div>
          <div className="mb-4">
            <h2 className="mb-1">Uploaded Portfolio</h2>
            <p className="text-sm text-gray-600">
              Upload your holding statement to track your unlisted investments
            </p>
          </div>

          {!uploadedPortfolio ? (
            <div className="bg-white rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center hover:border-[#721B65] transition-colors">
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="mb-2">Upload Portfolio Statement</h3>
              <p className="text-sm text-gray-600 mb-6">
                Upload your CML or holding statement (PDF, Excel, or CSV)
              </p>
              <Button
                className="bg-[#721B65] hover:bg-[#5a1550] text-white"
                onClick={() => document.getElementById("portfolio-upload")?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                Choose File
              </Button>
              <input
                id="portfolio-upload"
                type="file"
                className="hidden"
                accept=".pdf,.xlsx,.xls,.csv"
                onChange={handleFileUpload}
              />
              <p className="text-xs text-gray-500 mt-4">
                Max file size: 10MB • Supported formats: PDF, Excel, CSV
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#721B65]/10 rounded-lg flex items-center justify-center">
                    <FileText className="h-6 w-6 text-[#721B65]" />
                  </div>
                  <div>
                    <h3 className="mb-1">{uploadedPortfolio.name}</h3>
                    <p className="text-sm text-gray-600">
                      Uploaded on {new Date().toLocaleDateString("en-IN")} •{" "}
                      {(uploadedPortfolio.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDeletePortfolio}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <div className="text-2xl font-bold text-gray-900 mb-1">8</div>
                  <div className="text-sm text-gray-600">Companies</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <div className="text-2xl font-bold text-[#721B65] mb-1">₹42.5L</div>
                  <div className="text-sm text-gray-600">Total Investment</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <div className="text-2xl font-bold text-green-600 mb-1">+34%</div>
                  <div className="text-sm text-gray-600">Estimated Returns</div>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => document.getElementById("portfolio-upload")?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload New Statement
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
