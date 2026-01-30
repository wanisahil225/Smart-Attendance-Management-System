import React, { useState, useEffect } from "react";

const Homepage = () => {
  const navigate = (path) => {
    console.log(`Navigation to: ${path}`);
    // In actual implementation, replace with your router navigation
    window.location.href = path;
  };
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleUserTypeSelection = async (userType) => {
    setIsLoading(true);
    
    // Simulate loading for smooth UX
    setTimeout(() => {
      if (userType === 'admin') {
        navigate("/adminLogin");
      } else if (userType === 'student') {
        navigate("/studentLogin");
      }
      setIsLoading(false);
    }, 1000);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900' 
        : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50'
    }`}>
      {/* Theme Toggle Button */}
      <div className="absolute top-6 right-6 z-10">
        <button
          onClick={toggleTheme}
          className={`p-3 rounded-full transition-all duration-300 hover:scale-110 ${
            isDarkMode 
              ? 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20' 
              : 'bg-black/10 backdrop-blur-md text-gray-700 hover:bg-black/20'
          }`}
        >
          {isDarkMode ? (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z" />
            </svg>
          )}
        </button>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 flex flex-col items-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
              Redirecting...
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-center px-4 sm:px-6 lg:px-8 min-h-screen">
        <div className="max-w-7xl w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            {/* Left Column - Hero Content */}
            <div className="order-2 lg:order-1 text-center lg:text-left">
              <div className="space-y-8">
                {/* Header */}
                <div className="space-y-6">
                  <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30">
                    <span className={`text-sm font-medium ${isDarkMode ? 'text-purple-300' : 'text-purple-700'}`}>
                      ✨ Next-Gen Biometric System
                    </span>
                  </div>
                  
                  <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Smart
                    <span className="block bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                      Biometric Attendance
                    </span>
                    <span className={`block ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      System
                    </span>
                  </h1>
                  
                  <p className={`text-lg sm:text-xl leading-relaxed max-w-2xl ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-600'
                  }`}>
                    Experience cutting-edge biometric attendance tracking with AI-powered accuracy. 
                    Seamlessly manage attendance, enhance security, and streamline your workflow 
                    with our advanced recognition technology.
                  </p>
                </div>

                {/* User Type Selection Cards */}
                <div className="space-y-6">
                  <h2 className={`text-2xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Choose Your Role
                  </h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Admin Card */}
                    <div
                      onClick={() => handleUserTypeSelection('admin')}
                      className={`group cursor-pointer p-6 rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-2xl transform ${
                        isDarkMode 
                          ? 'bg-gradient-to-br from-gray-800/80 to-purple-900/80 backdrop-blur-lg border border-gray-700/50 hover:border-purple-500/50' 
                          : 'bg-white/80 backdrop-blur-lg border border-gray-200/50 hover:border-purple-300/50 shadow-lg'
                      }`}
                    >
                      <div className="text-center space-y-4">
                        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                            <path d="M18 10V8c0-1.1-.9-2-2-2s-2 .9-2 2v2c0 1.1.9 2 2 2s2-.9 2-2z"/>
                          </svg>
                        </div>
                        <div>
                          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            Administrator
                          </h3>
                          <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                            Access dashboard, manage users, view analytics and configure system settings
                          </p>
                        </div>
                        <div className="flex items-center justify-center space-x-2 text-purple-600 dark:text-purple-400">
                          <span className="text-sm font-medium">Login as Admin</span>
                          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Student Card */}
                    <div
                      onClick={() => handleUserTypeSelection('student')}
                      className={`group cursor-pointer p-6 rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-2xl transform ${
                        isDarkMode 
                          ? 'bg-gradient-to-br from-gray-800/80 to-blue-900/80 backdrop-blur-lg border border-gray-700/50 hover:border-blue-500/50' 
                          : 'bg-white/80 backdrop-blur-lg border border-gray-200/50 hover:border-blue-300/50 shadow-lg'
                      }`}
                    >
                      <div className="text-center space-y-4">
                        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/>
                          </svg>
                        </div>
                        <div>
                          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            Student
                          </h3>
                          <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                            Record attendance, view history and access your academic information
                          </p>
                        </div>
                        <div className="flex items-center justify-center space-x-2 text-blue-600 dark:text-blue-400">
                          <span className="text-sm font-medium">Login as Student</span>
                          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Features */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8">
                  <div className="text-center space-y-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto ${
                      isDarkMode ? 'bg-green-900/30' : 'bg-green-100'
                    }`}>
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>99.9% Accurate</h3>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>AI-powered precision</p>
                  </div>
                  
                  <div className="text-center space-y-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto ${
                      isDarkMode ? 'bg-blue-900/30' : 'bg-blue-100'
                    }`}>
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Military-Grade Security</h3>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Advanced encryption</p>
                  </div>
                  
                  <div className="text-center space-y-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto ${
                      isDarkMode ? 'bg-purple-900/30' : 'bg-purple-100'
                    }`}>
                      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Lightning Fast</h3>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Instant recognition</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Animated Visual */}
            <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
              <div className="relative">
                {/* Floating Background Elements */}
                <div className="absolute inset-0 -z-10">
                  <div className={`absolute top-10 left-10 w-20 h-20 rounded-full opacity-20 animate-pulse ${
                    isDarkMode ? 'bg-purple-400' : 'bg-purple-300'
                  }`}></div>
                  <div className={`absolute bottom-10 right-10 w-16 h-16 rounded-full opacity-20 animate-pulse delay-1000 ${
                    isDarkMode ? 'bg-blue-400' : 'bg-blue-300'
                  }`}></div>
                  <div className={`absolute top-1/2 left-0 w-12 h-12 rounded-full opacity-20 animate-pulse delay-500 ${
                    isDarkMode ? 'bg-indigo-400' : 'bg-indigo-300'
                  }`}></div>
                </div>

                {/* Main Visual Container */}
                <div className="relative">
                  <div className={`absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-3xl transform rotate-3 blur-xl ${
                    isDarkMode ? 'opacity-40' : 'opacity-60'
                  }`}></div>
                  
                  <div className={`relative rounded-3xl p-8 backdrop-blur-lg border ${
                    isDarkMode 
                      ? 'bg-gray-800/40 border-gray-700/50 shadow-2xl' 
                      : 'bg-white/40 border-gray-200/50 shadow-2xl'
                  }`}>
                    <div className={`w-80 h-80 rounded-2xl flex items-center justify-center relative overflow-hidden ${
                      isDarkMode 
                        ? 'bg-gradient-to-br from-gray-800/60 to-purple-900/60' 
                        : 'bg-gradient-to-br from-purple-50 to-blue-50'
                    }`}>
                      
                      {/* Animated Biometric Scanning Effect */}
                      <div className="absolute inset-0">
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-pulse"></div>
                        <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-gradient-to-b from-transparent via-blue-500 to-transparent animate-pulse delay-500"></div>
                      </div>

                      {/* Central Biometric Icon */}
                      <div className="relative z-10">
                        <div className="w-48 h-48 rounded-full bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center animate-pulse">
                          <svg className={`w-32 h-32 ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`} fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
                            <path d="M12 7c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.48 0-2.75.81-3.45 2H6.88c.3-.62.77-1.14 1.35-1.5-.19-.31-.23-.69-.1-1.04.4-1.02 1.37-1.68 2.49-1.68.37 0 .72.1 1.02.26.18-.09.38-.14.58-.14s.4.05.58.14c.3-.16.65-.26 1.02-.26 1.12 0 2.09.66 2.49 1.68.13.35.09.73-.1 1.04.58.36 1.05.88 1.35 1.5h-1.67C14.75 13.81 13.48 13 12 13z" opacity="0.7"/>
                          </svg>
                        </div>
                        
                        {/* Orbiting Elements */}
                        <div className="absolute inset-0 animate-spin" style={{animationDuration: '20s'}}>
                          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-purple-500 rounded-full opacity-60"></div>
                          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-blue-500 rounded-full opacity-60"></div>
                          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-indigo-500 rounded-full opacity-60"></div>
                          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-cyan-500 rounded-full opacity-60"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Homepage;