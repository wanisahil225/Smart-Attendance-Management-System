import React, { useState, useEffect, useCallback } from "react";
import { IoIosAdd } from "react-icons/io";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaTrash, FaPen, FaCalendarAlt } from "react-icons/fa";
import { apiInstance } from "../../utils/interceptor";
import moment from "moment";
import SuccessModal from "../SuccessModal";
import AddHoliday from "./AddHoliday";
import { useNavigate } from "react-router-dom";

const HolidayList = ({ isDarkMode }) => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [value, setValue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const openModal = (row = null) => {
    setShowModal(true);
    if (row) setEditRow(row);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditRow(null);
  };

  const fetchHolidays = useCallback(() => {
    setIsLoading(true);
    apiInstance
      .get("/school/Holiday")
      .then((res) => {
        setData(res.data.data || []);
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          navigate("/");
        }
        toast.error("Failed to load holiday data");
      })
      .finally(() => setIsLoading(false));
  }, [navigate]);

  useEffect(() => {
    fetchHolidays();
  }, [fetchHolidays, value]);

  const deleteHoliday = useCallback((id) => {
    apiInstance
      .delete(`/school/Holiday/${id}`)
      .then(() => {
        toast.success("Holiday deleted successfully");
        setValue(prev => prev + 1);
      })
      .catch(() => {
        toast.error("Failed to delete holiday");
      });
  }, []);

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
          Holiday List
        </h1>
        
        <button
          onClick={() => openModal()}
          className={`flex items-center px-4 py-2 rounded-lg transition-all mt-4 md:mt-0 ${
            isDarkMode 
              ? 'bg-indigo-700 hover:bg-indigo-600 text-white' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          } hover:scale-105 hover:shadow-lg`}
        >
          <IoIosAdd size={24} className="mr-2" />
          Add Holiday
        </button>
      </div>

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
          <FaCalendarAlt className={`mx-auto text-4xl ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`} />
          <p className="text-xl mt-4">No holidays found</p>
          <p className="mt-2">Add a new holiday using the button above</p>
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
                <th className="py-3 px-4 text-left font-semibold">#</th>
                <th className="py-3 px-4 text-left font-semibold">Date</th>
                <th className="py-3 px-4 text-left font-semibold">Name</th>
                <th className="py-3 px-4 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => (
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
                  <td className="py-3 px-4">{index + 1}</td>
                  <td className="py-3 px-4">
                    {moment(row.date).format("dddd, MMMM Do YYYY")}
                  </td>
                  <td className="py-3 px-4 font-medium">{row.name}</td>
                  <td className="py-3 px-4">
                    <div className="flex space-x-3">
                      <button
                        onClick={() => deleteHoliday(row.id)}
                        className={`p-2 rounded-lg ${
                          isDarkMode 
                            ? 'hover:bg-red-700/50 text-red-400' 
                            : 'hover:bg-red-100 text-red-500'
                        }`}
                        title="Delete holiday"
                      >
                        <FaTrash />
                      </button>
                      <button
                        onClick={() => openModal(row)}
                        className={`p-2 rounded-lg ${
                          isDarkMode 
                            ? 'hover:bg-blue-700/50 text-blue-400' 
                            : 'hover:bg-blue-100 text-blue-500'
                        }`}
                        title="Edit holiday"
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

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={isDarkMode ? "dark" : "light"}
      />

      {showModal && (
        <SuccessModal onClose={closeModal} isDarkMode={isDarkMode}>
          <AddHoliday 
            close={closeModal} 
            row={editRow} 
            setValue={setValue} 
            isDarkMode={isDarkMode}
          />
        </SuccessModal>
      )}
    </div>
  );
};

export default HolidayList;