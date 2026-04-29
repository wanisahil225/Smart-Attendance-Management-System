import React, { useState, useEffect, useCallback } from "react";
import { FaTrash, FaPen, FaUserGraduate, FaSearch, FaChevronDown, FaChevronUp, FaEnvelope, FaPhone, FaMapMarkerAlt, FaIdCard } from 'react-icons/fa';
import { IoIosAdd } from "react-icons/io";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { apiInstance } from "../../utils/interceptor";
import LoadingSpinner from "../LoadingSpinner";

// Avatar color palette based on name
const getAvatarColor = (name) => {
  const colors = [
    { bg: 'from-violet-500 to-purple-600', text: 'text-white' },
    { bg: 'from-blue-500 to-cyan-500', text: 'text-white' },
    { bg: 'from-emerald-500 to-teal-500', text: 'text-white' },
    { bg: 'from-orange-400 to-pink-500', text: 'text-white' },
    { bg: 'from-rose-500 to-red-500', text: 'text-white' },
    { bg: 'from-indigo-500 to-blue-600', text: 'text-white' },
    { bg: 'from-amber-400 to-orange-500', text: 'text-white' },
    { bg: 'from-pink-500 to-purple-500', text: 'text-white' },
  ];
  const code = (name || 'A').charCodeAt(0) % colors.length;
  return colors[code];
};

// Convert number to Roman numeral
const toRoman = (num) => {
  const romanNumerals = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  return romanNumerals[num] || num;
};

