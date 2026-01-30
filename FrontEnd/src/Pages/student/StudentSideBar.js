import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  FaHome, 
  FaSignOutAlt, 
  FaUserCircle, 
  FaBullhorn, 
  FaClipboardList 
} from 'react-icons/fa';

const StudentSideBar = ({ isDarkMode }) => {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const location = useLocation();
  
  // Check if a path is active
  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className={`h-full flex flex-col rounded-2xl p-4 backdrop-blur-md shadow-xl ${
      isDarkMode 
        ? 'bg-gray-800/70 border border-gray-700' 
        : 'bg-white/80 border border-gray-200'
    }`}>
      <div className="mb-4">
        <div className="flex items-center justify-center p-4 mb-6">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
            isDarkMode 
              ? 'bg-indigo-900/50 text-purple-300' 
              : 'bg-purple-100 text-purple-600'
          }`}>
            <FaUserCircle size={28} />
          </div>
        </div>
        
        <h2 className={`text-lg font-semibold text-center ${
          isDarkMode ? 'text-gray-300' : 'text-gray-700'
        }`}>
          Student Portal
        </h2>
      </div>
      
      <div className="flex-1">
        <nav className="space-y-1">
          <Link
            to="/StudentDashboard/"
            className={`flex items-center p-3 rounded-xl transition-all ${
              isActive("/StudentDashboard/") 
                ? isDarkMode 
                  ? 'bg-purple-700/50 text-purple-300' 
                  : 'bg-purple-100 text-purple-600'
                : isDarkMode 
                  ? 'hover:bg-gray-700/50 text-gray-300' 
                  : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <div className={`p-2 rounded-lg mr-3 ${
              isActive("/StudentDashboard/") 
                ? isDarkMode 
                  ? 'bg-purple-600' 
                  : 'bg-purple-200'
                : isDarkMode 
                  ? 'bg-gray-700' 
                  : 'bg-gray-200'
            }`}>
              <FaHome className={isActive("/StudentDashboard/") ? 'text-white' : ''} />
            </div>
            <span className="font-medium">Home</span>
          </Link>
          
          <Link
            to="/StudentDashboard/applyLeave"
            className={`flex items-center p-3 rounded-xl transition-all ${
              isActive("/StudentDashboard/applyLeave") 
                ? isDarkMode 
                  ? 'bg-purple-700/50 text-purple-300' 
                  : 'bg-purple-100 text-purple-600'
                : isDarkMode 
                  ? 'hover:bg-gray-700/50 text-gray-300' 
                  : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <div className={`p-2 rounded-lg mr-3 ${
              isActive("/StudentDashboard/applyLeave") 
                ? isDarkMode 
                  ? 'bg-purple-600' 
                  : 'bg-purple-200'
                : isDarkMode 
                  ? 'bg-gray-700' 
                  : 'bg-gray-200'
            }`}>
              <FaClipboardList className={isActive("/StudentDashboard/applyLeave") ? 'text-white' : ''} />
            </div>
            <span className="font-medium">Apply Leave</span>
          </Link>
          
          <Link
            to="/StudentDashboard/announcements"
            className={`flex items-center p-3 rounded-xl transition-all ${
              isActive("/StudentDashboard/announcements") 
                ? isDarkMode 
                  ? 'bg-purple-700/50 text-purple-300' 
                  : 'bg-purple-100 text-purple-600'
                : isDarkMode 
                  ? 'hover:bg-gray-700/50 text-gray-300' 
                  : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <div className={`p-2 rounded-lg mr-3 ${
              isActive("/StudentDashboard/announcements") 
                ? isDarkMode 
                  ? 'bg-purple-600' 
                  : 'bg-purple-200'
                : isDarkMode 
                  ? 'bg-gray-700' 
                  : 'bg-gray-200'
            }`}>
              <FaBullhorn className={isActive("/StudentDashboard/announcements") ? 'text-white' : ''} />
            </div>
            <span className="font-medium">Announcements</span>
          </Link>
           <Link
            to="/StudentDashboard/Reports"
            className={`flex items-center p-3 rounded-xl transition-all ${
              isActive("/StudentDashboard/Reports") 
                ? isDarkMode 
                  ? 'bg-purple-700/50 text-purple-300' 
                  : 'bg-purple-100 text-purple-600'
                : isDarkMode 
                  ? 'hover:bg-gray-700/50 text-gray-300' 
                  : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <div className={`p-2 rounded-lg mr-3 ${
              isActive("/StudentDashboard/Reports") 
                ? isDarkMode 
                  ? 'bg-purple-600' 
                  : 'bg-purple-200'
                : isDarkMode 
                  ? 'bg-gray-700' 
                  : 'bg-gray-200'
            }`}>
              <FaBullhorn className={isActive("/StudentDashboard/Reports") ? 'text-white' : ''} />
            </div>
            <span className="font-medium">Reports</span>
          </Link>
        </nav>
      </div>
      
 
    </div>
  );
};

export default StudentSideBar;