import React, { useEffect, useState, useRef } from "react";
import { apiInstance } from "../utils/interceptor";
import moment from "moment";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { FaFileExcel, FaCalendarAlt, FaUser, FaSchool, FaDownload } from "react-icons/fa";

const MonthlyReport = ({ isDarkMode }) => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const tableRef = useRef(null);

  // Generate year options (current year and past 5 years)
  const yearOptions = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);
  
  // Month options
  const monthOptions = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  // Fetch unique classes
  useEffect(() => {
    const fetchClasses = async () => {
      setLoadingClasses(true);
      try {
        const response = await apiInstance.get("/school/classes");
        setClasses(response.data.classes || []);
      } catch (err) {
        console.error("Error fetching classes:", err);
        setError("Failed to load classes");
      } finally {
        setLoadingClasses(false);
      }
    };

    fetchClasses();
  }, []);

  // Fetch students when class is selected
  useEffect(() => {
    if (selectedClass) {
      const fetchStudents = async () => {
        setLoadingStudents(true);
        try {
          const response = await apiInstance.get(`/school/students`, {
            params: { class: selectedClass }
          });
          setStudents(response.data.students || []);
          setSelectedStudent(""); // Reset student selection
        } catch (err) {
          console.error("Error fetching students:", err);
          setError("Failed to load students");
        } finally {
          setLoadingStudents(false);
        }
      };

      fetchStudents();
    } else {
      setStudents([]);
      setSelectedStudent("");
    }
  }, [selectedClass]);

  // Fetch monthly report data
  const fetchMonthlyReport = async () => {
    if (!selectedClass || !selectedStudent || !selectedYear || !selectedMonth) {
      setError("Please select all required fields");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await apiInstance.get("/school/monthlyReport", {
        params: {
          studentId: selectedStudent,
          year: selectedYear,
          month: selectedMonth
        }
      });

      setReportData(response.data.report || []);
    } catch (err) {
      console.error("Error fetching monthly report:", err);
      setError("Failed to load monthly report. Please try again.");
      setReportData([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Get status color and text
  const getStatusInfo = (status) => {
    switch (status) {
      case 'Present':
        return { color: 'text-green-600', bgColor: 'bg-green-100', text: 'Present' };
      case 'Absent':
        return { color: 'text-red-600', bgColor: 'bg-red-100', text: 'Absent' };
      case 'Holiday':
        return { color: 'text-blue-600', bgColor: 'bg-blue-100', text: 'Holiday' };
      case 'Leave':
        return { color: 'text-yellow-600', bgColor: 'bg-yellow-100', text: 'Leave' };
      default:
        return { color: 'text-gray-600', bgColor: 'bg-gray-100', text: 'Unknown' };
    }
  };

  // Export to Excel
  const handleExportExcel = () => {
    if (reportData.length === 0) return;

    const selectedStudentData = students.find(s => s.id === selectedStudent);
    const monthName = monthOptions.find(m => m.value === selectedMonth)?.label;

    // Format data for Excel
    const excelData = reportData.map(record => ({
      "Date": moment(record.date).format("YYYY-MM-DD"),
      "Day": moment(record.date).format("dddd"),
      "Status": record.status,
      "In Time": record.inTime ? moment(record.inTime).format("hh:mm:ss A") : "N/A",
      "Out Time": record.outTime ? moment(record.outTime).format("hh:mm:ss A") : "N/A",
      "Holiday Name": record.holidayName || "N/A",
      "Leave Reason": record.leaveReason || "N/A"
    }));

    // Create worksheet and workbook
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Monthly Report");

    // Add summary sheet
    const summary = {
      "Student Name": selectedStudentData?.studentName || "N/A",
      "Class": selectedClass,
      "Month": monthName,
      "Year": selectedYear,
      "Total Days": reportData.length,
      "Present Days": reportData.filter(r => r.status === 'Present').length,
      "Absent Days": reportData.filter(r => r.status === 'Absent').length,
      "Holiday Days": reportData.filter(r => r.status === 'Holiday').length,
      "Leave Days": reportData.filter(r => r.status === 'Leave').length,
      "Attendance Percentage": reportData.length > 0 ? 
        ((reportData.filter(r => r.status === 'Present').length / 
          reportData.filter(r => r.status !== 'Holiday').length) * 100).toFixed(2) + '%' : '0%'
    };

    const summarySheet = XLSX.utils.json_to_sheet([summary]);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { 
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" 
    });

    // Save file
    saveAs(blob, `monthly-report-${selectedStudentData?.studentName || 'student'}-${monthName}-${selectedYear}.xlsx`);
  };

  // Calculate summary statistics
  const getSummaryStats = () => {
    const totalDays = reportData.length;
    const presentDays = reportData.filter(r => r.status === 'Present').length;
    const absentDays = reportData.filter(r => r.status === 'Absent').length;
    const holidayDays = reportData.filter(r => r.status === 'Holiday').length;
    const leaveDays = reportData.filter(r => r.status === 'Leave').length;
    const workingDays = totalDays - holidayDays;
    const attendancePercentage = workingDays > 0 ? ((presentDays / workingDays) * 100).toFixed(2) : 0;

    return {
      totalDays,
      presentDays,
      absentDays,
      holidayDays,
      leaveDays,
      workingDays,
      attendancePercentage
    };
  };

  const stats = getSummaryStats();

  return (
    <div className={`min-h-full p-4 lg:p-6 transition-all duration-500 ${
      isDarkMode ? 'text-gray-200' : 'text-gray-800'
    }`}>
      <div className={`rounded-2xl p-4 lg:p-6 backdrop-blur-md shadow-xl ${
        isDarkMode 
          ? 'bg-gray-800/70 border border-gray-700' 
          : 'bg-white/80 border border-gray-200'
      }`}>
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <h1 className={`text-2xl lg:text-3xl font-bold ${
            isDarkMode ? 'text-purple-300' : 'text-purple-600'
          } mb-4 md:mb-0`}>
            Monthly Attendance Report
          </h1>
        </div>

        {/* Filter Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          {/* Class Dropdown */}
          <div className={`border rounded-lg ${
            isDarkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-white border-gray-300'
          }`}>
            <div className="flex items-center px-3 py-2">
              <FaSchool className={`mr-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className={`bg-transparent focus:outline-none w-full ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-800'
                }`}
                disabled={loadingClasses}
              >
                <option value="">Select Class</option>
                {classes.map((cls) => (
                  <option key={cls} value={cls} className={isDarkMode ? 'bg-gray-800' : 'bg-white'}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Student Dropdown */}
          <div className={`border rounded-lg ${
            isDarkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-white border-gray-300'
          }`}>
            <div className="flex items-center px-3 py-2">
              <FaUser className={`mr-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className={`bg-transparent focus:outline-none w-full ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-800'
                }`}
                disabled={!selectedClass || loadingStudents}
              >
                <option value="">Select Student</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id} className={isDarkMode ? 'bg-gray-800' : 'bg-white'}>
                    {student.studentName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Year Dropdown */}
          <div className={`border rounded-lg ${
            isDarkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-white border-gray-300'
          }`}>
            <div className="flex items-center px-3 py-2">
              <FaCalendarAlt className={`mr-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className={`bg-transparent focus:outline-none w-full ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-800'
                }`}
              >
                {yearOptions.map((year) => (
                  <option key={year} value={year} className={isDarkMode ? 'bg-gray-800' : 'bg-white'}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Month Dropdown */}
          <div className={`border rounded-lg ${
            isDarkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-white border-gray-300'
          }`}>
            <div className="flex items-center px-3 py-2">
              <FaCalendarAlt className={`mr-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className={`bg-transparent focus:outline-none w-full ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-800'
                }`}
              >
                {monthOptions.map((month) => (
                  <option key={month.value} value={month.value} className={isDarkMode ? 'bg-gray-800' : 'bg-white'}>
                    {month.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Generate Report Button */}
          <div className="flex space-x-2">
            <button
              onClick={fetchMonthlyReport}
              disabled={!selectedClass || !selectedStudent || isLoading}
              className={`flex items-center px-4 py-2 rounded-lg transition-all flex-1 ${
                !selectedClass || !selectedStudent || isLoading
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:scale-105 hover:shadow-lg'
              } ${
                isDarkMode 
                  ? 'bg-purple-700 hover:bg-purple-600 text-white' 
                  : 'bg-purple-600 hover:bg-purple-500 text-white'
              }`}
            >
              <FaDownload className="mr-2" />
              Generate
            </button>
          </div>
        </div>

        {/* Summary Statistics */}
        {reportData.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-100'}`}>
              <div className="text-sm text-gray-500">Total Days</div>
              <div className="text-xl font-bold">{stats.totalDays}</div>
            </div>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-green-900/30' : 'bg-green-100'}`}>
              <div className="text-sm text-green-600">Present</div>
              <div className="text-xl font-bold text-green-600">{stats.presentDays}</div>
            </div>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-red-900/30' : 'bg-red-100'}`}>
              <div className="text-sm text-red-600">Absent</div>
              <div className="text-xl font-bold text-red-600">{stats.absentDays}</div>
            </div>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-blue-900/30' : 'bg-blue-100'}`}>
              <div className="text-sm text-blue-600">Holidays</div>
              <div className="text-xl font-bold text-blue-600">{stats.holidayDays}</div>
            </div>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-yellow-900/30' : 'bg-yellow-100'}`}>
              <div className="text-sm text-yellow-600">Leave</div>
              <div className="text-xl font-bold text-yellow-600">{stats.leaveDays}</div>
            </div>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-purple-900/30' : 'bg-purple-100'}`}>
              <div className="text-sm text-purple-600">Attendance %</div>
              <div className="text-xl font-bold text-purple-600">{stats.attendancePercentage}%</div>
            </div>
          </div>
        )}

        {/* Export Button */}
        {reportData.length > 0 && (
          <div className="flex justify-end mb-6">
            <button
              onClick={handleExportExcel}
              className={`flex items-center px-4 py-2 rounded-lg transition-all hover:scale-105 hover:shadow-lg ${
                isDarkMode 
                  ? 'bg-green-700 hover:bg-green-600 text-white' 
                  : 'bg-green-600 hover:bg-green-500 text-white'
              }`}
            >
              <FaFileExcel className="mr-2" />
              Export Excel
            </button>
          </div>
        )}

        {error && (
          <div className={`p-4 rounded-xl mb-6 ${
            isDarkMode 
              ? 'bg-red-900/50 border border-red-700 text-red-200' 
              : 'bg-red-100 border border-red-300 text-red-700'
          }`}>
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
          </div>
        ) : reportData.length === 0 && selectedClass && selectedStudent ? (
          <div className={`text-center py-12 rounded-xl ${
            isDarkMode ? 'bg-gray-700/50' : 'bg-gray-100'
          }`}>
            <p className="text-xl">No records found for the selected criteria</p>
          </div>
        ) : reportData.length > 0 ? (
          <div className="overflow-x-auto">
            <table 
              ref={tableRef}
              className="w-full min-w-full rounded-xl overflow-hidden"
            >
              <thead>
                <tr className={`${
                  isDarkMode 
                    ? 'bg-gray-700 text-gray-300' 
                    : 'bg-purple-100 text-purple-800'
                }`}>
                  <th className="text-left py-4 px-4 font-semibold">Date</th>
                  <th className="text-left py-4 px-4 font-semibold">Day</th>
                  <th className="text-left py-4 px-4 font-semibold">Status</th>
                  <th className="text-left py-4 px-4 font-semibold">In Time</th>
                  <th className="text-left py-4 px-4 font-semibold">Out Time</th>
                  <th className="text-left py-4 px-4 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((record, index) => {
                  const statusInfo = getStatusInfo(record.status);
                  return (
                    <tr 
                      key={index}
                      className={`${
                        index % 2 === 0 
                          ? isDarkMode 
                            ? 'bg-gray-800/50' 
                            : 'bg-gray-50' 
                          : isDarkMode 
                            ? 'bg-gray-700/30' 
                            : 'bg-white'
                      } border-b ${
                        isDarkMode 
                          ? 'border-gray-700' 
                          : 'border-gray-200'
                      }`}
                    >
                      <td className="py-3 px-4 font-medium">
                        {moment(record.date).format("DD-MM-YYYY")}
                      </td>
                      <td className="py-3 px-4">
                        {moment(record.date).format("dddd")}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          isDarkMode ? statusInfo.color : statusInfo.color
                        } ${isDarkMode ? 'bg-gray-700' : statusInfo.bgColor}`}>
                          {statusInfo.text}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {record.inTime 
                          ? moment(record.inTime).format("hh:mm:ss A")
                          : "N/A"}
                      </td>
                      <td className="py-3 px-4">
                        {record.outTime 
                          ? moment(record.outTime).format("hh:mm:ss A")
                          : "N/A"}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {record.status === 'Holiday' && record.holidayName ? (
                          <span className="text-blue-600">{record.holidayName}</span>
                        ) : record.status === 'Leave' && record.leaveReason ? (
                          <span className="text-yellow-600">{record.leaveReason}</span>
                        ) : (
                          <span className="text-gray-500">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}

        {reportData.length > 0 && (
          <div className={`mt-6 text-sm ${
            isDarkMode ? 'text-gray-400' : 'text-gray-600'
          }`}>
            <p>Last updated: {moment().format("YYYY-MM-DD hh:mm:ss A")}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MonthlyReport;