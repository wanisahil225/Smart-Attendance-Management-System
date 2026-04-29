import React, { useEffect, useState, useRef } from "react";
import { apiInstance } from "../utils/interceptor";
import moment from "moment";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { FaFileExcel, FaCalendarAlt } from "react-icons/fa";

const DailyReport = ({ isDarkMode }) => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [date, setDate] = useState(() => {
    const currentDate = new Date();
    return currentDate.toISOString().split('T')[0];
  });
  const tableRef = useRef(null);

  useEffect(() => {
    const fetchData = () => {
      setIsLoading(true);
      apiInstance
        .get("/school/studentsPresent", { params: { date } })
        .then((res) => {
          setData(res.data.students.rows || []);
          setError(null);
        })
        .catch((err) => {
          console.error(err.response);
          setError("Failed to load attendance data. Please try again.");
          setData([]);
        })
        .finally(() => setIsLoading(false));
    };

    fetchData();
    
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [date]);

  const handleExportExcel = () => {
    if (data.length === 0) return;
    
    // Format data for Excel
    const excelData = data.map(student => ({
      "Name": student.Student?.studentName || student.student?.studentName || "N/A",
      "Last Name": student.Student?.parentage || student.student?.parentage || "N/A",
      "In Time": student.InTime ? moment(student.InTime).format("YYYY-MM-DD hh:mm:ss A") : "N/A",
      "Out Time": student.outTime ? moment(student.outTime).format("YYYY-MM-DD hh:mm:ss A") : "N/A"
    }));

    // Create worksheet and workbook
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance Report");
    
    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    
    // Save file
    saveAs(blob, `attendance-report-${date}.xlsx`);
  };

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
            Daily Attendance Report
          </h1>
          
          <div className="flex items-center space-x-3">
            <div className={`flex items-center border rounded-lg px-3 py-2 ${
              isDarkMode 
                ? 'bg-gray-900/50 border-gray-700' 
                : 'bg-white border-gray-300'
            }`}>
              <FaCalendarAlt className={`mr-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <input
                type="date"
                value={date}
              max={new Date().toISOString().split('T')[0]}

                onChange={(e) => setDate(e.target.value)}
                className={`bg-transparent focus:outline-none ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-800'
                }`}
              />
            </div>
            
            <button
              onClick={handleExportExcel}
              disabled={data.length === 0}
              className={`flex items-center px-4 py-2 rounded-lg transition-all ${
                data.length === 0 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:scale-105 hover:shadow-lg'
              } ${
                isDarkMode 
                  ? 'bg-green-700 hover:bg-green-600 text-white' 
                  : 'bg-green-600 hover:bg-green-500 text-white'
              }`}
            >
              <FaFileExcel className="mr-2" />
              Export Excel
            </button>
          </div>
        </div>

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
        ) : data.length === 0 ? (
          <div className={`text-center py-12 rounded-xl ${
            isDarkMode 
              ? 'bg-gray-700/50' 
              : 'bg-gray-100'
          }`}>
            <p className="text-xl">No attendance records found for {date}</p>
          </div>
        ) : (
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
                  <th className="text-left py-4 px-4 font-semibold">Name</th>
                  <th className="text-left py-4 px-4 font-semibold">Last Name</th>
                  <th className="text-left py-4 px-4 font-semibold">In Time</th>
                  <th className="text-left py-4 px-4 font-semibold">Out Time</th>
                </tr>
              </thead>
              <tbody>
                {data.map((student, index) => (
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
                    <td className="py-3 px-4 font-medium">{student.Student?.studentName || student.student?.studentName || "N/A"}</td>
                    <td className="py-3 px-4">{student.Student?.parentage || student.student?.parentage || "N/A"}</td>
                    <td className="py-3 px-4">
                      {student.InTime 
                        ? moment(student.InTime).format("YYYY-MM-DD hh:mm:ss A")
                        : "Not Recorded"}
                    </td>
                    <td className="py-3 px-4">
                      {student.outTime 
                        ? moment(student.outTime).format("YYYY-MM-DD hh:mm:ss A")
                        : "Not Recorded"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className={`mt-6 text-sm ${
          isDarkMode ? 'text-gray-400' : 'text-gray-600'
        }`}>
          <p>Data refreshes automatically every 5 seconds</p>
          <p>Last updated: {moment().format("YYYY-MM-DD hh:mm:ss A")}</p>
        </div>
      </div>
    </div>
  );
};

export default DailyReport;