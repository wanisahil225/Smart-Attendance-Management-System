import { FaUserGraduate, FaSchool } from 'react-icons/fa';

const Header = ({ isDarkMode = false }) => {
  const handleLogout = () => {
    localStorage.removeItem('isSuperAdmin');
    localStorage.removeItem('token');
    window.location = '/';
  };

  return (
    <div className={`w-full py-4 px-6 transition-all duration-500 ${
      isDarkMode 
        ? 'bg-gradient-to-r from-gray-800 via-purple-800 to-indigo-800' 
        : 'bg-gradient-to-r from-slate-100 via-blue-100 to-purple-100'
    }`}>
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        {/* Left side - Logo and Title */}
        <div className="flex items-center space-x-3">
          <div className={`p-3 rounded-xl ${
            isDarkMode 
              ? 'bg-indigo-900/50 backdrop-blur-md' 
              : 'bg-white/80 backdrop-blur-md'
          } shadow-lg`}>
            <FaSchool className={`text-2xl ${
              isDarkMode ? 'text-purple-300' : 'text-purple-600'
            }`} />
          </div>
          <div>
            <h1 className={`text-xl md:text-2xl font-bold ${
              isDarkMode ? 'text-white' : 'text-gray-800'
            }`}>
              School Attendance
            </h1>
            <p className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Biometric Management System
            </p>
          </div>
        </div>

        {/* Right side - Institution Info + Logout */}
        <div className="flex items-center space-x-4">
          <div className={`hidden md:flex items-center space-x-2 px-4 py-2 rounded-xl ${
            isDarkMode 
              ? 'bg-indigo-900/50 backdrop-blur-md' 
              : 'bg-white/80 backdrop-blur-md'
          } shadow-lg`}>
            <FaUserGraduate className={`${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`} />
            <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              Presedency College
            </span>
          </div>

          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            isDarkMode 
              ? 'bg-indigo-900/50 backdrop-blur-md' 
              : 'bg-white/80 backdrop-blur-md'
          } shadow-lg`}>
            <span className={`font-bold ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>
              A
            </span>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className={`px-4 py-2 text-sm rounded-xl font-medium transition duration-300 ${
              isDarkMode
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-red-100 text-red-700 hover:bg-red-200'
            }`}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
