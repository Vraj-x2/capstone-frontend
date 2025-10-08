// src/pages/admin/AdminLockers.tsx
import React, { useEffect, useState } from "react";
import { 
  getAvailableLockers, 
  createLocker, 
  createLockerLocation,
  updateLocker, 
  deleteLocker,
  toggleLockerStatus,
  downloadLockerReport,
  // downloadLockerReportPdf, // Temporarily disabled
  uploadLockersCSV
} from "../../services/lockerService";
import { Locker } from "../../types";
import {
  EditIcon,
  XIcon,
  SaveIcon,
  Trash2Icon,
  PlusCircleIcon,
  UploadIcon,
  DownloadIcon
} from "lucide-react";

const AdminLockers: React.FC = () => {
  const [lockers, setLockers] = useState<Locker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingLocker, setEditingLocker] = useState<Locker | null>(null);

  // For creating new locker
  const [creating, setCreating] = useState(false);
  const [newLocker, setNewLocker] = useState<Partial<Locker>>({
    lockerNumber: "",
    basePrice: 0,
    active: true,
    online: true,
    location: { building: "", floor: "" },
  });

  // For CSV upload
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // For report download
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadFilters, setDownloadFilters] = useState({
    startDate: "",
    endDate: "",
    lockerId: ""
  });
  const [togglingLocker, setTogglingLocker] = useState<number | null>(null);

  // Load lockers
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAvailableLockers();
        setLockers(data);
      } catch (err) {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Save updated locker
  const handleSaveEdit = async () => {
    if (!editingLocker) return;
    try {
      // If location is being updated, create or find the new location first
      let updatedLockerData = { ...editingLocker };
      
      if (editingLocker.location?.building && editingLocker.location?.floor) {
        const locationData = {
          building: editingLocker.location.building,
          floor: editingLocker.location.floor
        };
        
        const location = await createLockerLocation(locationData);
        updatedLockerData.location = location;
      }
      
      const updated = await updateLocker(editingLocker.id, updatedLockerData);
      setLockers((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setEditingLocker(null); // close modal
      setError(""); // Clear any previous errors
    } catch (err: any) {
      console.error('Failed to update locker:', err);
      setError(`Failed to update locker: ${err.response?.data?.message || err.message}`);
    }
  };

  // Save new locker
  const handleCreate = async () => {
    try {
      // Validate required fields
      if (!newLocker.location?.building || !newLocker.location?.floor || !newLocker.lockerNumber) {
        setError("Please fill in all required fields (Building, Floor, Locker Number)");
        return;
      }

      // First, create or find the location
      const locationData = {
        building: newLocker.location.building,
        floor: newLocker.location.floor
      };
      
      const location = await createLockerLocation(locationData);
      
      // Then create the locker with the location ID
      const lockerData = {
        ...newLocker,
        location: location
      };
      
      const created = await createLocker(lockerData);
      setLockers((prev) => [...prev, created]);
      setCreating(false);
      setNewLocker({
        lockerNumber: "",
        basePrice: 0,
        active: true,
        online: true,
        location: { building: "", floor: "" },
      });
      setError(""); // Clear any previous errors
    } catch (err: any) {
      console.error('Failed to create locker:', err);
      setError(`Failed to create locker: ${err.response?.data?.message || err.message}`);
    }
  };

  // Handle CSV upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setUploadFile(file);
    } else {
      setError("Please select a valid CSV file");
    }
  };

  const handleCSVUpload = async () => {
    if (!uploadFile) {
      setError("Please select a CSV file to upload");
      return;
    }

    try {
      setUploading(true);
      setError("");

      const result = await uploadLockersCSV(uploadFile);
      console.log('Upload successful:', result);
      setSuccess("CSV uploaded successfully!");
      setUploadFile(null);
      setShowUploadModal(false);
      // Refresh the lockers list
      fetchLockers();
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(`Failed to upload CSV: ${err.response?.data?.message || err.message}`);
    } finally {
      setUploading(false);
    }
  };

  // Toggle locker status (active/inactive)
  const handleToggleActive = async (locker: Locker) => {
    try {
      setTogglingLocker(locker.id);
      setError(""); // Clear any previous errors
      setSuccess(""); // Clear any previous success messages
      const updated = await toggleLockerStatus(locker.id, !locker.active, locker.online);
      setLockers((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setSuccess(`Locker ${locker.lockerNumber} is now ${updated.active ? 'active' : 'inactive'}`);
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      console.error('Failed to toggle locker status:', err);
      setError(`Failed to update locker status: ${err.response?.data?.message || err.message}`);
    } finally {
      setTogglingLocker(null);
    }
  };

  // Toggle locker online status
  const handleToggleOnline = async (locker: Locker) => {
    try {
      setTogglingLocker(locker.id);
      setError(""); // Clear any previous errors
      setSuccess(""); // Clear any previous success messages
      const updated = await toggleLockerStatus(locker.id, locker.active, !locker.online);
      setLockers((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      setSuccess(`Locker ${locker.lockerNumber} is now ${updated.online ? 'online' : 'offline'}`);
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      console.error('Failed to toggle locker online status:', err);
      setError(`Failed to update locker online status: ${err.response?.data?.message || err.message}`);
    } finally {
      setTogglingLocker(null);
    }
  };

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
      <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">
        Manage Lockers
      </h1>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-green-100 border border-green-300 text-green-700 rounded">
          {success}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mb-4 flex gap-3">
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded"
        >
          <PlusCircleIcon size={18} /> Add Locker
        </button>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
        >
          <UploadIcon size={18} /> Upload CSV
        </button>
        <button
          onClick={() => setShowDownloadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded"
        >
          <DownloadIcon size={18} /> Download Report
        </button>
      </div>

      {/* Lockers Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        {loading ? (
          <p>Loading lockers...</p>
        ) : lockers.length === 0 ? (
          <p>No lockers found.</p>
        ) : (
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-4 border">ID</th>
                <th className="py-2 px-4 border">Building</th>
                <th className="py-2 px-4 border">Floor</th>
                <th className="py-2 px-4 border">Number</th>
                <th className="py-2 px-4 border">Base Price</th>
                <th className="py-2 px-4 border">Status</th>
                <th className="py-2 px-4 border">Online</th>
                <th className="py-2 px-4 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {lockers.map((locker) => (
                <tr key={locker.id} className="text-center">
                  <td className="py-2 px-4 border">{locker.id}</td>
                  <td className="py-2 px-4 border">{locker.location?.building}</td>
                  <td className="py-2 px-4 border">{locker.location?.floor}</td>
                  <td className="py-2 px-4 border">{locker.lockerNumber}</td>
                  <td className="py-2 px-4 border">${locker.basePrice}</td>
                  <td className="py-2 px-4 border">
                    <div className="flex items-center justify-center gap-2">
                      <label className={`flex items-center gap-2 ${togglingLocker === locker.id ? 'cursor-wait' : 'cursor-pointer'}`}>
                        <input
                          type="checkbox"
                          checked={locker.active}
                          onChange={() => handleToggleActive(locker)}
                          disabled={togglingLocker === locker.id}
                          className={`w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 focus:ring-2 ${
                            togglingLocker === locker.id ? 'opacity-50' : ''
                          }`}
                        />
                        <span className={`text-sm font-medium ${
                          locker.active ? 'text-green-700' : 'text-gray-500'
                        } ${togglingLocker === locker.id ? 'opacity-50' : ''}`}>
                          {togglingLocker === locker.id ? 'Updating...' : (locker.active ? 'Active' : 'Inactive')}
                        </span>
                      </label>
                    </div>
                  </td>
                  <td className="py-2 px-4 border">
                    <div className="flex items-center justify-center gap-2">
                      <label className={`flex items-center gap-2 ${togglingLocker === locker.id ? 'cursor-wait' : 'cursor-pointer'}`}>
                        <input
                          type="checkbox"
                          checked={locker.online}
                          onChange={() => handleToggleOnline(locker)}
                          disabled={togglingLocker === locker.id}
                          className={`w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 ${
                            togglingLocker === locker.id ? 'opacity-50' : ''
                          }`}
                        />
                        <span className={`text-sm font-medium ${
                          locker.online ? 'text-blue-700' : 'text-gray-500'
                        } ${togglingLocker === locker.id ? 'opacity-50' : ''}`}>
                          {togglingLocker === locker.id ? 'Updating...' : (locker.online ? 'Online' : 'Offline')}
                        </span>
                      </label>
                    </div>
                  </td>
                  <td className="py-2 px-4 border flex gap-2 justify-center">
                    {/* Edit button */}
                    <button
                      onClick={() => setEditingLocker(locker)}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <EditIcon size={16} /> Edit
                    </button>

                    {/* Delete button */}
                    <button
                      onClick={async () => {
                        if (window.confirm("Delete this locker?")) {
                          try {
                            await deleteLocker(locker.id);
                            setLockers((prev) => prev.filter((l) => l.id !== locker.id));
                          } catch {
                            setError("Failed to delete locker");
                          }
                        }
                      }}
                      className="text-red-600 hover:text-red-800 flex items-center gap-1"
                    >
                      <Trash2Icon size={16} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Modal */}
      {creating && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
            <h2 className="text-xl font-bold mb-4">Create New Locker</h2>
            <p className="text-sm text-gray-600 mb-4">Fill in the details to create a new locker</p>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Building *
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Building A, Main Hall"
                  value={newLocker.location?.building || ""}
                  onChange={(e) => {
                    setError(""); // Clear error when user types
                    setNewLocker({
                      ...newLocker,
                      location: { ...newLocker.location!, building: e.target.value },
                    });
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Floor *
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 1st Floor, Ground Floor"
                  value={newLocker.location?.floor || ""}
                  onChange={(e) => {
                    setError(""); // Clear error when user types
                    setNewLocker({
                      ...newLocker,
                      location: { ...newLocker.location!, floor: e.target.value },
                    });
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Locker Number *
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., A101, B205, C301"
                  value={newLocker.lockerNumber || ""}
                  onChange={(e) => {
                    setError(""); // Clear error when user types
                    setNewLocker({ ...newLocker, lockerNumber: e.target.value });
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base Price (CAD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 25.00"
                  value={newLocker.basePrice || ""}
                  onChange={(e) => {
                    setError(""); // Clear error when user types
                    setNewLocker({
                      ...newLocker,
                      basePrice: parseFloat(e.target.value) || 0,
                    });
                  }}
                />
              </div>
            </div>

            <div className="flex justify-between mt-4">
              <button
                onClick={() => setCreating(false)}
                className="flex items-center gap-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded"
              >
                <XIcon size={16} /> Cancel
              </button>
              <button
                onClick={handleCreate}
                className="flex items-center gap-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded"
              >
                <SaveIcon size={16} /> Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingLocker && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
            <h2 className="text-xl font-bold mb-4">Edit Locker</h2>

            <input
              type="text"
              className="w-full border p-2 mb-3 rounded"
              value={editingLocker.location?.building || ""}
              onChange={(e) =>
                setEditingLocker({
                  ...editingLocker,
                  location: {
                    ...editingLocker.location,
                    building: e.target.value,
                  },
                })
              }
            />
            <input
              type="text"
              className="w-full border p-2 mb-3 rounded"
              value={editingLocker.location?.floor || ""}
              onChange={(e) =>
                setEditingLocker({
                  ...editingLocker,
                  location: {
                    ...editingLocker.location,
                    floor: e.target.value,
                  },
                })
              }
            />
            <input
              type="text"
              className="w-full border p-2 mb-3 rounded"
              value={editingLocker.lockerNumber}
              onChange={(e) =>
                setEditingLocker({
                  ...editingLocker,
                  lockerNumber: e.target.value,
                })
              }
            />
            <input
              type="number"
              className="w-full border p-2 mb-3 rounded"
              value={editingLocker.basePrice || 0}
              onChange={(e) =>
                setEditingLocker({
                  ...editingLocker,
                  basePrice: parseFloat(e.target.value),
                })
              }
            />

            <div className="flex justify-between mt-4">
              <button
                onClick={() => setEditingLocker(null)}
                className="flex items-center gap-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded"
              >
                <XIcon size={16} /> Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
              >
                <SaveIcon size={16} /> Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSV Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Upload Lockers CSV</h2>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadFile(null);
                  setError("");
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon size={20} />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-3">
                Upload a CSV file to bulk create lockers. The CSV should have the following format:
              </p>
              <div className="bg-gray-50 p-3 rounded text-sm font-mono">
                Building,Floor,Locker Number<br/>
                Building A,1st Floor,A101<br/>
                Building A,1st Floor,A102<br/>
                Building B,2nd Floor,B201
              </div>
              <p className="mt-2 text-xs text-gray-500">
                <strong>Note:</strong> All lockers will be created with a default base price of $50.00 and will be active and online by default.
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select CSV File
              </label>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500"
              />
              {uploadFile && (
                <p className="text-sm text-green-600 mt-1">
                  Selected: {uploadFile.name}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadFile(null);
                  setError("");
                }}
                className="flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleCSVUpload}
                disabled={!uploadFile || uploading}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload CSV"}
              </button>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
                {error}
              </div>
            )}
          </div>
        </div>
      )}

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

export default AdminLockers;
