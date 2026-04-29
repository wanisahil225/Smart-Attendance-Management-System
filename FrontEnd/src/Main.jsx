import React from 'react'
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";
import Login from './Components/Login';
import { Layout } from "./Components/Dashboard/layout";
import RegForm from './Components/Form/RegForm'
import StudentList from './Components/School/StudentList';
import HolidayList from './Components/School/HolidayList';
import Analytics from './Components/Dashboard/Analytics';
import AttendanceLogin from './Components/Attendance/AttLogin';
import Attendance from './Components/Attendance/Attendance';
import Homepage from './Pages/HomePage';
import DailyReport from './Components/DailyReport';
import ChooseUser from './Pages/ChooseUser';
import StudentDashboard from './Pages/student/StudentDashboard';
import Leaves from './Pages/Admin/Leaves';
import AdminRegister from './Pages/AdminRegister';
import AdminApprovals from './Pages/AdminApprovals';
import Announcements from './Pages/Announcements';
import StudentAnnouncements from './Pages/student/StudentAnnouncements';
import StudentAttendance from './Pages/student/StudentAttendance';
import MonthlyReport from './Pages/MonthlyReport';
import AdminManagement from './Pages/AdminManagement';
import TimetableManagement from './Components/School/TimetableManagement';
const Main = () => {
  // const navigate = useNavigate();
  const isAuthenticated = () => {
    // You can implement your actual authentication logic here
    // For now, let's assume a simple check
    return localStorage.getItem("isLoggedIn") === "true";
  };
  const requireAuth = (element) => {

    if (!isAuthenticated()) {
      // Redirect to login if not authenticated
      // navigate("/");
      return null;
    }

    return element;
  };
  const router = createBrowserRouter([
    {
      path: "/",
      element: <Homepage />,
    },
    {
      path: "/choose",
      element: <ChooseUser />,
    },
    {
      path: "/adminLogin",
      element: <Login role="Admin" />,
    },
    {
      path:'/Adminregister',
      element:<AdminRegister/>
    },
    {
      path: "/studentLogin",
      element: <Login role="Student" />,
    },
    //Admin Dashboard
    {
      path: "Dashboard/*",
      element: <Layout />,
      children: [
        {
          index: true,
          element: <Navigate to="Ana" replace />,
        },
        {
          path: "Ana",
          element: <Analytics />,
        },
        {
          path: "List",
          element: <StudentList />,
        },
        {
          path:"Staff",
          element:<AdminManagement/>
        },
        {
          path: "Holidays",
          element: <HolidayList />,
        },
        {
          path: "EditStudent/:userId",
          element: <RegForm />,
        },
        {
          path: "Registration",
          element: <RegForm />,
        },
        {
          path: "DailyReport",
          element: <DailyReport />,
        },
        {
          path: "MontlyReport",
          element: <MonthlyReport />,
        },
        {
          path: "Leaves",
          element: <Leaves />,
        },
        {
          path:'adminrequests',
          element:<AdminApprovals/>
        },
        {
          path:'announcements',
          element:<Announcements/>
        },
        {
          path: "Timetable",
          element: <TimetableManagement />,
        }

        // Add more children routes as needed
      ],
    },
    //StudentDashboard

    {
      path: "StudentDashboard/*",
      element: <StudentDashboard />,
    },
    {
      path: "AttendanceLogin",
      element: <AttendanceLogin />,
    },
    {
      path: "Attendance",
      element: <Attendance />,
    },
    {
      path: "announcements",
      element: <StudentAnnouncements />,
    },
    {
      path: "Reports",
      element: <StudentAttendance />,
    },
  ]);
  return <RouterProvider router={router} />;
}

export default Main