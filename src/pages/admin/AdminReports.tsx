import React, { useEffect, useState } from "react";
import { reportService } from "../../services/reportService";
import { downloadLockerReport } from "../../services/lockerService";
// import { downloadLockerReportPdf } from "../../services/lockerService"; // Temporarily disabled
import {
  DollarSignIcon,
  ClipboardListIcon,
  BarChart3Icon,
  DownloadIcon,
  XIcon,
} from "lucide-react";

const AdminReports: React.FC = () => {
  const [summary, setSummary] = useState<{ count: number; revenue: number }>({
    count: 0,
    revenue: 0,
  });
  const [stats, setStats] = useState<{
    totalBookings: number;
    totalRevenue: number;
    activeBookings: number;
  }>({
    totalBookings: 0,
    totalRevenue: 0,
    activeBookings: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Download report states
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadFilters, setDownloadFilters] = useState({
    startDate: "",
    endDate: "",
    lockerId: ""
  });

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const summaryData = await reportService.summary();
        const statsData = await reportService.stats();
        setSummary(summaryData);
        setStats(statsData);
      } catch (err) {
        console.error("Failed to fetch reports", err);
        setError("Failed to fetch reports");
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  // Download locker report as CSV
  const handleDownloadReportCSV = async () => {
    try {
      setDownloading(true);
      setError("");
      
      const blob = await downloadLockerReport(
        downloadFilters.startDate || undefined,
        downloadFilters.endDate || undefined,
        downloadFilters.lockerId ? parseInt(downloadFilters.lockerId) : undefined
      );
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `locker_sales_report_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      setShowDownloadModal(false);
    } catch (err: any) {
      console.error('Failed to download CSV report:', err);
      setError(`Failed to download CSV report: ${err.response?.data?.message || err.message}`);
    } finally {
      setDownloading(false);
    }
  };

  // Download locker report as formatted text (for PDF conversion) - Temporarily disabled
  // const handleDownloadReportPDF = async () => {
  //   try {
  //     setDownloading(true);
  //     setError("");
      
  //     const response = await downloadLockerReportPdf(
  //       downloadFilters.startDate || undefined,
  //       downloadFilters.endDate || undefined,
  //       downloadFilters.lockerId ? parseInt(downloadFilters.lockerId) : undefined
  //     );
      
  //     // Create download link for formatted text file
  //     const blob = new Blob([response], { type: 'text/plain' });
  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement('a');
  //     link.href = url;
  //     link.download = `locker_sales_report_${new Date().toISOString().split('T')[0]}.txt`;
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  //     window.URL.revokeObjectURL(url);
      
  //     setShowDownloadModal(false);
  //   } catch (err: any) {
  //     console.error('Failed to download formatted report:', err);
  //     setError(`Failed to download formatted report: ${err.response?.data?.message || err.message}`);
  //   } finally {
  //     setDownloading(false);
  //   }
  // };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 min-h-screen bg-gradient-to-b from-blue-50/60 to-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
          Reports & Analytics
        </h1>
        <button
          onClick={() => setShowDownloadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded"
        >
          <DownloadIcon size={18} /> Download Report
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center mb-4">
            <DollarSignIcon size={24} className="text-green-600 mr-3" />
            <h2 className="text-lg font-semibold">Total Revenue</h2>
          </div>
          {loading ? (
            <div className="h-6 w-24 bg-gray-200 animate-pulse rounded" />
          ) : (
            <p className="text-3xl font-bold text-gray-800">
              ${summary.revenue}
            </p>
          )}
          <p className="text-gray-600 mt-1">From locker bookings (base price + tax + fees)</p>
        </div>

        {/* Total Bookings */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center mb-4">
            <ClipboardListIcon size={24} className="text-blue-600 mr-3" />
            <h2 className="text-lg font-semibold">Total Bookings</h2>
          </div>
          {loading ? (
            <div className="h-6 w-24 bg-gray-200 animate-pulse rounded" />
          ) : (
            <p className="text-3xl font-bold text-gray-800">{summary.count}</p>
          )}
          <p className="text-gray-600 mt-1">Paid locker bookings</p>
        </div>

        {/* Active Bookings */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center mb-4">
            <BarChart3Icon size={24} className="text-purple-600 mr-3" />
            <h2 className="text-lg font-semibold">Active Bookings</h2>
          </div>
          {loading ? (
            <div className="h-6 w-24 bg-gray-200 animate-pulse rounded" />
          ) : (
            <p className="text-3xl font-bold text-gray-800">
              {stats.activeBookings}
            </p>
          )}
          <p className="text-gray-600 mt-1">Active locker bookings</p>
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold mb-4">Detailed Stats</h2>
        {loading ? (
          <div className="h-6 w-48 bg-gray-200 animate-pulse rounded" />
        ) : (
          <ul className="space-y-2 text-gray-700">
            <li>
              <strong>Total Revenue:</strong> ${stats.totalRevenue}
            </li>
            <li>
              <strong>Paid Locker Bookings:</strong> {stats.totalBookings}
            </li>
            <li>
              <strong>Active Locker Bookings:</strong> {stats.activeBookings}
            </li>
          </ul>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 text-center text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Tech Innovators. Admin Reports</p>
      </div>

      {/* Download Report Modal */}
      {showDownloadModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Download Locker Sales Report</h2>
              <button
                onClick={() => setShowDownloadModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date (Optional)
                </label>
                <input
                  type="date"
                  value={downloadFilters.startDate}
                  onChange={(e) => setDownloadFilters(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date (Optional)
                </label>
                <input
                  type="date"
                  value={downloadFilters.endDate}
                  onChange={(e) => setDownloadFilters(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Locker ID (Optional)
                </label>
                <input
                  type="number"
                  value={downloadFilters.lockerId}
                  onChange={(e) => setDownloadFilters(prev => ({ ...prev, lockerId: e.target.value }))}
                  placeholder="Enter locker ID to filter"
                  className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="text-sm text-gray-600">
                <p><strong>Report includes:</strong></p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Booking ID and Locker Details</li>
                  <li>Customer Name and Email</li>
                  <li>Rental Period and Duration</li>
                  <li>Pricing Breakdown (Base Price, Tax, Fees)</li>
                  <li>Total Amount and Payment Status</li>
                  <li>Booking Date and Time</li>
                </ul>
              </div>
            </div>

             <div className="flex gap-3 mt-6">
               <button
                 onClick={() => {
                   setShowDownloadModal(false);
                   setDownloadFilters({ startDate: "", endDate: "", lockerId: "" });
                 }}
                 className="flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded"
               >
                 Cancel
               </button>
               <button
                 onClick={handleDownloadReportCSV}
                 disabled={downloading}
                 className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded disabled:opacity-50"
               >
                 {downloading ? "Downloading..." : "Download CSV Report"}
               </button>
               {/* PDF download temporarily disabled */}
               {/* <button
                 onClick={handleDownloadReportPDF}
                 disabled={downloading}
                 className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded disabled:opacity-50"
               >
                 {downloading ? "Downloading..." : "Download Formatted Report"}
               </button> */}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReports;
