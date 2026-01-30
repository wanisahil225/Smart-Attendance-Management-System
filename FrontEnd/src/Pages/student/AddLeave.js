import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import moment from "moment";
import axios from "axios";
import { apiInstance } from "../../utils/interceptor";
const validationSchema = Yup.object().shape({
  date: Yup.date().required("Date is required"),
  reason: Yup.string().required("reason is required"),
});
const AddHoliday = ({ row, close, setValue }) => {
  const token = localStorage.getItem("studenttoken");
  const [initialValues, setInitialValues] = useState({
    date: "",
    reason: "",
  });
  const [editMode,setEditMode] = useState(false)
  useEffect(() => {
    if (row.id) {
      setEditMode(_ => true)
      setInitialValues((prevValues) => ({
        ...prevValues,
        reason: row.reason,
        date: moment(row.date).format("YYYY-MM-DD"),
      }));
    } else {
      setEditMode(_ => false)
    }
  }, []);
  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      const payload = {
        startDate:values.date,
        endDate: values.date,
        reason: values.reason,
      };
      console.log(payload);
      if (!editMode) {
        apiInstance
          .post("/leave", payload)
          .then((res) => {
            setValue((prev) => prev + 1);
            close();
          })
          .catch((error) => {
            console.log(error);
          });
      } else {
           apiInstance
             .put(`/leave/${row.id}`, values)
             .then((res) => {
               setValue((prev) => prev + 1);
               close();
             })
             .catch((error) => {
               console.log(error);
             });
      }
    },
  });
  return (
    <div className="fixed inset-0 flex items-center justify-center ">
      <div className="bg-white p-8 rounded shadow-md w-2/4 relative">
        {/* Close button in the top-right corner */}
        <button
          className="absolute top-0 right-0 m-4 text-gray-500 hover:text-gray-700 cursor-pointer"
          onClick={() => close()}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </button>
        <h1 className="text-2xl font-bold mb-4">Edit Leave</h1>
        <form onSubmit={formik.handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="date"
              className="block text-sm font-medium text-gray-700"
            >
              Date
            </label>
            <input
              type="date"
              id="date"
              name="date"
              value={formik.values.date}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={
                formik.touched.date && formik.errors.date
                  ? "mt-1 p-2 border border-red-500 rounded-md w-full"
                  : "mt-1 p-2 border border-gray-300 rounded-md w-full"
              }
            />
            {formik.touched.date && formik.errors.date && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.date}
              </div>
            )}
          </div>

          {/* Other input field */}
          <div className="mb-4">
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700"
            >
              Reason
            </label>
            <textarea
              type="text"
              id="name"
              name="reason"
              value={formik.values.reason}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={
                formik.touched.reason && formik.errors.reason
                  ? "mt-1 p-2 border border-red-500 rounded-md w-full"
                  : "mt-1 p-2 border border-gray-300 rounded-md w-full"
              }
              rows={3}
              
            />
            {formik.touched.reason && formik.errors.reason && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.reason}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded-md mr-2"
            >
              {row ? "Update" : "Submit"}
            </button>
            <button
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md"
              onClick={() => close()}
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddHoliday;
