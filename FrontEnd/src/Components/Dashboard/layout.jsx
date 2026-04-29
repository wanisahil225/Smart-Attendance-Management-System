import React, { useState ,useEffect} from "react";
import { FaChartBar, FaUserGraduate, FaCalendarAlt, FaFileAlt, FaClock, FaInstagram, FaFacebookF, FaPhone, FaEnvelope } from "react-icons/fa";
import Header from "../Header";
import { Outlet } from "react-router";
import { NavLink } from "react-router-dom";
import { apiInstance } from "../../utils/interceptor";
export const Layout = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(localStorage.getItem('isSuperAdmin'));

  const [activeModal, setActiveModal] = useState(null);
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
const interval = setInterval(fetchPendingCounts, 2000000);  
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
            <NavItem 
              to="/Dashboard/Timetable" 
              icon={<FaCalendarAlt />} 
              label="Timetable"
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
              <MobileNavItem 
                to="/Dashboard/Timetable" 
                icon={<FaCalendarAlt />} 
                label="Timetable"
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
            <Outlet context={{ isDarkMode, isSuperAdmin }} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className={`mt-auto ${
        isDarkMode 
          ? 'bg-gray-900/50 border-t border-gray-700' 
          : 'bg-gray-100/80 border-t border-gray-200'
      }`}>
        {/* Main footer row */}
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-3">
          <div className="text-center md:text-left">
            <h3 className="text-base font-bold">Smart Attendance Management System</h3>
            <p className="text-xs mt-0.5">
              &copy; {new Date().getFullYear()} Presidency College - All rights reserved
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span onClick={() => setActiveModal('privacy')} className={`text-sm px-3 py-1 rounded-lg cursor-pointer transition-all ${
              isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-200'
            }`}>Privacy Policy</span>
            <span onClick={() => setActiveModal('terms')} className={`text-sm px-3 py-1 rounded-lg cursor-pointer transition-all ${
              isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-200'
            }`}>Terms of Service</span>
            <span onClick={() => setActiveModal('contact')} className={`text-sm px-3 py-1 rounded-lg cursor-pointer transition-all ${
              isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-200'
            }`}>Contact Us</span>
          </div>
        </div>
      </div>
      {/* Modal */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setActiveModal(null)}>
          <div className={`max-w-2xl w-full max-h-[80vh] rounded-2xl shadow-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-800'}`} onClick={e => e.stopPropagation()}>
            <div className={`px-6 py-4 flex items-center justify-between ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <h2 className="text-lg font-bold">{activeModal === 'privacy' ? 'Privacy Policy' : activeModal === 'terms' ? 'Terms of Service' : 'Contact Us'}</h2>
              <button onClick={() => setActiveModal(null)} className="text-2xl leading-none hover:opacity-70 transition-opacity">&times;</button>
            </div>
            <div className="px-6 py-5 overflow-y-auto max-h-[65vh] text-sm leading-relaxed space-y-4">
              {activeModal === 'privacy' ? (
                <>
                  <p className="text-xs opacity-60">Last Updated: March 2026</p>
                  <p>Presidency College ("we", "us") operates the Smart Biometric Attendance Management System. This policy explains how we collect, use, and protect your information.</p>

                  <h3 className="font-bold text-base mt-4">1. Information We Collect</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Personal Information:</strong> Name, email address, phone number, Aadhaar number, class, and semester details provided during registration.</li>
                    <li><strong>Biometric Data:</strong> Fingerprint templates captured via the MFS100 scanner, stored as encrypted ISO templates.</li>
                    <li><strong>Attendance Records:</strong> Check-in and check-out timestamps, linked to student profiles.</li>
                    <li><strong>Guardian Information:</strong> Parent/guardian name, phone, email, and address.</li>
                  </ul>

                  <h3 className="font-bold text-base mt-4">2. How We Use Your Data</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>To verify student identity and mark attendance accurately.</li>
                    <li>To generate attendance reports for students, parents, and administrators.</li>
                    <li>To manage leave applications and holiday schedules.</li>
                    <li>To communicate important announcements.</li>
                  </ul>

                  <h3 className="font-bold text-base mt-4">3. Biometric Data Protection</h3>
                  <p>Fingerprint data is stored as encrypted ISO templates and is never shared with third parties. Biometric data is used solely for attendance verification within the institution. Raw fingerprint images are never stored — only mathematical templates are retained.</p>

                  <h3 className="font-bold text-base mt-4">4. Data Storage & Retention</h3>
                  <p>All data is stored on secure servers. Student records and attendance data are retained for the duration of enrollment plus one academic year. Upon request, students may ask for deletion of their personal data after leaving the institution.</p>

                  <h3 className="font-bold text-base mt-4">5. Data Sharing</h3>
                  <p>We do not sell or share personal data with third parties. Data access is limited to authorized administrators and teaching staff of Presidency College.</p>

                  <h3 className="font-bold text-base mt-4">6. Your Rights</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Access your personal data and attendance records.</li>
                    <li>Request correction of inaccurate information.</li>
                    <li>Request deletion of data after leaving the institution.</li>
                  </ul>

                  <h3 className="font-bold text-base mt-4">7. Contact</h3>
                  <p>For privacy-related concerns, contact us at <strong>monomagic786@gmail.com</strong> or call <strong>+91 7006396779</strong>.</p>
                </>
              ) : activeModal === 'terms' ? (
                <>
                  <p className="text-xs opacity-60">Last Updated: March 2026</p>
                  <p>By using the Smart Biometric Attendance Management System operated by Presidency College, you agree to the following terms.</p>

                  <h3 className="font-bold text-base mt-4">1. Acceptance of Terms</h3>
                  <p>By accessing or using this system, you agree to be bound by these Terms of Service. If you do not agree, you must not use the system.</p>

                  <h3 className="font-bold text-base mt-4">2. User Accounts</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Administrators must keep their login credentials secure and confidential.</li>
                    <li>Student accounts are created by authorized administrators only.</li>
                    <li>You are responsible for all activities under your account.</li>
                    <li>Sub-admin accounts require approval from the Super Admin (HOD) before activation.</li>
                  </ul>

                  <h3 className="font-bold text-base mt-4">3. Biometric Consent</h3>
                  <p>By registering a fingerprint, students and guardians consent to the collection and use of biometric data for attendance tracking purposes. Consent can be withdrawn by contacting the administration, which may affect the ability to use biometric attendance features.</p>

                  <h3 className="font-bold text-base mt-4">4. Acceptable Use</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>The system shall be used only for legitimate attendance and academic management purposes.</li>
                    <li>Attempting to tamper with attendance records, fingerprint data, or system functionality is strictly prohibited.</li>
                    <li>Unauthorized access or sharing of login credentials is not permitted.</li>
                  </ul>

                  <h3 className="font-bold text-base mt-4">5. Attendance Records</h3>
                  <p>Attendance records generated by the system are considered official. Discrepancies should be reported to the administrator within 7 working days. The institution reserves the right to make manual corrections when justified.</p>

                  <h3 className="font-bold text-base mt-4">6. System Availability</h3>
                  <p>While we strive to maintain system availability, we do not guarantee uninterrupted access. Scheduled maintenance and unforeseen technical issues may cause temporary downtime.</p>

                  <h3 className="font-bold text-base mt-4">7. Limitation of Liability</h3>
                  <p>Presidency College shall not be liable for any indirect, incidental, or consequential damages arising from the use of this system, including but not limited to errors in attendance records due to hardware malfunction.</p>

                  <h3 className="font-bold text-base mt-4">8. Modifications</h3>
                  <p>We reserve the right to update these terms at any time. Continued use of the system after changes constitutes acceptance of the revised terms.</p>

                  <h3 className="font-bold text-base mt-4">9. Contact</h3>
                  <p>For questions regarding these terms, contact us at <strong>monomagic786@gmail.com</strong> or call <strong>+91 7006396779</strong>.</p>
                </>
              ) : (
                <>
                  <p className="text-center mb-2">We'd love to hear from you! Reach out to us through any of the channels below.</p>

                  <h3 className="font-bold text-base mt-4">📞 Phone</h3>
                  <p><a href="tel:+917006396779" className="underline">+91 7006396779</a></p>

                  <h3 className="font-bold text-base mt-4">✉️ Email</h3>
                  <p><a href="mailto:monomagic786@gmail.com" className="underline">monomagic786@gmail.com</a></p>

                  <h3 className="font-bold text-base mt-4">📍 Address</h3>
                  <p>Presidency College<br />Hebbal kempapura, Bangalore, Karnataka , India</p>

                  <h3 className="font-bold text-base mt-4">🌐 Follow Us</h3>
                  <div className="flex gap-4 mt-2">
                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="underline flex items-center gap-1.5"><FaInstagram /> Instagram</a>
                    <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="underline flex items-center gap-1.5"><FaFacebookF /> Facebook</a>
                  </div>

                  <h3 className="font-bold text-base mt-4">🕐 Office Hours</h3>
                  <p>Monday – Saturday: 9:00 AM – 5:00 PM<br />Sunday: Closed</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Desktop Nav Item Component
const NavItem = ({ to, icon, label, isDarkMode, onClick, isLogout = false, badge = 0 }) => {
  const content = (
    <div className={`flex items-center p-3 rounded-xl transition-all ${isDarkMode ? 'hover:bg-gray-700/50' : 'hover:bg-purple-100'}`}>
      <div className="relative">
        <div className={`p-2 ${isDarkMode ? 'bg-indigo-900/50 text-purple-300' : 'bg-purple-100 text-purple-600'}`}>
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