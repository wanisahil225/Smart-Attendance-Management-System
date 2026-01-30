import React, { useState, useEffect, useCallback } from "react";
import { IoIosAdd } from "react-icons/io";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaTrash, FaPen } from "react-icons/fa6";
import moment from "moment";
import SuccessModal from "../../Components/SuccessModal";
import AddLeave from './AddLeave'
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { apiInstance } from "../../utils/interceptor";
const HolidayList = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [value, setValue] = useState(0);
  const openModal = (row = null) => {
    console.log("Row: ", row);
    setShowModal((_) => null);
    if (row) setEditRow((_) => row);
    setShowModal((_) => true);
  };
  const close = () => {
    setShowModal(false);
    setEditRow(null)
  };
    const token = localStorage.getItem("studenttoken");
  const deleteHoliday = useCallback((id) => {
    if (window.confirm('Are you store you want to delete')) {
      
      apiInstance
        .delete(`/leave/${id}`)
        .then((res) => {
          toast.success("🦄Record Deleted Successfully", {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "light",
          });
          setValue((prev) => prev + 1);
        })
        .catch(() => {
          toast.error("Something Went Wrong", {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "light",
          });
        });
      console.log(id);
    }
  }, []);
  useEffect(() => {
    
      apiInstance
        .get("/leave")
        .then((res) => {
          setData(res.data);
        })
        .catch((error) => {
          if (error.response && error.response.status === 401) {
            navigate("/");
          }
          console.log(error);
        });
     
    
  }, [value]);
  return (
    <div className="overflow-x-auto">
      <div className="flex justify-center items-center">
        <h1 className="font-bold text-2xl my-5">My Leaves</h1>
        <div
          to={"/Dashboard/Registration"}
          onClick={openModal}
          className="absolute right-8 w-24 h-10 bg-blue-500 flex justify-around  items-center"
        >
          <IoIosAdd size={26} />
          <h1>Apply Leave</h1>
        </div>
      </div>
      <table className="min-w-full bg-white border border-gray-300">
        <thead>
          <tr>
            <td className="py-2 px-4 border-b">#</td>

            <td className="py-2 px-4 border-b">Date</td>
            <td className="py-2 px-4 border-b">Reason</td>
            <td className="py-2 px-4 border-b">Status</td>
            <td className="py-2 px-4 border-b">Action</td>
          </tr>
        </thead>
        <tbody className="ml-12">
          {data.map((row, index) => (
            <tr key={index} className={index % 2 === 0 ? "bg-gray-100" : ""}>
              <td className="py-2 px-4 border-b ">{index + 1}</td>

              <td className="py-2 px-4 border-b ">
                {moment(row.date).format("dddd, MMMM Do YYYY")}
              </td>
              <td className="py-2 px-4 border-b">{row.reason}</td>
              <td className="py-2 px-4 border-b">{row.status}</td>
              <td className="py-2 px-4 border-b flex justify-around">
                <FaTrash
                  className={`cursor-pointer ${
                    row.status === "approved" || row.status === "rejected"
                      ? "opacity-50 pointer-events-none"
                      : ""
                  }`}
                  onClick={() => deleteHoliday(row.id)}
                />
                <FaPen
                  className={`cursor-pointer ${
                    row.status === "approved" || row.status === "rejected"
                      ? "opacity-50 pointer-events-none"
                      : ""
                  }`}
                  onClick={() => openModal(row)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ToastContainer />
      {showModal && (
        <SuccessModal>
          {showModal && (
            <AddLeave close={close} row={editRow} setValue={setValue} />
          )}
        </SuccessModal>
      )}
    </div>
  );
};

export default HolidayList;
