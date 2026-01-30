// src/pages/AdminManagement.jsx
import axios from "axios";
import React, { useEffect, useState } from "react";
import moment from "moment";
import { apiInstance } from "../utils/interceptor";

const AdminManagement = () => {
  const [data, setData] = useState([]);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    setLoading(true);
    apiInstance.get("/report/admin/active")
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching active admins:", error);
        setData([]);
        setLoading(false);
      });
  }, [refresh]);

  const handleDeactivate = (id, fullName) => {
    if (window.confirm(`Are you sure you want to deactivate ${fullName}?`)) {
      apiInstance.put(`/report/admin/${id}/deactivate`)
        .then(() => {
          alert("Admin deactivated successfully!");
          setRefresh(prev => prev + 1);
        })
        .catch((error) => {
          console.error("Deactivation error:", error);
          alert("Failed to deactivate admin");
        });
    }
  };

  const handleReactivate = (id, fullName) => {
    if (window.confirm(`Are you sure you want to reactivate ${fullName}?`)) {
      apiInstance.put(`/report/admin/${id}/reactivate`)
        .then(() => {
          alert("Admin reactivated successfully!");
          setRefresh(prev => prev + 1);
        })
        .catch((error) => {
          console.error("Reactivation error:", error);
          alert("Failed to reactivate admin");
        });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto my-8 p-4">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto my-8 p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Management</h1>
      
      {data.length === 0 ? (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="text-blue-700">No active admins found</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg shadow">
          <table className="min-w-full bg-white">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="py-3 px-4 text-left">Full Name</th>
                <th className="py-3 px-4 text-left">Email</th>
                <th className="py-3 px-4 text-left">Subject</th>
                <th className="py-3 px-4 text-left">Approved Date</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.map((admin) => (
                <tr 
                  key={admin.id} 
                  className={`hover:bg-gray-50 transition-colors ${
                    admin.isDeactivated ? 'bg-red-50' : ''
                  }`}
                >
                  <td className="py-3 px-4 font-medium">{admin.fullName}</td>
                  <td className="py-3 px-4">{admin.username}</td>
                  <td className="py-3 px-4">
                    {admin.subject || <span className="text-gray-400">N/A</span>}
                  </td>
                  <td className="py-3 px-4">
                    {moment(admin.createdAt).format("MMM D, YYYY h:mm A")}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      admin.isDeactivated 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {admin.isDeactivated ? 'Deactivated' : 'Active'}
                    </span>
                    {admin.isDeactivated && admin.deactivatedAt && (
                      <div className="text-xs text-gray-500 mt-1">
                        Deactivated: {moment(admin.deactivatedAt).format("MMM D, YYYY")}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 flex justify-center space-x-3">
                    {admin.isDeactivated ? (
                      <button
                        onClick={() => handleReactivate(admin.id, admin.fullName)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                        </svg>
                        Reactivate
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDeactivate(admin.id, admin.fullName)}
                        className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
                        </svg>
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminManagement;