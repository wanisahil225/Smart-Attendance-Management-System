import React, { useState } from "react";

const Homepage = () => {
  const navigate = (path) => {
    window.location.href = path;
  };
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);

  const handleUserTypeSelection = async (userType) => {
    setIsLoading(true);
    setTimeout(() => {
      if (userType === 'admin') {
        navigate("/adminLogin");
      } else if (userType === 'student') {
        navigate("/studentLogin");
      }
      setIsLoading(false);
    }, 800);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const bg = isDarkMode
    ? 'bg-[#0a0a1a]'
    : 'bg-[#f5f7ff]';

  return (
    <div className={`h-screen overflow-hidden relative ${bg} transition-colors duration-500`}>

      {/* Animated gradient mesh background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute w-[600px] h-[600px] rounded-full blur-[120px] -top-48 -left-48 transition-colors duration-500 ${
          isDarkMode ? 'bg-purple-900/40' : 'bg-purple-300/30'
        }`} style={{animation: 'float 8s ease-in-out infinite'}}></div>
        <div className={`absolute w-[500px] h-[500px] rounded-full blur-[120px] -bottom-32 -right-32 transition-colors duration-500 ${
          isDarkMode ? 'bg-blue-900/40' : 'bg-blue-300/30'
        }`} style={{animation: 'float 10s ease-in-out infinite reverse'}}></div>
        <div className={`absolute w-[400px] h-[400px] rounded-full blur-[100px] top-1/3 left-1/2 -translate-x-1/2 transition-colors duration-500 ${
          isDarkMode ? 'bg-indigo-900/20' : 'bg-indigo-200/30'
        }`} style={{animation: 'float 12s ease-in-out infinite'}}></div>
      </div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: isDarkMode
          ? 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)'
          : 'radial-gradient(rgba(0,0,0,0.04) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}></div>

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

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className={`rounded-2xl p-6 flex flex-col items-center space-y-3 backdrop-blur-xl shadow-2xl ${
            isDarkMode ? 'bg-gray-900/80 border border-white/10' : 'bg-white/90'
          }`}>
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 rounded-full border-2 border-purple-200/30"></div>
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-purple-500 animate-spin"></div>
            </div>
            <p className={`font-medium text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Redirecting...
            </p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 sm:px-6">
        <div className="w-full max-w-xl text-center">

          {/* Floating biometric icon */}
          <div className="mb-5 inline-flex">
            <div className={`relative w-16 h-16 rounded-2xl flex items-center justify-center ${
              isDarkMode
                ? 'bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-500/20'
                : 'bg-gradient-to-br from-purple-100 to-blue-100 border border-purple-200/50'
            } shadow-lg`} style={{animation: 'float 4s ease-in-out infinite'}}>
              <svg className={`w-8 h-8 ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`} fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" opacity="0.3"/>
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12v5.7c0 4.83-3.23 9.36-7 10.57-3.77-1.21-7-5.74-7-10.57V6.3l7-3.12z"/>
                <circle cx="12" cy="10" r="3" opacity="0.6"/>
              </svg>
              {/* Pulsing ring */}
              <div className={`absolute inset-0 rounded-2xl animate-ping opacity-20 ${
                isDarkMode ? 'bg-purple-500' : 'bg-purple-400'
              }`} style={{animationDuration: '3s'}}></div>
            </div>
          </div>

          {/* Title */}
          <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight mb-3 whitespace-nowrap ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Smart{' '}
            <span className="bg-gradient-to-r from-purple-600 via-blue-500 to-indigo-600 bg-clip-text text-transparent">
              Biometric
            </span>{' '}
            Attendance
          </h1>

          {/* Subtitle */}
          <p className={`text-sm max-w-md mx-auto mb-8 leading-relaxed ${
            isDarkMode ? 'text-gray-500' : 'text-gray-400'
          }`}>
            Next-generation biometric attendance tracking powered by AI precision
          </p>

          {/* Role Selection Cards */}
          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-8">
            {/* Admin Card */}
            <button
              onClick={() => handleUserTypeSelection('admin')}
              onMouseEnter={() => setHoveredCard('admin')}
              onMouseLeave={() => setHoveredCard(null)}
              className={`group relative text-left p-5 rounded-2xl transition-all duration-500 overflow-hidden ${
                hoveredCard === 'admin' ? 'scale-[1.03]' : ''
              } ${
                isDarkMode
                  ? 'bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] hover:border-purple-500/30 hover:bg-white/[0.06]'
                  : 'bg-white/70 backdrop-blur-xl border border-gray-200/60 hover:border-purple-300 hover:bg-white/90 shadow-sm hover:shadow-xl'
              }`}
            >
              {/* Hover glow */}
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                isDarkMode ? 'bg-gradient-to-br from-purple-500/5 to-transparent' : 'bg-gradient-to-br from-purple-50/50 to-transparent'
              }`}></div>

              <div className="relative flex flex-col items-center space-y-3">
                <div className="w-11 h-11 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg shadow-purple-500/25">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                </div>
                <div className="text-center">
                  <h3 className={`text-sm font-bold mb-0.5 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Administrator
                  </h3>
                  <p className={`text-[11px] leading-tight ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    Manage dashboard & analytics
                  </p>
                </div>
                <div className="flex items-center gap-1 text-purple-500 group-hover:gap-2 transition-all duration-300">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Enter</span>
                  <svg className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </button>

            {/* Student Card */}
            <button
              onClick={() => handleUserTypeSelection('student')}
              onMouseEnter={() => setHoveredCard('student')}
              onMouseLeave={() => setHoveredCard(null)}
              className={`group relative text-left p-5 rounded-2xl transition-all duration-500 overflow-hidden ${
                hoveredCard === 'student' ? 'scale-[1.03]' : ''
              } ${
                isDarkMode
                  ? 'bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] hover:border-blue-500/30 hover:bg-white/[0.06]'
                  : 'bg-white/70 backdrop-blur-xl border border-gray-200/60 hover:border-blue-300 hover:bg-white/90 shadow-sm hover:shadow-xl'
              }`}
            >
              {/* Hover glow */}
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                isDarkMode ? 'bg-gradient-to-br from-blue-500/5 to-transparent' : 'bg-gradient-to-br from-blue-50/50 to-transparent'
              }`}></div>

              <div className="relative flex flex-col items-center space-y-3">
                <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500 shadow-lg shadow-blue-500/25">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/>
                  </svg>
                </div>
                <div className="text-center">
                  <h3 className={`text-sm font-bold mb-0.5 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Student
                  </h3>
                  <p className={`text-[11px] leading-tight ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    Attendance & academic records
                  </p>
                </div>
                <div className="flex items-center gap-1 text-blue-500 group-hover:gap-2 transition-all duration-300">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Enter</span>
                  <svg className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </button>
          </div>

          {/* Feature pills */}
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium ${
              isDarkMode
                ? 'bg-green-500/10 text-green-400 border border-green-500/10'
                : 'bg-green-50 text-green-600 border border-green-100'
            }`}>
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
              99.9% Accurate
            </div>

            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium ${
              isDarkMode
                ? 'bg-blue-500/10 text-blue-400 border border-blue-500/10'
                : 'bg-blue-50 text-blue-600 border border-blue-100'
            }`}>
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Military-Grade Security
            </div>

            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium ${
              isDarkMode
                ? 'bg-purple-500/10 text-purple-400 border border-purple-500/10'
                : 'bg-purple-50 text-purple-600 border border-purple-100'
            }`}>
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Lightning Fast
            </div>
          </div>

        </div>
      </div>

      {/* Keyframe animation */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>
    </div>
  );
};

export default Homepage;