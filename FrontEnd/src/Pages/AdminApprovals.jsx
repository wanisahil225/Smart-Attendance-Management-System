// src/pages/AdminApprovals.jsx
import axios from "axios";
import React, { useEffect, useState } from "react";
import moment from "moment";
import { apiInstance } from "../utils/interceptor";

const AdminApprovals = () => {
  const [data, setData] = useState([]);
  const [refresh, setRefresh] = useState(0);
  
  useEffect(() => {
    apiInstance.get("/report/pending")
      .then((res) => setData(res.data))
      .catch((error) => {
        console.error("Error fetching pending admins:", error);
        setData([]);
      });
  }, [refresh]);

  const handleApprove = (id) => {
    if (window.confirm("Are you sure you want to approve this admin?")) {
      apiInstance.put(`/report/${id}/approve`)
        .then(() => {
          alert("Admin approved successfully!");
          setRefresh(prev => prev + 1);
        })
        .catch((error) => {
          console.error("Approval error:", error);
          alert("Failed to approve admin");
        });
    }
  };

  const handleReject = (id) => {
    if (window.confirm("Are you sure you want to reject this admin?")) {
      apiInstance.delete(`/report/${id}/reject`)
        .then(() => {
          alert("Admin rejected successfully!");
          setRefresh(prev => prev + 1);
        })
        .catch((error) => {
          console.error("Rejection error:", error);
          alert("Failed to reject admin");
        });
    }
  };

  return (
    <div className="container mx-auto my-8 p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Approval Requests</h1>
      
      {data.length === 0 ? (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="text-blue-700">No pending admin requests</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg shadow">
          <table className="min-w-full bg-white">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="py-3 px-4 text-left">Full Name</th>
                <th className="py-3 px-4 text-left">Email</th>
                <th className="py-3 px-4 text-left">Request Date</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.map((admin) => (
                <tr 
                  key={admin.id} 
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4">{admin.fullName}</td>
                  <td className="py-3 px-4">{admin.username}</td>
                  <td className="py-3 px-4">
                    {moment(admin.createdAt).format("MMM D, YYYY h:mm A")}
                  </td>
                  <td className="py-3 px-4 flex justify-center space-x-3">
                    <button
                      onClick={() => handleApprove(admin.id)}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(admin.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      Reject
                    </button>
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

export default AdminApprovals;