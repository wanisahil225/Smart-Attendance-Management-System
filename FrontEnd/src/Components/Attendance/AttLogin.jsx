import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from 'axios';
import { useNavigate } from "react-router-dom";
import { FaUserShield, FaFingerprint, FaEye, FaEyeSlash } from 'react-icons/fa';

const AttendanceLogin = () => {
  const navigate = useNavigate();
  const [apiError, setApiError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isDarkMode] = useState(true); // Attendance login typically uses dark mode

  const formik = useFormik({
    initialValues: {
      username: "",
      password: "",
    },
    validationSchema: Yup.object({
      username: Yup.string().required("Username is required"),
      password: Yup.string().required("Password is required"),
    }),
    onSubmit: async (values) => {
      setApiError(null);
      setIsLoading(true);
      try {
        const response = await axios.post(
          "http://localhost:5000/School/AttendaceLogin", 
          values
        );
        localStorage.setItem('attendanceToken', response.data.token);
        navigate("/attendance");
      } catch (error) {
        setApiError(error.response?.data?.message || "Authentication failed. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
  });

  return (
    <div className={`min-h-screen flex items-center justify-center transition-all duration-500 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900' 
        : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'
    }`}>
      <div className={`relative rounded-2xl p-8 backdrop-blur-md shadow-2xl w-full max-w-md mx-4 ${
        isDarkMode 
          ? 'bg-gray-800/70 border border-gray-700' 
          : 'bg-white/80 border border-gray-200'
      }`}>
        {/* Security Shield Icon */}
        <div className="absolute -top-10 left-1/2 transform -translate-x-1/2">
          <div className={`p-4 rounded-full ${
            isDarkMode 
              ? 'bg-indigo-900/50 text-purple-400' 
              : 'bg-purple-100 text-purple-600'
          }`}>
            <FaUserShield size={36} />
          </div>
        </div>
        
        <h1 className={`text-3xl font-bold text-center mb-2 ${
          isDarkMode ? 'text-purple-300' : 'text-purple-600'
        }`}>
          Attendance Login
        </h1>
        <p className={`text-center mb-8 ${
          isDarkMode ? 'text-gray-400' : 'text-gray-600'
        }`}>
          Secure biometric system access
        </p>
        
        <form onSubmit={formik.handleSubmit} className="space-y-6">
          {/* Username Field */}
          <div>
            <label className={`block mb-3 font-medium ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Username
            </label>
            <div className={`flex items-center border rounded-xl px-4 py-3 ${
              formik.touched.username && formik.errors.username 
                ? 'border-red-500' 
                : isDarkMode 
                  ? 'border-gray-600' 
                  : 'border-gray-300'
            }`}>
              <FaUserShield className={`mr-3 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                className={`w-full bg-transparent focus:outline-none ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-800'
                }`}
                type="text"
                name="username"
                placeholder="Enter your username"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.username}
              />
            </div>
            {formik.touched.username && formik.errors.username && (
              <div className="text-red-500 mt-2 ml-1">{formik.errors.username}</div>
            )}
          </div>
          
          {/* Password Field */}
          <div>
            <label className={`block mb-3 font-medium ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Password
            </label>
            <div className={`flex items-center border rounded-xl px-4 py-3 ${
              formik.touched.password && formik.errors.password 
                ? 'border-red-500' 
                : isDarkMode 
                  ? 'border-gray-600' 
                  : 'border-gray-300'
            }`}>
              <FaFingerprint className={`mr-3 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                className={`w-full bg-transparent focus:outline-none ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-800'
                }`}
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`ml-3 ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {formik.touched.password && formik.errors.password && (
              <div className="text-red-500 mt-2 ml-1">{formik.errors.password}</div>
            )}
          </div>
          
          {/* Error Message */}
          {apiError && (
            <div className={`p-3 rounded-xl ${
              isDarkMode 
                ? 'bg-red-900/50 border border-red-700' 
                : 'bg-red-100 border border-red-300'
            }`}>
              <div className="flex items-center">
                <FaFingerprint className="mr-2 text-red-500" />
                <span className="font-medium">{apiError}</span>
              </div>
            </div>
          )}
          
          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 px-6 rounded-xl font-bold transition-all ${
              isLoading 
                ? 'opacity-70 cursor-not-allowed' 
                : 'hover:scale-[1.02] hover:shadow-lg'
            } ${
              isDarkMode 
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white' 
                : 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white'
            }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Authenticating...
              </div>
            ) : (
              "Access System"
            )}
          </button>
        </form>
        
        {/* Security Notice */}
        <div className={`mt-8 text-center text-sm p-3 rounded-xl ${
          isDarkMode 
            ? 'bg-gray-900/50 border border-gray-700' 
            : 'bg-gray-100 border border-gray-200'
        }`}>
          <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
            <span className="font-bold">Security Notice:</span> This terminal provides access to biometric systems. 
            Unauthorized use is prohibited.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AttendanceLogin;