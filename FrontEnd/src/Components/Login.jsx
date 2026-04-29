import React, { useState, useEffect } from "react";
import { apiInstance } from "../utils/interceptor";

const Login = ({ role = "Admin" }) => {
  // State declarations
// Updated state declarations (keep existing ones, add these new ones)
const [isDarkMode, setIsDarkMode] = useState(false);
const [showPassword, setShowPassword] = useState(false);
const [loading, setLoading] = useState(false);
const [showForgotPassword, setShowForgotPassword] = useState(false);
const [otpSent, setOtpSent] = useState(false);
const [otp, setOtp] = useState(['', '', '', '', '', '']);
const [newPassword, setNewPassword] = useState('');
const [confirmPassword, setConfirmPassword] = useState('');
const [resetStep, setResetStep] = useState(1); // 1: email, 2: otp, 3: new password
const [resetToken, setResetToken] = useState(''); // Store reset token from API
const [showNewPassword, setShowNewPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);

// Form states
const [formData, setFormData] = useState({
  email: '',
  rollNumber: '',
  password: '',
  resetEmail: ''
});

const [errors, setErrors] = useState({});
const [apiError, setApiError] = useState('');

// Navigation function
const navigate = (path) => {
  console.log(`Navigation to: ${path}`);
  // Replace with your router navigation
  window.location.href = path;
};

// Theme toggle function
const toggleTheme = () => {
  setIsDarkMode(!isDarkMode);
};

// Handle input changes
const handleInputChange = (e) => {
  const { name, value } = e.target;
  setFormData(prev => ({
    ...prev,
    [name]: value
  }));
  
  // Clear error when user starts typing
  if (errors[name]) {
    setErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  }
};

// Form validation
const validateForm = () => {
  const newErrors = {};
  
  if (role === "Student") {
    if (!formData.rollNumber) newErrors.rollNumber = "Roll number is required";
  } else {
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email is invalid";
  }
  
  if (!formData.password) newErrors.password = "Password is required";
  else if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
  
  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

// Handle login form submission (keep existing)
const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateForm()) return;
  
  setLoading(true);
  setApiError('');
  
  try {
    if (role === "Student") {
      let data = await apiInstance.post('/school/studentlogin', {
        rollNumber: formData.rollNumber,
        studentName: formData.studentName,
        password: formData.password
      });
      
      let token = data.data.token;
      if (token) {
        
        localStorage.setItem('token', data.data.token);
        navigate("/StudentDashboard/");
      } 
    } else {
      let data = await apiInstance.post('/school/login', {
        email: formData.email,
        password: formData.password
      });
      if(data.data.restRecord && data.data.restRecord.role === 'admin'){
        localStorage.setItem('isSuperAdmin', true)
      }
      localStorage.setItem('token', data.data.token);
      navigate("/Dashboard/");
    }
  } catch (error) {
    setApiError(error?.response?.data?.message || "Login failed. Please try again.");
  } finally {
    setLoading(false);
  }
};

