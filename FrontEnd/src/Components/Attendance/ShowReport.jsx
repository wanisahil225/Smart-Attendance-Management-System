import React from "react";
import moment from "moment";
import { FaCheckCircle, FaSignInAlt, FaSignOutAlt, FaTimes, FaClock, FaBook } from 'react-icons/fa';

const ShowReport = ({ report, message, close, isDarkMode }) => {
  const isCheckout = message?.toLowerCase().includes("checkout");
  const isAlreadyCompleted = message?.toLowerCase().includes("already");

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm">
      <div className={`w-full max-w-md p-8 rounded-2xl relative shadow-2xl ${
        isDarkMode 
          ? 'bg-gray-800/90 border border-gray-700 text-gray-200' 
          : 'bg-white/90 border border-gray-200 text-gray-800'
      }`}>
        <button
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
            isDarkMode 
              ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50' 
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
          }`}
          onClick={() => close()}
        >
          <FaTimes className="h-5 w-5" />
        </button>

        {/* Header with icon */}
        <div className="text-center mb-8">
          <div className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center ${
            isCheckout 
              ? isDarkMode ? 'bg-blue-900/50' : 'bg-blue-100'
              : isAlreadyCompleted
                ? isDarkMode ? 'bg-yellow-900/50' : 'bg-yellow-100'
                : isDarkMode ? 'bg-green-900/50' : 'bg-green-100'
          }`}>
            {isCheckout ? (
              <FaSignOutAlt className="h-8 w-8 text-blue-500" />
            ) : isAlreadyCompleted ? (
              <FaCheckCircle className="h-8 w-8 text-yellow-500" />
            ) : (
              <FaSignInAlt className="h-8 w-8 text-green-500" />
            )}
          </div>
          <h1 className="font-bold text-2xl">{message || "Attendance Marked"}</h1>
        </div>

        <div className="space-y-4 mb-8">
          {/* Student Name */}
          {report?.studentName && (
            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-gray-900/50' : 'bg-gray-50'
            }`}>
              <p className="text-sm font-medium opacity-70 mb-1">Student Name</p>
              <p className="text-lg font-semibold">{report.studentName}</p>
            </div>
          )}

          {/* Period and Subject */}
          {report?.period && (
            <div className={`p-4 rounded-xl flex items-center gap-3 ${
              isDarkMode ? 'bg-gray-900/50' : 'bg-gray-50'
            }`}>
              <FaBook className={`text-lg ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`} />
              <div>
                <p className="text-sm font-medium opacity-70 mb-1">Period {report.period}</p>
                <p className="text-lg font-semibold">{report.subject || `Period ${report.period}`}</p>
              </div>
            </div>
          )}
          
          {/* Check-in Time */}
          {report?.InTime && (
            <div className={`p-4 rounded-xl flex items-center gap-3 ${
              isDarkMode ? 'bg-gray-900/50' : 'bg-gray-50'
            }`}>
              <FaClock className={`text-lg ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
              <div>
                <p className="text-sm font-medium opacity-70 mb-1">Check-in Time</p>
                <p className="text-lg font-semibold">
                  {moment(report.InTime).format("h:mm:ss a")}
                </p>
              </div>
            </div>
          )}
          
          {/* Check-out Time */}
          {report?.outTime && (
            <div className={`p-4 rounded-xl flex items-center gap-3 ${
              isDarkMode ? 'bg-gray-900/50' : 'bg-gray-50'
            }`}>
              <FaClock className={`text-lg ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              <div>
                <p className="text-sm font-medium opacity-70 mb-1">Check-out Time</p>
                <p className="text-lg font-semibold">
                  {moment(report.outTime).format("h:mm:ss a")}
                </p>
              </div>
            </div>
          )}
        </div>

        <button 
          className={`w-full py-3 px-6 rounded-xl font-bold transition-all hover:scale-105 ${
            isDarkMode 
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg' 
              : 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:shadow-lg'
          }`}
          onClick={close}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default ShowReport;