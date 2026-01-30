import { useState } from 'react';
import {
    CssBaseline,
    Box,
    Toolbar,
    List,
    Typography,
    Divider,
    IconButton,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import StudentSideBar from './StudentSideBar';
import { Navigate, Route, Routes } from 'react-router-dom';
import StudentHomePage from './StudentHomePage';
import StudentProfile from './StudentProfile';
import Logout from '../Logout'
import AccountMenu from '../../Components/shared/AccountMenu';
import { AppBar, Drawer } from "../../Components/shared/styles";
import StudentLeave from './StudentLeave'
import AdminRegister from '../AdminRegister';
import StudentAnnouncements from './StudentAnnouncements';
import StudentAttendance from './StudentAttendance';
import React from 'react';
import {    Button, Avatar, Paper } from '@mui/material';
import { FaUserGraduate, FaSchool } from 'react-icons/fa';

const Header = ({ isDarkMode = false, onLogout }) => {
  const handleLogout = () => {
    localStorage.removeItem('isSuperAdmin');
    localStorage.removeItem('token');
    window.location = '/';
  };

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        py: 2,
        px: 3,
        background: isDarkMode
          ? 'linear-gradient(to right, #1f2937, #4c1d95, #3730a3)'
          : 'linear-gradient(to right, #f1f5f9, #dbeafe, #e9d5ff)',
        transition: 'all 0.5s',
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          maxWidth: '1280px',
          mx: 'auto',
          display: 'flex',
          justifyContent: 'space-between',
          width: '100%',
        }}
      >
        {/* Left side - Logo & Title */}
        <Box display="flex" alignItems="center" gap={2}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              backdropFilter: 'blur(8px)',
              bgcolor: isDarkMode ? 'rgba(49, 46, 129, 0.5)' : 'rgba(255,255,255,0.8)',
              boxShadow: 3,
            }}
          >
            <FaSchool
              style={{
                fontSize: 24,
                color: isDarkMode ? '#d8b4fe' : '#7c3aed',
              }}
            />
          </Box>
          <Box>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ color: isDarkMode ? '#fff' : '#1f2937' }}
            >
              School Attendance
            </Typography>
            <Typography variant="caption" sx={{ color: isDarkMode ? '#d1d5db' : '#4b5563' }}>
              Biometric Management System
            </Typography>
          </Box>
        </Box>

        {/* Right side - Institute Info, Avatar, Logout */}
        <Box display="flex" alignItems="center" gap={2}>
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 1,
              borderRadius: 3,
              backdropFilter: 'blur(8px)',
              bgcolor: isDarkMode ? 'rgba(49, 46, 129, 0.5)' : 'rgba(255,255,255,0.8)',
              boxShadow: 3,
            }}
          >
            <FaUserGraduate
              style={{ color: isDarkMode ? '#d8b4fe' : '#7c3aed' }}
            />
            <Typography
              variant="body2"
              fontWeight={500}
              sx={{ color: isDarkMode ? '#fff' : '#1f2937' }}
            >
              Student
            </Typography>
          </Box>

          <Avatar
            sx={{
              width: 40,
              height: 40,
              fontWeight: 'bold',
              bgcolor: isDarkMode ? 'rgba(49, 46, 129, 0.5)' : 'rgba(255,255,255,0.8)',
              color: isDarkMode ? '#d8b4fe' : '#7c3aed',
              backdropFilter: 'blur(8px)',
              boxShadow: 3,
            }}
          >
            A
          </Avatar>

          <Button
            variant="contained"
            onClick={handleLogout}
            sx={{
              textTransform: 'none',
              fontWeight: 500,
              px: 2,
              py: 1,
              borderRadius: 3,
              bgcolor: isDarkMode ? '#dc2626' : '#fee2e2',
              color: isDarkMode ? '#fff' : '#b91c1c',
              '&:hover': {
                bgcolor: isDarkMode ? '#b91c1c' : '#fecaca',
              },
            }}
          >
            Logout
          </Button>
        </Box>
      </Toolbar>
    </Paper>
  );
};



const StudentDashboard = () => {
    const [open, setOpen] = useState(true);
    const toggleDrawer = () => {
        setOpen(!open);
    };

    return (
      <>
        <Box sx={{ display: "flex" }}>
          <CssBaseline />
          <AppBar open={open} position="absolute">
            <Header/>
          </AppBar>
          <Drawer
            variant="permanent"
            open={open}
            sx={open ? styles.drawerStyled : styles.hideDrawer}
          >
            <Toolbar sx={styles.toolBarStyled}>
              <IconButton onClick={toggleDrawer}>
                <ChevronLeftIcon />
              </IconButton>
            </Toolbar>
            <Divider />
            <List component="nav">
              <StudentSideBar />
            </List>
          </Drawer>
          <Box component="main" sx={styles.boxStyled}>
            <Toolbar />
            <Routes>
              <Route path="/" element={<StudentHomePage />} />
              {/* <Route path="*" element={<Navigate to="/" />} /> */}
              <Route path="/applyleave" element={<StudentLeave />} />
              <Route path="/Adminregister" element={<AdminRegister />} />
              <Route path="/announcements" element={<StudentAnnouncements />} />
              <Route path="/Reports" element={<StudentAttendance />} />
              {/* <Route
                path="/StudentDashboard/applyLeave"
                element={<StudentLeave />}
              /> */}
              <Route path="/logout" element={<Logout />} />
            </Routes>
          </Box>
        </Box>
      </>
    );
}

export default StudentDashboard

const styles = {
    boxStyled: {
        backgroundColor: (theme) =>
            theme.palette.mode === 'light'
                ? theme.palette.grey[100]
                : theme.palette.grey[900],
        flexGrow: 1,
        height: '100vh',
        overflow: 'auto',
    },
    toolBarStyled: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        px: [1],
    },
    drawerStyled: {
        display: "flex"
    },
    hideDrawer: {
        display: 'flex',
        '@media (max-width: 600px)': {
            display: 'none',
        },
    },
}