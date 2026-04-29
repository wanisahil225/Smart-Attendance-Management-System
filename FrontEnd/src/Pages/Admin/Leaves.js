// src/pages/AdminLeavesDashboard.jsx
import axios from "axios";
import React, { useEffect, useState } from "react";
import moment from "moment";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { apiInstance } from "../../utils/interceptor";

const Leaves = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [approvedLeaves, setApprovedLeaves] = useState([]);
  const [refresh, setRefresh] = useState(0);
  const [dateRange, setDateRange] = useState([new Date(), new Date()]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch classes on mount
  useEffect(() => {
    apiInstance.get("/leave/classes")
      .then(res => setClasses(res.data))
      .catch(err => console.error("Error fetching classes:", err));
  }, []);

  // Fetch pending leaves
  useEffect(() => {
    if (activeTab === "pending") {
      setLoading(true);
      apiInstance.get("/leave/admin")
        .then(res => {
          setPendingLeaves(res.data);
          setLoading(false);
        })
        .catch(error => {
          console.error("Error fetching pending leaves:", error);
          setPendingLeaves([]);
          setLoading(false);
        });
    }
  }, [activeTab, refresh]);

  // Fetch approved leaves
  useEffect(() => {
    if (activeTab === "approved") {
      setLoading(true);
      const [start, end] = dateRange;
      
      const params = {
        startDate: moment(start).format("YYYY-MM-DD"),
        endDate: moment(end).format("YYYY-MM-DD"),
        classId: selectedClass
      };

      apiInstance.get("/leave/admin/approved", { params })
        .then(res => {
          setApprovedLeaves(res.data);
          setLoading(false);
        })
        .catch(error => {
          console.error("Error fetching approved leaves:", error);
          setApprovedLeaves([]);
          setLoading(false);
        });
    }
  }, [activeTab, dateRange, selectedClass, refresh]);

  const handleLeaveAction = (id, status) => {
    if (window.confirm(`Are you sure you want to change status to ${status}?`)) {
      apiInstance.put(`/leave/${id}/approve`, { status })
        .then(() => setRefresh(prev => prev + 1))
        .catch(error => console.error("Error updating leave:", error));
    }
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setDateRange([date, date]);
  };

  const handleClassChange = (e) => {
    setSelectedClass(e.target.value);
  };

  const formatDate = (date) => {
    return moment(date).format("MMM D, YYYY");
  };

  const formatTime = (date) => {
    return moment(date).format("h:mm A");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-gray-800">Leave Management</h1>
          
          <div className="flex space-x-2 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab("pending")}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeTab === "pending"
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
              }`}
            >
              Pending Leaves
            </button>
            <button
              onClick={() => setActiveTab("approved")}
              className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeTab === "approved"
                  ? "bg-green-600 text-white shadow-md"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
              }`}
            >
              Approved Leaves
            </button>
          </div>
        </div>

        {activeTab === "pending" ? (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {loading ? (
              <div className="flex flex-col justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Loading pending leaves...</p>
              </div>
            ) : pendingLeaves.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No pending leave requests</h3>
                <p className="text-gray-500">All leave requests have been processed.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Student
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Class
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Leave Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reason
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Requested At
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pendingLeaves.map((leave) => (
                      <tr key={leave.id} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 font-medium text-sm">
                                {(leave.student?.studentName || 'S').charAt(0)}
                              </span>
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">
                                {[leave.student?.studentName, leave.student?.parentage].filter(Boolean).join(' ') || 'Unknown Student'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {leave.student?.class || 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>
                            <div className="font-medium">{formatDate(leave.startDate)}</div>
                            <div className="text-xs text-gray-500">{formatTime(leave.startDate)}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs">
                            <p className="line-clamp-2">{leave.reason || 'No reason provided'}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>
                            <div className="font-medium">{formatDate(leave.createdAt)}</div>
                            <div className="text-xs text-gray-500">{formatTime(leave.createdAt)}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          {leave.status == 'approved' ? <h1> Approved</h1> : 
                          <div className="flex justify-center space-x-2">
                            <button
                              onClick={() => handleLeaveAction(leave.id, "approved")}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleLeaveAction(leave.id, "rejected")}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
                            >
                              Reject
                            </button>
                          </div>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Calendar Card */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Calendar</h2>
                <div className="calendar-container">
                  <Calendar
                    onChange={handleDateChange}
                    value={selectedDate}
                    className="border-0 w-full rounded-lg"
                    tileClassName={({ date, view }) => {
                      if (view === 'month') {
                        const hasLeave = approvedLeaves.some(leave => 
                          moment(leave.startDate).isSame(date, 'day')
                        );
                        return hasLeave ? 'bg-green-100 text-green-800 font-medium' : '';
                      }
                      return '';
                    }}
                  />
                </div>
              </div>
              
              {/* Filters Card */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Filters</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date Range
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      <input
                        type="date"
                        value={moment(dateRange[0]).format("YYYY-MM-DD")}
                        onChange={e => setDateRange([new Date(e.target.value), dateRange[1]])}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="Start date"
                      />
                      <input
                        type="date"
                        value={moment(dateRange[1]).format("YYYY-MM-DD")}
                        onChange={e => setDateRange([dateRange[0], new Date(e.target.value)])}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        placeholder="End date"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Filter by Class
                    </label>
                    <select
                      value={selectedClass}
                      onChange={handleClassChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    >
                      <option value="">All Classes</option>
                      {classes.map((className, index) => (
                        <option key={index} value={className}>
                          {className}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              
              {/* Stats Card */}
              <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-xl p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-8 w-8 rounded-md bg-blue-500 text-white">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-700">
                      <span className="text-2xl font-bold text-blue-600">{approvedLeaves.length}</span> approved leaves
                    </div>
                    <div className="text-sm text-gray-600">
                      {selectedClass ? `in class ${selectedClass}` : "across all classes"}
                      <br />
                      {dateRange[0].toDateString() !== dateRange[1].toDateString()
                        ? `${formatDate(dateRange[0])} - ${formatDate(dateRange[1])}`
                        : `on ${formatDate(dateRange[0])}`}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Main Content */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-lg overflow-hidden">
              {loading ? (
                <div className="flex flex-col justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent"></div>
                  <p className="mt-4 text-gray-600">Loading approved leaves...</p>
                </div>
              ) : approvedLeaves.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="text-gray-400 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No approved leaves found</h3>
                  <p className="text-gray-500">Try adjusting your filters or date range to see more results.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Student
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Class
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Leave Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Reason
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Approved At
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {approvedLeaves.map((leave) => (
                        <tr key={leave.id} className="hover:bg-gray-50 transition-colors duration-150">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                                <span className="text-green-600 font-medium text-sm">
                                  {leave.student?.studentName?.charAt(0) || 'S'}
                                </span>
                              </div>
                              <div className="ml-3">
                                <div className="text-sm font-medium text-gray-900">
                                  {[leave.student?.studentName, leave.student?.parentage].filter(Boolean).join(' ') || 'Unknown Student'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              {leave.student?.class || 'N/A'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div>
                              <div className="font-medium">{formatDate(leave.startDate)}</div>
                              <div className="text-xs text-gray-500">{formatTime(leave.startDate)}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs">
                              <p className="line-clamp-2">{leave.reason || 'No reason provided'}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div>
                              <div className="font-medium">{formatDate(leave.updatedAt)}</div>
                              <div className="text-xs text-gray-500">{formatTime(leave.updatedAt)}</div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      <style>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .calendar-container .react-calendar {
          border: none !important;
          border-radius: 0.5rem;
        }
        
        .calendar-container .react-calendar__tile {
          border-radius: 0.375rem;
          transition: all 0.2s ease;
        }
        
        .calendar-container .react-calendar__tile:hover {
          background-color: #f3f4f6;
        }
        
        .calendar-container .react-calendar__tile--active {
          background-color: #3b82f6 !important;
          color: white !important;
        }
      `}</style>
    </div>
  );
};

export default Leaves;