const StudentList = ({ isDarkMode }) => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [value, setValue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedRow, setExpandedRow] = useState(null);
  
  const deleteStudent = useCallback((id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    
    apiInstance
      .delete(`/School/student/${id}`)
      .then(() => {
        toast.success("Student deleted successfully", {
          position: "top-right",
          theme: isDarkMode ? "dark" : "light",
        });
        setValue(prev => prev + 1);
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          navigate("/");
        }
        toast.error("Failed to delete student", {
          position: "top-right",
          theme: isDarkMode ? "dark" : "light",
        });
      });
  }, [isDarkMode, navigate]);

  useEffect(() => {
    setIsLoading(true);
    apiInstance
      .get("/school/allStudents")
      .then((res) => {
        setData(res.data.rows || []);
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          navigate("/");
        }
        toast.error("Failed to load student data", {
          position: "top-right",
          theme: isDarkMode ? "dark" : "light",
        });
      })
      .finally(() => setIsLoading(false));
  }, [value, isDarkMode, navigate]);

  const filteredStudents = data.filter(student => 
    (student.studentName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.parentage || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.class || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.aadhaarNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.phone || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleExpand = (index) => {
    setExpandedRow(expandedRow === index ? null : index);
  };

  return (
    <div className={`rounded-2xl backdrop-blur-md shadow-xl overflow-hidden ${
      isDarkMode 
        ? 'bg-gray-800/70 border border-gray-700' 
        : 'bg-white/90 border border-gray-200/80'
    }`}>

      {/* Gradient Header Bar */}
      <div className={`px-6 py-5 ${
        isDarkMode 
          ? 'bg-gradient-to-r from-purple-900/60 via-indigo-900/60 to-blue-900/60' 
          : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600'
      }`}>
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/15 backdrop-blur-sm rounded-xl">
              <FaUserGraduate className="text-xl text-white" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-white">
                Students
              </h1>
              <p className="text-sm text-white/60">
                {filteredStudents.length} student{filteredStudents.length !== 1 ? 's' : ''} registered
              </p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2">
              <FaSearch className="mr-2 text-white/60" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent focus:outline-none w-44 text-white placeholder-white/40"
              />
            </div>
            
            <Link
              to={"/Dashboard/Registration"}
              className="flex items-center px-5 py-2.5 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-white font-semibold hover:bg-white/30 transition-all hover:scale-105 hover:shadow-lg"
            >
              <IoIosAdd size={22} className="mr-1" />
              Add Student
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 lg:p-6">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner isDarkMode={isDarkMode} />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className={`text-center py-16 rounded-2xl ${
            isDarkMode ? 'bg-gray-700/30' : 'bg-gray-50'
          }`}>
            <div className={`inline-flex p-4 rounded-full mb-4 ${
              isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
            }`}>
              <FaUserGraduate className={`text-3xl ${
                isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`} />
            </div>
            <p className={`text-xl font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {searchTerm ? "No matching students" : "No students registered yet"}
            </p>
            <p className={`mt-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              {searchTerm ? "Try a different search term" : "Click 'Add Student' to register the first student"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredStudents.map((student, index) => {
              const avatarColor = getAvatarColor(student.studentName);
              const isExpanded = expandedRow === index;

              return (
                <div 
                  key={student.id || index}
                  className={`group rounded-xl border transition-all duration-300 overflow-hidden ${
                    isExpanded
                      ? isDarkMode
                        ? 'border-purple-500/40 shadow-lg shadow-purple-900/20 bg-gray-800/80'
                        : 'border-purple-200 shadow-lg shadow-purple-100 bg-white'
                      : isDarkMode
                        ? 'border-gray-700/60 hover:border-gray-600 bg-gray-800/40 hover:bg-gray-800/60'
                        : 'border-gray-200/80 hover:border-purple-200 bg-white hover:shadow-md'
                  }`}
                >
                  {/* Main Row */}
                  <div 
                    className="flex items-center px-4 py-3.5 cursor-pointer"
                    onClick={() => toggleExpand(index)}
                  >
                    {/* Left accent bar */}
                    <div className={`w-1 h-10 rounded-full mr-4 bg-gradient-to-b ${avatarColor.bg} opacity-60 group-hover:opacity-100 transition-opacity`} />

                    {/* Avatar */}
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${avatarColor.bg} flex items-center justify-center ${avatarColor.text} text-sm font-bold shadow-sm flex-shrink-0 mr-4`}>
                      {(student.studentName || '?')[0].toUpperCase()}
                    </div>

                    {/* Student Info - Flex Grid */}
                    <div className="flex-1 grid grid-cols-2 md:grid-cols-[2fr_1fr_1fr_1fr] gap-x-2 gap-y-1 items-center min-w-0">
                      {/* Name & Gender */}
                      <div>
                        <p className={`font-semibold text-sm whitespace-nowrap ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>
                          {student.studentName} {student.parentage}
                        </p>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                          {student.gender || '—'} {student.semester ? `· Sem ${toRoman(student.semester)}` : ''}
                        </p>
                      </div>

                      {/* Program Badge */}
                      <div className="hidden md:block">
                        {student.class ? (
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
                            isDarkMode 
                              ? 'bg-blue-900/40 text-blue-300 ring-1 ring-blue-800/50' 
                              : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                          }`}>
                            {student.class}{student.semester ? ` (Sem ${toRoman(student.semester)})` : ''}
                          </span>
                        ) : '—'}
                      </div>

                      {/* Application ID */}
                      <div className="hidden md:block">
                        <div className="flex items-center gap-1.5">
                          <FaIdCard className={`text-xs ${isDarkMode ? 'text-emerald-500' : 'text-emerald-600'}`} />
                          <span className={`font-mono text-sm font-bold ${
                            isDarkMode ? 'text-emerald-400' : 'text-emerald-700'
                          }`}>
                            {student.aadhaarNumber || '—'}
                          </span>
                        </div>
                      </div>

                      {/* Email & Phone */}
                      <div className="hidden md:block min-w-0">
                        <p className={`text-sm truncate ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                          {student.email || '—'}
                        </p>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                          {student.phone || ''}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 ml-3 flex-shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate("/Dashboard/EditStudent/" + student.id); }}
                        className={`p-2 rounded-lg transition-all opacity-60 hover:opacity-100 ${
                          isDarkMode 
                            ? 'hover:bg-blue-900/50 text-blue-400' 
                            : 'hover:bg-blue-50 text-blue-500'
                        }`}
                        title="Edit student"
                      >
                        <FaPen size={12} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteStudent(student.id, student.studentName); }}
                        className={`p-2 rounded-lg transition-all opacity-60 hover:opacity-100 ${
                          isDarkMode 
                            ? 'hover:bg-red-900/50 text-red-400' 
                            : 'hover:bg-red-50 text-red-500'
                        }`}
                        title="Delete student"
                      >
                        <FaTrash size={12} />
                      </button>
                      <div className={`p-2 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''} ${
                        isDarkMode ? 'text-gray-500' : 'text-gray-400'
                      }`}>
                        <FaChevronDown size={11} />
                      </div>
                    </div>
                  </div>

                  {/* Expanded Detail Card */}
                  <div className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}>
                    <div className={`mx-4 mb-4 p-4 rounded-xl ${
                      isDarkMode 
                        ? 'bg-gray-900/50 border border-gray-700/50' 
                        : 'bg-gradient-to-br from-gray-50 to-purple-50/30 border border-gray-200/60'
                    }`}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Detail items */}
                        <DetailItem 
                          icon={<FaIdCard />} 
                          label="Application ID" 
                          value={student.aadhaarNumber} 
                          isDarkMode={isDarkMode}
                          highlight 
                        />
                        <DetailItem 
                          icon={<FaUserGraduate />} 
                          label="Program & Semester" 
                          value={`${student.class || '—'}${student.semester ? ` · Semester ${toRoman(student.semester)}` : ''}`} 
                          isDarkMode={isDarkMode} 
                        />
                        <DetailItem 
                          icon={<FaEnvelope />} 
                          label="Email" 
                          value={student.email} 
                          isDarkMode={isDarkMode} 
                        />
                        <DetailItem 
                          icon={<FaPhone />} 
                          label="Phone" 
                          value={student.phone} 
                          isDarkMode={isDarkMode} 
                        />
                        <DetailItem 
                          icon={<FaMapMarkerAlt />} 
                          label="Address" 
                          value={student.address} 
                          isDarkMode={isDarkMode} 
                        />
                        <DetailItem 
                          icon={<FaUserGraduate />} 
                          label="Guardian" 
                          value={[student.guardianFirstName, student.guardianLastName].filter(Boolean).join(' ')} 
                          isDarkMode={isDarkMode} 
                        />
                        <DetailItem 
                          icon={<FaPhone />} 
                          label="Guardian Phone" 
                          value={student.guardianPhone} 
                          isDarkMode={isDarkMode} 
                        />
                        <DetailItem 
                          icon={<FaEnvelope />} 
                          label="Guardian Email" 
                          value={student.guardianEmail} 
                          isDarkMode={isDarkMode} 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// Reusable detail item component
const DetailItem = ({ icon, label, value, isDarkMode, highlight }) => (
  <div className="flex items-start gap-2.5">
    <div className={`mt-0.5 text-xs ${
      highlight 
        ? isDarkMode ? 'text-emerald-400' : 'text-emerald-600'
        : isDarkMode ? 'text-gray-500' : 'text-gray-400'
    }`}>
      {icon}
    </div>
    <div className="min-w-0">
      <p className={`text-[10px] uppercase font-semibold tracking-wider mb-0.5 ${
        isDarkMode ? 'text-gray-500' : 'text-gray-400'
      }`}>
        {label}
      </p>
      <p className={`text-sm break-all ${
        highlight 
          ? isDarkMode ? 'text-emerald-300 font-bold font-mono' : 'text-emerald-700 font-bold font-mono'
          : isDarkMode ? 'text-gray-200' : 'text-gray-700'
      }`}>
        {value || '—'}
      </p>
    </div>
  </div>
);

export default StudentList;