// UPDATED: Handle forgot password submission (step 1) - Send OTP
const handleForgotPassword = async (e) => {
  e.preventDefault();
  
  if (!formData.resetEmail) {
    setErrors({ resetEmail: "Email is required" });
    return;
  }
  
  if (!/\S+@\S+\.\S+/.test(formData.resetEmail)) {
    setErrors({ resetEmail: "Email is invalid" });
    return;
  }
  
  setLoading(true);
  setApiError('');
  
  try {
    // Call real API to send OTP
    const response = await apiInstance.post('/report/forgot-password', {
      email: formData.resetEmail,
      userType: role === "Student" ? 'student' : 'admin'
    });
    
    if (response.data.message) {
      setOtpSent(true);
      setResetStep(2);
      setErrors({});
      setApiError('');
      // Show success message
      alert(`OTP sent successfully to ${formData.resetEmail}`);
    }
  } catch (error) {
    console.error('Send OTP error:', error);
    if (error.response?.data?.error) {
      setApiError(error.response.data.error);
    } else {
      setApiError("Failed to send OTP. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};

// Handle OTP input changes (keep existing)
const handleOtpChange = (index, value) => {
  if (value.length <= 1 && /^\d*$/.test(value)) {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  }
};

// Handle OTP keyboard events (keep existing)
const handleOtpKeyDown = (index, e) => {
  if (e.key === 'Backspace' && !otp[index] && index > 0) {
    const prevInput = document.getElementById(`otp-${index - 1}`);
    if (prevInput) prevInput.focus();
  }
};

// UPDATED: Verify OTP function (step 2)
const verifyOtp = async () => {
  const otpString = otp.join('');
  if (otpString.length !== 6) {
    setApiError("Please enter complete OTP");
    return;
  }
  
  setLoading(true);
  setApiError('');
  
  try {
    // Call real API to verify OTP
    const response = await apiInstance.post('/report/verify-otp', {
      email: formData.resetEmail,
      otp: otpString
    });
    
    if (response.data.resetToken) {
      // Store the reset token for final password reset
      setResetToken(response.data.resetToken);
      setResetStep(3);
      setApiError('');
    }
  } catch (error) {
    console.error('Verify OTP error:', error);
    if (error.response?.data?.error) {
      setApiError(error.response.data.error);
    } else {
      setApiError("Invalid OTP. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};

// UPDATED: Handle password reset (step 3)
const handlePasswordReset = async (e) => {
  e.preventDefault();
  
  if (!newPassword || !confirmPassword) {
    setApiError("Please fill all fields");
    return;
  }
  
  if (newPassword.length < 6) {
    setApiError("Password must be at least 6 characters");
    return;
  }
  
  if (newPassword !== confirmPassword) {
    setApiError("Passwords do not match");
    return;
  }
  
  setLoading(true);
  setApiError('');
  
  try {
    // Call real API to reset password
    const response = await apiInstance.post('/report/reset-password', {
      resetToken: resetToken,
      newPassword: newPassword,
      confirmPassword: confirmPassword,
      userType: role === "Student" ? 'student' : 'admin'
    });
    
    if (response.data.message) {
      // Reset all states
      setShowForgotPassword(false);
      setResetStep(1);
      setOtp(['', '', '', '', '', '']);
      setNewPassword('');
      setConfirmPassword('');
      setResetToken('');
      setFormData(prev => ({ ...prev, resetEmail: '' }));
      setApiError('');
      setOtpSent(false);
      
      alert("Password reset successful! Please login with your new password.");
    }
  } catch (error) {
    console.error('Reset password error:', error);
    if (error.response?.data?.error) {
      setApiError(error.response.data.error);
    } else {
      setApiError("Failed to reset password. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};

// UPDATED: Resend OTP function
const resendOtp = async () => {
  setLoading(true);
  setApiError('');
  
  try {
    // Call real API to resend OTP
    const response = await apiInstance.post('/report/resend-otp', {
      email: formData.resetEmail,
      userType: role === "Student" ? 'student' : 'admin'
    });
    
    if (response.data.message) {
      // Clear current OTP inputs
      setOtp(['', '', '', '', '', '']);
      setApiError('');
      alert(`New OTP sent successfully to ${formData.resetEmail}`);
    }
  } catch (error) {
    console.error('Resend OTP error:', error);
    if (error.response?.data?.error) {
      setApiError(error.response.data.error);
    } else {
      setApiError("Failed to resend OTP. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <div className={`h-screen overflow-hidden transition-all duration-500 ${
      isDarkMode 
        ? 'bg-[#0a0a1a]' 
        : 'bg-[#f5f7ff]'
    }`}>
      {/* Theme Toggle */}
      <div className="absolute top-5 right-5 z-20">
        <button
          onClick={toggleTheme}
          className={`p-2.5 rounded-xl transition-all duration-300 hover:scale-110 backdrop-blur-xl ${
            isDarkMode 
              ? 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10' 
              : 'bg-white/60 text-gray-600 hover:bg-white/80 border border-gray-200/50 shadow-sm'
          }`}
        >
          {isDarkMode ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z" />
            </svg>
          )}
        </button>
      </div>

      <div className="flex h-screen">
        {/* Left Side - Premium Visual */}
        <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden">
          {/* Deep gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 via-purple-700 to-blue-800"></div>
          
          {/* Mesh gradient overlay */}
          <div className="absolute inset-0" style={{
            background: 'radial-gradient(circle at 20% 80%, rgba(120,80,255,0.4) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(80,120,255,0.3) 0%, transparent 50%)'
          }}></div>

          {/* Dot grid pattern */}
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }}></div>

          {/* Floating blobs */}
          <div className="absolute w-64 h-64 rounded-full bg-white/5 blur-xl -top-20 -left-20" style={{animation: 'float 8s ease-in-out infinite'}}></div>
          <div className="absolute w-48 h-48 rounded-full bg-white/5 blur-xl bottom-20 right-10" style={{animation: 'float 10s ease-in-out infinite reverse'}}></div>

          {/* Central Content */}
          <div className="relative z-10 flex flex-col items-center justify-center text-white p-8 w-full">
            <div className="text-center space-y-6 max-w-sm">
              {/* Logo */}
              <div className="w-16 h-16 bg-white/10 backdrop-blur-lg rounded-2xl flex items-center justify-center mx-auto border border-white/10" style={{animation: 'float 4s ease-in-out infinite'}}>
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" opacity="0.3"/>
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12v5.7c0 4.83-3.23 9.36-7 10.57-3.77-1.21-7-5.74-7-10.57V6.3l7-3.12z"/>
                </svg>
              </div>

              <div className="space-y-2">
                <h1 className="text-2xl font-bold tracking-tight">Smart Biometric Attendance</h1>
                <p className="text-sm text-white/50">
                  Next-generation attendance management system
                </p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-3 gap-3 pt-4">
                <div className="bg-white/[0.06] backdrop-blur-lg rounded-xl p-3 border border-white/[0.08]">
                  <p className="text-xl font-bold text-white">99.9%</p>
                  <p className="text-[10px] text-white/40 mt-0.5">Accuracy</p>
                </div>
                <div className="bg-white/[0.06] backdrop-blur-lg rounded-xl p-3 border border-white/[0.08]">
                  <p className="text-xl font-bold text-white">500+</p>
                  <p className="text-[10px] text-white/40 mt-0.5">Schools</p>
                </div>
                <div className="bg-white/[0.06] backdrop-blur-lg rounded-xl p-3 border border-white/[0.08]">
                  <p className="text-xl font-bold text-white">50K+</p>
                  <p className="text-[10px] text-white/40 mt-0.5">Daily Scans</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-[55%] flex items-center justify-center p-6 relative overflow-hidden">
          {/* Background blobs for right side */}
          <div className={`absolute w-96 h-96 rounded-full blur-[120px] -top-48 -right-48 ${
            isDarkMode ? 'bg-purple-900/20' : 'bg-purple-200/30'
          }`}></div>
          <div className={`absolute w-96 h-96 rounded-full blur-[120px] -bottom-48 -left-48 ${
            isDarkMode ? 'bg-blue-900/20' : 'bg-blue-200/30'
          }`}></div>

          <div className={`relative z-10 w-full max-w-md space-y-6 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>
            
            {!showForgotPassword ? (
              <>
                {/* Header */}
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-bold">
                    {role} Login
                  </h2>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    Welcome back! Please enter your details
                  </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  {role === "Student" ? (
                    <>
                      {/* Roll Number */}
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                         Application ID
                        </label>
                        <input
                          type="number"
                          name="rollNumber"
                          value={formData.rollNumber}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 ${
                            errors.rollNumber
                              ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                              : isDarkMode
                              ? 'border-gray-600 bg-gray-800/50 text-white focus:border-purple-400 focus:ring-purple-400/20'
                              : 'border-gray-200 bg-white focus:border-purple-400 focus:ring-purple-200'
                          }`}
                          placeholder="Enter your Application ID"
                        />
                        {errors.rollNumber && (
                          <p className="text-red-500 text-sm mt-1">{errors.rollNumber}</p>
                        )}
                      </div>

                      
                    </>
                  ) : (
                    /* Email for Admin */
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 ${
                          errors.email
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                            : isDarkMode
                            ? 'border-gray-600 bg-gray-800/50 text-white focus:border-purple-400 focus:ring-purple-400/20'
                            : 'border-gray-200 bg-white focus:border-purple-400 focus:ring-purple-200'
                        }`}
                        placeholder="Enter your email"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                      )}
                    </div>
                  )}

                  {/* Password */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 pr-12 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 ${
                          errors.password
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                            : isDarkMode
                            ? 'border-gray-600 bg-gray-800/50 text-white focus:border-purple-400 focus:ring-purple-400/20'
                            : 'border-gray-200 bg-white focus:border-purple-400 focus:ring-purple-200'
                        }`}
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                          isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        {showPassword ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                    )}
                  </div>

                  {/* Remember Me & Forgot Password */}
                  <div className="flex items-center justify-between">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500 focus:ring-2"
                      />
                      <span className={`ml-2 text-sm ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        Remember me
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-sm text-purple-600 hover:text-purple-500 font-medium"
                    >
                      Forgot password?
                    </button>
                  </div>

                  {/* API Error */}
                  {apiError && (
                    <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                      {apiError}
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Signing In...
                      </div>
                    ) : (
                      "Sign In"
                    )}
                  </button>

                  {/* Sign Up Link for Admin */}
                  {role === "Admin" && (
                    <div className="text-center">
                      <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        Don't have an account?{' '}
                        <a href="/Adminregister" className="text-purple-600 hover:text-purple-500 font-medium">
                          Sign up
                        </a>
                      </span>
                    </div>
                  )}
                </form>
              </>
            ) : (
              /* Forgot Password Flow */
              <div className="space-y-6">
                {/* Back Button */}
                <button
                  onClick={() => {
                    setShowForgotPassword(false);
                    setResetStep(1);
                    setApiError('');
                    setOtp(['', '', '', '', '', '']);
                    setNewPassword('');
                    setConfirmPassword('');
                  }}
                  className={`flex items-center text-sm font-medium ${
                    isDarkMode ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'
                  }`}
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to login
                </button>

                {/* Step 1: Enter Email */}
                {resetStep === 1 && (
                  <>
                    <div className="text-center space-y-2">
                      <h2 className="text-3xl font-bold">Forgot Password</h2>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        Enter your email to receive a verification code
                      </p>
                    </div>

                    <form onSubmit={handleForgotPassword} className="space-y-6">
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Email Address
                        </label>
                        <input
                          type="email"
                          name="resetEmail"
                          value={formData.resetEmail}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 ${
                            errors.resetEmail
                              ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                              : isDarkMode
                              ? 'border-gray-600 bg-gray-800/50 text-white focus:border-purple-400 focus:ring-purple-400/20'
                              : 'border-gray-200 bg-white focus:border-purple-400 focus:ring-purple-200'
                          }`}
                          placeholder="Enter your email"
                        />
                        {errors.resetEmail && (
                          <p className="text-red-500 text-sm mt-1">{errors.resetEmail}</p>
                        )}
                      </div>

                      {apiError && (
                        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                          {apiError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                      >
                        {loading ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Sending OTP...
                          </div>
                        ) : (
                          "Send Verification Code"
                        )}
                      </button>
                    </form>
                  </>
                )}

                {/* Step 2: Enter OTP */}
                {resetStep === 2 && (
                  <>
                    <div className="text-center space-y-2">
                      <h2 className="text-3xl font-bold">Verify OTP</h2>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        Enter the 6-digit code sent to {formData.resetEmail}
                      </p>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Verification Code
                        </label>
                        <div className="flex justify-center space-x-2">
                          {otp.map((digit, index) => (
                            <input
                              key={index}
                              id={`otp-${index}`}
                              type="text"
                              maxLength={1}
                              value={digit}
                              onChange={(e) => handleOtpChange(index, e.target.value)}
                              onKeyDown={(e) => handleOtpKeyDown(index, e)}
                              className={`w-12 h-12 text-center text-xl rounded-xl border-2 focus:outline-none focus:ring-2 transition-all ${
                                isDarkMode
                                  ? 'bg-gray-800/50 border-gray-600 text-white focus:border-purple-400 focus:ring-purple-400/20'
                                  : 'bg-white border-gray-200 text-gray-900 focus:border-purple-400 focus:ring-purple-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {apiError && (
                        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                          {apiError}
                        </div>
                      )}

                      <button
                        onClick={verifyOtp}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                      >
                        {loading ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Verifying...
                          </div>
                        ) : (
                          "Verify Code"
                        )}
                      </button>

                      <div className="text-center">
                        <button
                          onClick={resendOtp}
                          disabled={loading}
                          className={`text-sm font-medium ${
                            isDarkMode ? 'text-purple-400 hover:text-purple-300' : 'text-purple-600 hover:text-purple-500'
                          } disabled:opacity-50`}
                        >
                          Didn't receive code? Resend OTP
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {/* Step 3: Reset Password */}
                {resetStep === 3 && (
                  <>
                    <div className="text-center space-y-2">
                      <h2 className="text-3xl font-bold">Reset Password</h2>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        Create a new password for {formData.resetEmail}
                      </p>
                    </div>

                    <form onSubmit={handlePasswordReset} className="space-y-6">
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          New Password
                        </label>
                        <div className="relative">
                          <input
                            type={showNewPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className={`w-full px-4 py-3 pr-12 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 ${
                              isDarkMode
                                ? 'border-gray-600 bg-gray-800/50 text-white focus:border-purple-400 focus:ring-purple-400/20'
                                : 'border-gray-200 bg-white focus:border-purple-400 focus:ring-purple-200'
                            }`}
                            placeholder="Enter new password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                              isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                            }`}
                          >
                            {showNewPassword ? (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Confirm Password
                        </label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className={`w-full px-4 py-3 pr-12 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-4 ${
                              isDarkMode
                                ? 'border-gray-600 bg-gray-800/50 text-white focus:border-purple-400 focus:ring-purple-400/20'
                                : 'border-gray-200 bg-white focus:border-purple-400 focus:ring-purple-200'
                            }`}
                            placeholder="Confirm your password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                              isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                            }`}
                          >
                            {showConfirmPassword ? (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>

                      {apiError && (
                        <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                          {apiError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                      >
                        {loading ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Resetting Password...
                          </div>
                        ) : (
                          "Reset Password"
                        )}
                      </button>
                    </form>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;