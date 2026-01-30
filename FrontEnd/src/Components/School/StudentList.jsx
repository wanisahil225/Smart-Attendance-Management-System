import React, { useState, useEffect, useCallback } from "react";
import { FaTrash, FaPen, FaUserGraduate, FaSearch } from 'react-icons/fa';
import { IoIosAdd } from "react-icons/io";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { apiInstance } from "../../utils/interceptor";
import LoadingSpinner from "../LoadingSpinner";

const StudentList = ({ isDarkMode }) => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [value, setValue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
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

  // Filter students based on search term
  const filteredStudents = data.filter(student => 
    student.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.parentage.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.class.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.aadhaarNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`rounded-2xl p-4 lg:p-6 backdrop-blur-md shadow-xl ${
      isDarkMode 
        ? 'bg-gray-800/70 border border-gray-700' 
        : 'bg-white/80 border border-gray-200'
    }`}>
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h1 className={`text-2xl lg:text-3xl font-bold ${
          isDarkMode ? 'text-purple-300' : 'text-purple-600'
        }`}>
          Registered Students
        </h1>
        
        <div className="flex flex-col sm:flex-row gap-3 mt-4 md:mt-0">
          <div className={`flex items-center border rounded-xl px-3 py-2 ${
            isDarkMode 
              ? 'bg-gray-900/50 border-gray-700' 
              : 'bg-white border-gray-300'
          }`}>
            <FaSearch className={`mr-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`bg-transparent focus:outline-none w-40 ${
                isDarkMode ? 'text-gray-200' : 'text-gray-800'
              }`}
            />
          </div>
          
          <Link
            to={"/Dashboard/Registration"}
            className={`flex items-center px-4 py-2 rounded-lg transition-all ${
              isDarkMode 
                ? 'bg-indigo-700 hover:bg-indigo-600 text-white' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            } hover:scale-105 hover:shadow-lg`}
          >
            <IoIosAdd size={24} className="mr-2" />
            Add Student
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner isDarkMode={isDarkMode} />
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className={`text-center py-12 rounded-xl ${
          isDarkMode 
            ? 'bg-gray-700/50' 
            : 'bg-gray-100'
        }`}>
          <FaUserGraduate className={`mx-auto text-4xl ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`} />
          <p className="text-xl mt-4">
            {searchTerm ? "No matching students found" : "No students registered"}
          </p>
          <p className="mt-2">
            {searchTerm ? "Try a different search term" : "Add a new student using the button above"}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl">
          <table className={`w-full min-w-full ${
            isDarkMode ? 'text-gray-300' : 'text-gray-800'
          }`}>
            <thead>
              <tr className={`${
                isDarkMode 
                  ? 'bg-gray-700 text-gray-300' 
                  : 'bg-purple-100 text-purple-800'
              }`}>
                <th className="py-3 px-4 text-left font-semibold">Name</th>
                <th className="py-3 px-4 text-left font-semibold">Parentage</th>
                <th className="py-3 px-4 text-left font-semibold">Class</th>
                <th className="py-3 px-4 text-left font-semibold">Aadhar ID</th>
                <th className="py-3 px-4 text-left font-semibold">Email</th>
                <th className="py-3 px-4 text-left font-semibold">Phone</th>
                <th className="py-3 px-4 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student, index) => (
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
                  <td className="py-3 px-4 font-medium">{student.studentName}</td>
                  <td className="py-3 px-4">{student.parentage}</td>
                  <td className="py-3 px-4">{student.class}</td>
                  <td className="py-3 px-4">{student.aadhaarNumber}</td>
                  <td className="py-3 px-4">{student.email}</td>
                  <td className="py-3 px-4">{student.phone}</td>
                  <td className="py-3 px-4">
                    <div className="flex space-x-3">
                      <button
                        onClick={() => deleteStudent(student.id, student.studentName)}
                        className={`p-2 rounded-lg ${
                          isDarkMode 
                            ? 'hover:bg-red-700/50 text-red-400' 
                            : 'hover:bg-red-100 text-red-500'
                        }`}
                        title="Delete student"
                      >
                        <FaTrash />
                      </button>
                      <button
                        onClick={() => navigate("/Dashboard/EditStudent/" + student.id)}
                        className={`p-2 rounded-lg ${
                          isDarkMode 
                            ? 'hover:bg-blue-700/50 text-blue-400' 
                            : 'hover:bg-blue-100 text-blue-500'
                        }`}
                        title="Edit student"
                      >
                        <FaPen />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StudentList;