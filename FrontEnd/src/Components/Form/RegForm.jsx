import React, { useEffect, useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { apiInstance } from '../../utils/interceptor';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from "react-toastify";
import axios from 'axios';

const SuccessModal = ({ children }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded-lg shadow-xl">
      {children}
    </div>
  </div>
);

const AttendanceId = ({ close, appId }) => (
  <div className="text-center">
    <h3 className="text-lg font-semibold mb-4">Registration Successful!</h3>
    <p className="mb-4">Application ID: {appId}</p>
    <button onClick={close} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
      OK
    </button>
  </div>
);

// Enhanced validation schema
const validationSchema = Yup.object({
  studentName: Yup.string()
    .required('Student name is required')
    .max(30, "Student name should not exceed 30 characters")
    .matches(/^[a-zA-Z\s]+$/, "Student name should contain only letters"),
  class: Yup.string().required("Program is required"),
  semester: Yup.string().required("Semester is required"),
  gender: Yup.string().required("Gender is required"),
  parentage: Yup.string()
    .required("Last name is required")
    .max(50, "Last name should not exceed 50 characters"),
  guardianFirstName: Yup.string()
    .required("Guardian first name is required")
    .max(50, "Should not exceed 50 characters")
    .matches(/^[a-zA-Z\s]+$/, "Should contain only letters"),
  guardianLastName: Yup.string()
    .required("Guardian last name is required")
    .max(50, "Should not exceed 50 characters")
    .matches(/^[a-zA-Z\s]+$/, "Should contain only letters"),
  guardianPhone: Yup.string()
    .required("Guardian phone number is required")
    .matches(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  guardianEmail: Yup.string()
    .email("Please enter a valid email address"),
  guardianAddress: Yup.string()
    .max(200, "Should not exceed 200 characters"),
  aadhaarNumber: Yup.string()
    .required("Aadhaar number is required")
    .matches(/^\d{12}$/, "Aadhaar must be exactly 12 digits"),
  phone: Yup.string()
    .required("Phone number is required")
    .matches(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  address: Yup.string()
    .required("Address is required")
    .max(200, "Address should not exceed 200 characters"),
  email: Yup.string()
    .required("Email is required")
    .email("Please enter a valid email address"),
  isoTemplate: Yup.string().required("Fingerprint capture is required")
});

// Custom Fingerprint SVG Component
const FingerprintIcon = ({ isScanned, onClick, isLoading }) => (
  <div 
    onClick={onClick}
    className={`
      relative cursor-pointer transition-all duration-300 transform hover:scale-105
      ${isScanned ? 'text-green-500' : 'text-gray-400 hover:text-blue-500'}
      ${isLoading ? 'animate-pulse' : ''}
    `}
  >
    <svg
      width="80"
      height="80"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4" />
      <path d="M5 19.5C5.5 18 6 15 6 12c0-.7.12-1.37.34-2" />
      <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" />
      <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" />
      <path d="M8.65 22c.21-.66.45-1.32.57-2" />
      <path d="M14 13.12c0 2.38 0 6.38-1 8.88" />
      <path d="M2 16h.01" />
      <path d="M21.8 16c.2-2 .131-5.354 0-6" />
      <path d="M9 6.8a6 6 0 0 1 9 5.2c0 .47 0 1.17-.02 2" />
    </svg>
    {isScanned && (
      <div className="absolute -top-1 -right-1 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <polyline points="20,6 9,17 4,12"></polyline>
        </svg>
      </div>
    )}
    {isLoading && (
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )}
  </div>
);

const RegForm = () => {
  const navigate = useNavigate();
  const [succesRes, setSuccessResp] = useState({ show: false, ApplicationId: 0 });
  const [isFingerScanned, setIsFingerScanned] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const { userId } = useParams();
  
  const [initialValues, setIntialValues] = useState({
    studentName: "",
    class: "",
    parentage: "",
    aadhaarNumber: "",
    semester: "",
    gender: "",
    phone: "",
    address: "",
    email: "",
    guardianFirstName: "",
    guardianLastName: "",
    guardianPhone: "",
    guardianEmail: "",
    guardianAddress: "",
    isoTemplate: ''
  });

  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      setSubmitting(true);
      
      if (userId) {
        await apiInstance.put(`/school/Student/${userId}`, {
          ...values,
        });
        toast.success("🦄 Record Updated Successfully", {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "light",
        });
        navigate('/Dashboard/list');
      } else {
        const res = await apiInstance.post("/School/registerStudent", {
          ...values,
        });
        toast.success("🎉 Student registered successfully!", {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "light",
        });
        console.log("Registration response:", res.data);
        setSuccessResp({ show: true, ApplicationId: res.data.aadhaarNumber || res.data.student?.aadhaarNumber || "N/A" });
      }
    } catch (error) {
      console.error(error);
      const errorMessage = error?.response?.data?.message || "Registration failed. Please try again.";
      toast.error(`❌ ${errorMessage}`, {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getFingerData = async (setFieldValue, setFieldError) => {
    try {
      setIsCapturing(true);
      setFieldError("isoTemplate", ""); // Clear any previous errors
      
      const fingerData = await axios.post("https://localhost:8003/mfs100/capture", {
        Quality: 60,
        TimeOut: 10,
      });

      const isoTemplateValue = fingerData.data.IsoTemplate;
      setFieldValue("isoTemplate", isoTemplateValue);
      setIsFingerScanned(true);
      console.log(fingerData.data.IsoTemplate);
      
      toast.success("✅ Fingerprint captured successfully!", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
      });
      
    } catch (error) {
      console.error("Fingerprint capture error:", error.response);
      setIsFingerScanned(false);
      setFieldError("isoTemplate", "Failed to capture fingerprint. Please try again.");
      
      toast.error("❌ Fingerprint capture failed. Please try again.", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "light",
      });
    } finally {
      setIsCapturing(false);
    }
  };

  useEffect(() => {
    if (userId) {
      apiInstance.get(`school/Student/${userId}`)
        .then((res) => {
          setIntialValues(res.data.response);
          if (res.data.response.isoTemplate) {
            setIsFingerScanned(true);
          }
        })
        .catch((error) => {
          console.error(error);
        });
    }
  }, [userId]);

  const onOkay = () => {
    setSuccessResp({ show: false, ApplicationId: 0 });
    navigate("/Dashboard/list");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize={true}
        >
          {({ setFieldValue, setFieldError, isSubmitting, errors, touched, values }) => (
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-12 text-center">
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
                  Student Registration
                </h1>
                <p className="text-blue-100 text-lg">
                  Complete the form below to register a new student
                </p>
              </div>

              {/* Form */}
              <div className="p-8">
                <Form className="space-y-8">
                  {/* Personal Information Section */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <div className="w-2 h-5 bg-blue-500 rounded-full mr-2"></div>
                      Personal Information
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* First Name */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">First Name *</label>
                        <Field type="text" placeholder="Enter first name" name="studentName"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.studentName && touched.studentName ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="studentName" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Last Name */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Last Name *</label>
                        <Field type="text" name="parentage" placeholder="Enter last name"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.parentage && touched.parentage ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="parentage" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Gender */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Gender *</label>
                        <Field as="select" name="gender"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.gender && touched.gender ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`}>
                          <option value="" disabled>Select</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </Field>
                        <ErrorMessage name="gender" component="div" className="text-red-500 text-xs" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      {/* Program & Section */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Program & Section *</label>
                        <Field as="select" name="class"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.class && touched.class ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`}>
                          <option value="" disabled>Select</option>
                          <optgroup label="BCA">
                            <option value="BCA-A">BCA - Sec A</option>
                            <option value="BCA-B">BCA - Sec B</option>
                            <option value="BCA-C">BCA - Sec C</option>
                            <option value="BCA-D">BCA - Sec D</option>
                          </optgroup>
                          <optgroup label="BBA">
                            <option value="BBA-A">BBA - Sec A</option>
                            <option value="BBA-B">BBA - Sec B</option>
                            <option value="BBA-C">BBA - Sec C</option>
                            <option value="BBA-D">BBA - Sec D</option>
                          </optgroup>
                          <optgroup label="BA">
                            <option value="BA-A">BA - Sec A</option>
                            <option value="BA-B">BA - Sec B</option>
                            <option value="BA-C">BA - Sec C</option>
                            <option value="BA-D">BA - Sec D</option>
                          </optgroup>
                          <optgroup label="MCA">
                            <option value="MCA-A">MCA - Sec A</option>
                            <option value="MCA-B">MCA - Sec B</option>
                            <option value="MCA-C">MCA - Sec C</option>
                            <option value="MCA-D">MCA - Sec D</option>
                          </optgroup>
                        </Field>
                        <ErrorMessage name="class" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Semester */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Semester *</label>
                        <Field as="select" name="semester"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.semester && touched.semester ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`}>
                          <option value="" disabled>Select</option>
                          <option value="1">Semester I</option>
                          <option value="2">Semester II</option>
                          <option value="3">Semester III</option>
                          <option value="4">Semester IV</option>
                          {!values.class?.startsWith('MCA') && (
                            <>
                              <option value="5">Semester V</option>
                              <option value="6">Semester VI</option>
                            </>
                          )}
                        </Field>
                        <ErrorMessage name="semester" component="div" className="text-red-500 text-xs" />
                      </div>
                    </div>
                  </div>

                  {/* Parent / Guardian Information Section */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <div className="w-2 h-5 bg-orange-500 rounded-full mr-2"></div>
                      Parent / Guardian Information
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {/* Guardian First Name */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">First Name *</label>
                        <Field type="text" name="guardianFirstName" placeholder="Enter first name"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.guardianFirstName && touched.guardianFirstName ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="guardianFirstName" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Guardian Last Name */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Last Name *</label>
                        <Field type="text" name="guardianLastName" placeholder="Enter last name"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.guardianLastName && touched.guardianLastName ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="guardianLastName" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Guardian Phone */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Phone Number *</label>
                        <Field type="tel" name="guardianPhone" placeholder="Enter 10-digit phone number"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.guardianPhone && touched.guardianPhone ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="guardianPhone" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Guardian Email */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Email Address</label>
                        <Field type="email" name="guardianEmail" placeholder="Enter email address"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.guardianEmail && touched.guardianEmail ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="guardianEmail" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Guardian Address */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Address</label>
                        <Field type="text" name="guardianAddress" placeholder="Enter guardian address"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.guardianAddress && touched.guardianAddress ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="guardianAddress" component="div" className="text-red-500 text-xs" />
                      </div>
                    </div>
                  </div>

                  {/* Student Contact Information Section */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <div className="w-2 h-5 bg-green-500 rounded-full mr-2"></div>
                      Student Contact Information
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Phone */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Phone Number *</label>
                        <Field type="tel" name="phone" placeholder="Enter 10-digit phone number"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.phone && touched.phone ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="phone" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Email */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Email Address *</label>
                        <Field type="email" name="email" placeholder="Enter email address"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.email && touched.email ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="email" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Aadhaar Number */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Aadhaar Number *</label>
                        <Field type="text" name="aadhaarNumber" placeholder="Enter 12-digit Aadhaar number"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.aadhaarNumber && touched.aadhaarNumber ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="aadhaarNumber" component="div" className="text-red-500 text-xs" />
                      </div>

                      {/* Address */}
                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-gray-700">Address *</label>
                        <Field type="text" name="address" placeholder="Enter complete address"
                          className={`w-full px-3 py-2 text-sm rounded-lg border-2 transition-colors duration-200 focus:outline-none ${
                            errors.address && touched.address ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-blue-500'
                          }`} />
                        <ErrorMessage name="address" component="div" className="text-red-500 text-xs" />
                      </div>
                    </div>
                  </div>

                  {/* Biometric Section */}
                  <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-6 border-2 border-dashed border-purple-200">
                    <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                      <div className="w-2 h-6 bg-purple-500 rounded-full mr-3"></div>
                      Biometric Authentication
                    </h2>
                    
                    <div className="flex flex-col items-center space-y-4">
                      <div className="text-center">
                        <label className="block text-sm font-semibold text-gray-700 mb-4">
                          Fingerprint Capture *
                        </label>
                        <div className="flex flex-col items-center space-y-4">
                          <FingerprintIcon
                            isScanned={isFingerScanned}
                            onClick={() => getFingerData(setFieldValue, setFieldError)}
                            isLoading={isCapturing}
                          />
                          <div className="text-center">
                            <p className={`text-sm font-medium ${
                              isFingerScanned ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              {isCapturing ? 'Capturing fingerprint...' :
                               isFingerScanned ? 'Fingerprint captured successfully' :
                               'Click to capture fingerprint'}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              Place your finger on the scanner when prompted
                            </p>
                          </div>
                        </div>
                        <ErrorMessage
                          name="isoTemplate"
                          component="div"
                          className="text-red-500 text-sm font-medium mt-2"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-end pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="px-8 py-3 bg-gray-500 text-white font-semibold rounded-lg shadow-lg hover:bg-gray-600 transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-gray-300"
                    >
                      Reset Form
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`px-8 py-3 font-semibold rounded-lg shadow-lg transition-all duration-200 focus:outline-none focus:ring-4 ${
                        isSubmitting
                          ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white focus:ring-blue-300'
                      }`}
                    >
                      {isSubmitting ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Processing...</span>
                        </div>
                      ) : (
                        userId ? "Update Student" : "Register Student"
                      )}
                    </button>
                  </div>
                </Form>
              </div>
            </div>
          )}
        </Formik>

        {/* Success Modal */}
        {succesRes.show && (
          <SuccessModal>
            <AttendanceId close={onOkay} appId={succesRes.ApplicationId} />
          </SuccessModal>
        )}
      </div>
    </div>
  );
};

export default RegForm;