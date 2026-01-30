import React, { useEffect, useState } from 'react';
import { useFormik } from "formik";
import * as Yup from "yup";
import { apiInstance } from '../../utils/interceptor';
import moment from 'moment';
import { FaCalendarAlt, FaTimes } from 'react-icons/fa';

const validationSchema = Yup.object().shape({
  date: Yup.date().required("Date is required"),
  name: Yup.string().required("Name is required"),
});

const AddHoliday = ({ row, close, setValue, isDarkMode }) => {
  const [initialValues, setInitialValues] = useState({
    date: "",
    name: "",
  });

  useEffect(() => {
    if (row) {
      setInitialValues({
        name: row.name,
        date: moment(row.date).format("YYYY-MM-DD"),
      });
    }
  }, [row]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      const endpoint = row ? `/school/Holiday/${row.id}` : "/school/Holiday";
      const method = row ? "put" : "post";
      
      apiInstance[method](endpoint, values)
        .then((res) => {
          setValue(prev => prev + 1);
          close();
        })
        .catch((error) => {
          console.error(error);
        });
    },
  });

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm ${
      isDarkMode ? 'bg-black/60' : 'bg-black/30'
    }`}>
      <div className={`relative rounded-2xl p-6 w-full max-w-md transition-all duration-300 ${
        isDarkMode 
          ? 'bg-gray-800/90 border border-gray-700' 
          : 'bg-white/95 border border-gray-200'
      } shadow-xl`}>
        <button
          className={`absolute top-4 right-4 p-2 rounded-full ${
            isDarkMode 
              ? 'hover:bg-gray-700 text-gray-300' 
              : 'hover:bg-gray-200 text-gray-500'
          }`}
          onClick={close}
        >
          <FaTimes />
        </button>
        
        <h1 className={`text-2xl font-bold mb-6 ${
          isDarkMode ? 'text-purple-300' : 'text-purple-600'
        }`}>
          {row ? "Edit Holiday" : "Add New Holiday"}
        </h1>
        
        <form onSubmit={formik.handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="date"
              className={`block mb-2 font-medium ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}
            >
              Date
            </label>
            <div className={`flex items-center border rounded-xl px-3 ${
              formik.touched.date && formik.errors.date 
                ? 'border-red-500' 
                : isDarkMode 
                  ? 'border-gray-600' 
                  : 'border-gray-300'
            }`}>
              <FaCalendarAlt className={`mr-2 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                type="date"
                id="date"
                name="date"
                value={formik.values.date}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full py-3 bg-transparent focus:outline-none ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-800'
                }`}
              />
            </div>
            {formik.touched.date && formik.errors.date && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.date}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="name"
              className={`block mb-2 font-medium ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}
            >
              Holiday Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Enter holiday name"
              className={`w-full py-3 px-4 rounded-xl focus:outline-none ${
                formik.touched.name && formik.errors.name
                  ? 'border border-red-500'
                  : isDarkMode
                    ? 'bg-gray-700/50 border border-gray-600 text-gray-200'
                    : 'bg-white border border-gray-300 text-gray-800'
              }`}
            />
            {formik.touched.name && formik.errors.name && (
              <div className="text-red-500 text-sm mt-1">
                {formik.errors.name}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={close}
              className={`px-5 py-2 rounded-xl font-medium transition-all ${
                isDarkMode 
                  ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' 
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-5 py-2 rounded-xl font-medium transition-all ${
                isDarkMode 
                  ? 'bg-purple-700 hover:bg-purple-600 text-white' 
                  : 'bg-purple-600 hover:bg-purple-500 text-white'
              }`}
            >
              {row ? "Update Holiday" : "Add Holiday"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddHoliday;