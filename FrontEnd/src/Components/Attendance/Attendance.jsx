import React, { useEffect, useState } from 'react';
import axios from 'axios';
import SuccessModal from '../SuccessModal';
import ShowReport from './ShowReport';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import { FaFingerprint, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const Attendance = () => {
  const navigate = useNavigate();
  const [number, setNumber] = useState("");
  const [apiError, setApiError] = useState(null);
  const [apiSuccess, setapiSuccess] = useState({ show: false, report: null, message: "" });
  const [dateNow, setDateNow] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode] = useState(true);
  const [fadeEffect, setFadeEffect] = useState(false);
  const [foundStudent, setFoundStudent] = useState(null);

  const close = () => {
    setapiSuccess({ show: false, report: null, message: "" });
    setNumber("");
    setFoundStudent(null);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setDateNow(new Date());
      setFadeEffect(true);
      setTimeout(() => setFadeEffect(false), 500);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleNumberChange = (e) => {
    const inputNumber = e.target.value;
    const formattedNumber = inputNumber.replace(/[^0-9]/g, "").substring(0, 6);
    setNumber(formattedNumber);
    setFoundStudent(null);
  };

  const markAttendance = async () => {
    try {
      setApiError(null);
      setIsLoading(true);
      const token = localStorage.getItem("attendanceToken");

      // Get student data
      const studentResponse = await axios.get(
        `http://localhost:5000/School/attendance/${number}`,
        { headers: { token } }
      );

      const { id, isoTemplate, studentName, parentage, aadhaarNumber } = studentResponse.data.student;
      const fullName = `${studentName || ''} ${parentage || ''}`.trim();
      setFoundStudent({ name: fullName, regNo: aadhaarNumber });

      // Simulate fingerprint scanning UI
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Fingerprint verification
      const fingerPrintResponse = await axios.post(
        `https://localhost:8003/mfs100/match`,
        {
          BioType: "FMR",
          Quality: 60,
          TimeOut: 10,
          GalleryTemplate: isoTemplate,
        }
      );

      const data = fingerPrintResponse.data;
      if (data && data?.Status) {
        // Mark attendance
        const attendanceResponse = await axios.post(
          `http://localhost:5000/School/markAttendance/${id}`,
          {},
          { headers: { token } }
        );

        setapiSuccess({
          show: true,
          report: attendanceResponse.data.attendance,
          message: attendanceResponse.data.message,
        });
      } else {
        setApiError("Fingerprint verification failed");
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        navigate("/AttendanceLogin");
      }
      setApiError(error.response?.data?.message || 'Verification error. Please try again.');
      setTimeout(() => {
        setApiError(null);
      }, 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (number.length !== 6) {
      setApiError("Please enter a valid 6-digit number");
      return;
    }
    markAttendance();
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center transition-all duration-500 ${isDarkMode
        ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900 text-gray-200'
        : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 text-gray-800'
      }`}>
      {/* Terminal Header */}
      <div className={`w-full max-w-3xl rounded-t-2xl p-4 backdrop-blur-md ${isDarkMode
          ? 'bg-gray-800/70 border-b border-gray-700'
          : 'bg-white/80 border-b border-gray-200'
        }`}>
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Biometric Attendance System</h1>
          <div className={`text-right font-bold text-lg ${fadeEffect ? 'animate-pulse' : ''}`}>
            {moment(dateNow).format("MMMM Do YYYY")}
            <br />
            {moment(dateNow).format("h:mm:ss a")}
          </div>
        </div>
      </div>

      {/* Terminal Body */}
      <div className={`w-full max-w-3xl rounded-b-2xl p-8 backdrop-blur-md shadow-2xl ${isDarkMode
          ? 'bg-gray-800/70 border border-gray-700'
          : 'bg-white/80 border border-gray-200'
        }`}>
        <div className="flex flex-col items-center">
          {/* Fingerprint Scanner Visualization */}
          <div className={`relative w-48 h-48 rounded-full flex items-center justify-center mb-8 ${isLoading
              ? 'animate-pulse'
              : 'border-4 border-dashed'
            } ${isDarkMode
              ? isLoading ? 'border-purple-500' : 'border-purple-400'
              : isLoading ? 'border-purple-600' : 'border-purple-500'
            }`}>
            <div className={`absolute inset-0 rounded-full ${isLoading
                ? 'bg-purple-500/20 animate-ping'
                : ''
              }`}></div>
            <FaFingerprint className={`text-6xl ${isDarkMode
                ? 'text-purple-400'
                : 'text-purple-600'
              }`} />
          </div>

          {/* Student Name Display */}
          {foundStudent && (
            <div className={`mb-6 px-6 py-3 rounded-xl text-center ${isDarkMode
                ? 'bg-green-900/30 border border-green-700 text-green-300'
                : 'bg-green-100 border border-green-300 text-green-800'
              }`}>
              <p className="text-sm opacity-70">Student Found</p>
              <p className="text-xl font-bold">{foundStudent.name}</p>
              <p className={`text-sm mt-1 font-mono ${isDarkMode ? 'text-green-400' : 'text-green-700'}`}>
                Reg. No: {foundStudent.regNo}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="w-full max-w-md">
            <div className="mb-6">
              <label htmlFor="studentId" className="block mb-2 text-lg font-medium">
                Enter Student ID
              </label>
              <input
                type="number"
                id="studentId"
                value={number}
                onChange={handleNumberChange}
                placeholder="Enter 6-digit ID"
                className={`w-full p-4 text-lg rounded-xl focus:outline-none focus:ring-4 ${apiError
                    ? 'border-2 border-red-500 focus:ring-red-500/30'
                    : isDarkMode
                      ? 'bg-gray-900/50 border border-gray-700 focus:border-purple-500 focus:ring-purple-500/30'
                      : 'bg-white border border-gray-300 focus:border-purple-500 focus:ring-purple-200'
                  }`}
                disabled={isLoading}
              />
            </div>

            {apiError && (
              <div className={`flex items-center p-3 mb-4 rounded-xl ${isDarkMode
                  ? 'bg-red-900/50 border border-red-700'
                  : 'bg-red-100 border border-red-300'
                }`}>
                <FaExclamationTriangle className="text-red-500 mr-2" />
                <span className="font-medium">{apiError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || number.length !== 6}
              className={`w-full py-4 px-6 text-lg rounded-xl font-bold transition-all flex items-center justify-center ${isLoading || number.length !== 6
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:scale-105 hover:shadow-lg'
                } ${isDarkMode
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                  : 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white'
                }`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Verifying...
                </>
              ) : (
                <>
                  <FaFingerprint className="mr-3" />
                  Verify Identity
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-gray-400">
            <p>Place your finger on the scanner after entering ID</p>
            <p className="text-sm mt-2">System will automatically detect your fingerprint</p>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      {apiSuccess.show && (
        <SuccessModal isDarkMode={isDarkMode}>
          <ShowReport
            report={apiSuccess.report || {}}
            message={apiSuccess.message}
            close={close}
            isDarkMode={isDarkMode}
          />
        </SuccessModal>
      )}

      {/* System Status Bar */}
      <div className={`fixed bottom-0 w-full p-3 text-center ${isDarkMode
          ? 'bg-gray-900/80 text-green-400'
          : 'bg-gray-100/80 text-green-600'
        }`}>
        <div className="flex items-center justify-center">
          <FaCheckCircle className="mr-2" />
          <span>System Online | Ready for Verification</span>
        </div>
      </div>
    </div>
  );
};

export default Attendance;