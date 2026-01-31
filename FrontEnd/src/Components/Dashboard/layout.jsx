import React, { useState ,useEffect} from "react";
import { FaChartBar, FaUserGraduate, FaCalendarAlt, FaFileAlt, FaClock, FaSignOutAlt } from "react-icons/fa";
import Header from "../Header";
import { Outlet } from "react-router";
import { NavLink } from "react-router-dom";
import { apiInstance } from "../../utils/interceptor";
export const Layout = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(localStorage.getItem('isSuperAdmin'))
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };
   const [pendingCounts, setPendingCounts] = useState({
    pendingLeaves: 0,
    pendingAdminRequests: 0
  });
 // Fetch pending counts
  useEffect(() => {
    const fetchPendingCounts = async () => {
      try {
        const response = await apiInstance.get('/report/pendingcounts');
        const data =  response.data;
        setPendingCounts(data);
      } catch (error) {
        console.error('Failed to fetch pending counts:', error);
      }
    };

    fetchPendingCounts();
const interval = setInterval(fetchPendingCounts, 2000);  
   return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isSuperAdmin')
    localStorage.removeItem("token");
    window.location = '/';
  };

  return (
    <div className={`min-h-screen flex flex-col transition-all duration-500 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900 text-gray-200' 
        : 'bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 text-gray-800'
    }`}>
      {/* Header */}
      <div>
        <Header isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
      </div>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div className={`hidden lg:block w-64 p-4 backdrop-blur-md shadow-xl ${
          isDarkMode 
            ? 'bg-gray-800/70 border-r border-gray-700' 
            : 'bg-white/80 border-r border-gray-200'
        }`}>
          <ul className="flex flex-col gap-1 h-full">
            <NavItem 
              to="/Dashboard/ana" 
              icon={<FaChartBar />} 
              label="Dashboard"
              isDarkMode={isDarkMode}
            />
            <NavItem 
              to="/Dashboard/list" 
              icon={<FaUserGraduate />} 
              label="Student"
              isDarkMode={isDarkMode}
            />
            
            {isSuperAdmin &&  <NavItem 
              to="/Dashboard/Staff" 
              icon={<FaUserGraduate />} 
              label="Staff"
              isDarkMode={isDarkMode}
            />}
            <NavItem 
              to="/Dashboard/holidays" 
              icon={<FaCalendarAlt />} 
              label="Holidays"
              isDarkMode={isDarkMode}
              
            />
            <NavItem 
              to="/Dashboard/Leaves" 
              icon={<FaFileAlt />} 
              label="Leaves"
              isDarkMode={isDarkMode}
              badge={pendingCounts.pendingLeaves}
            />
           {isSuperAdmin &&  <NavItem 
              to="/Dashboard/adminrequests" 
              icon={<FaFileAlt />} 
              label="Admin requests"
              isDarkMode={isDarkMode}
               badge={pendingCounts.pendingAdminRequests}
            />}
            <NavItem 
              to="/Dashboard/announcements" 
              icon={<FaFileAlt />} 
              label="Announcements"
              isDarkMode={isDarkMode}
            />
            <NavItem 
              to="/dashboard/DailyReport" 
              icon={<FaClock />} 
              label="Daily Report"
              isDarkMode={isDarkMode}
            />
             <NavItem 
              to="/dashboard/MontlyReport" 
              icon={<FaClock />} 
              label="Attendance"
              isDarkMode={isDarkMode}
            />
           
          </ul>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Mobile Navigation */}
          <div className="lg:hidden p-2">
            <div className={`flex overflow-x-auto py-2 px-1 rounded-xl ${
              isDarkMode 
                ? 'bg-gray-800/70 border border-gray-700' 
                : 'bg-white/80 border border-gray-200'
            }`}>
              <MobileNavItem 
                to="/Dashboard/ana" 
                icon={<FaChartBar />} 
                label="Dashboard"
                isDarkMode={isDarkMode}
              />
              <MobileNavItem 
                to="/Dashboard/list" 
                icon={<FaUserGraduate />} 
                label="Student"
                isDarkMode={isDarkMode}
              />
              <MobileNavItem 
                to="/Dashboard/holidays" 
                icon={<FaCalendarAlt />} 
                label="Holidays"
                isDarkMode={isDarkMode}
              />
              <MobileNavItem 
                to="/Dashboard/Leaves" 
                icon={<FaFileAlt />} 
                label="Leaves"
                isDarkMode={isDarkMode}
              />
              <MobileNavItem 
                to="/dashboard/DailyReport" 
                icon={<FaClock />} 
                label="Reports"
                isDarkMode={isDarkMode}
              />
            </div>
          </div>

          {/* Content */}
          <div className={`flex-1 m-4 rounded-2xl p-4 lg:p-6 backdrop-blur-md shadow-xl overflow-auto ${
            isDarkMode 
              ? 'bg-gray-800/70 border border-gray-700' 
              : 'bg-white/80 border border-gray-200'
          }`}>
            <Outlet />
          </div>
        </div>
      </div>

      {/* Footer - Fixed to Bottom */}
      <div className={`mt-auto py-4 px-6 ${
        isDarkMode 
          ? 'bg-gray-900/50 border-t border-gray-700' 
          : 'bg-gray-100/80 border-t border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div className="mb-2 md:mb-0 text-center md:text-left">
            <h3 className="text-lg font-bold">Student Attendance Management System</h3>
            <p className="text-sm mt-1">
              &copy; {new Date().getFullYear()} Presedency College - All rights reserved
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-2 md:gap-4">
            <a className={`text-sm px-3 py-1 rounded-lg transition-all ${
              isDarkMode 
                ? 'hover:bg-gray-800' 
                : 'hover:bg-gray-200'
            }`}>
              Privacy Policy
            </a>
            <a className={`text-sm px-3 py-1 rounded-lg transition-all ${
              isDarkMode 
                ? 'hover:bg-gray-800' 
                : 'hover:bg-gray-200'
            }`}>
              Terms of Service
            </a>
            <a className={`text-sm px-3 py-1 rounded-lg transition-all ${
              isDarkMode 
                ? 'hover:bg-gray-800' 
                : 'hover:bg-gray-200'
            }`}>
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// Desktop Nav Item Component
const NavItem = ({ to, icon, label, isDarkMode, onClick, isLogout = false ,badge = 0}) => {
  const content = (
    <div className={`flex items-center p-3 rounded-xl transition-all ${
      isDarkMode 
        ? 'hover:bg-gray-700/50' 
        : 'hover:bg-purple-100'
    }`}>
       <div className="relative">
          <div className={`p-2 ${
        isDarkMode 
          ? 'bg-indigo-900/50 text-purple-300' 
          : 'bg-purple-100 text-purple-600'
      }`}>
            {icon}
          </div>
          {badge > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
              {badge}
            </span>
          )}
        </div>
        <span className="ml-3 font-medium">{label}</span>
      </div>
     
  );

  return to ? (
    <NavLink
      to={to}
      className={({ isActive }) => 
        isActive ? (isDarkMode ? 'bg-gray-700/50' : 'bg-purple-100') : ''
      }
    >
      {content}
    </NavLink>
  ) : (
    <button onClick={onClick} className="w-full text-left">
      {content}
    </button>
  );
};

// Mobile Nav Item Component
// Updated MobileNavItem Component
const MobileNavItem = ({ to, icon, label, isDarkMode, badge = 0 }) => {
  return (
    <NavLink to={to} className="flex flex-col items-center p-2 min-w-[5rem] relative">
      <div className="relative">
        <div className={`p-2 rounded-lg `}>
          {icon}
        </div>
        {badge > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[8px]">
            {badge}
          </span>
        )}
      </div>
      <span className="mt-1 text-xs">{label}</span>
    </NavLink>
  );
};