import React, { useState, useEffect } from 'react';
import moment from 'moment';
import { 
  FaCalendarAlt, 
  FaDownload, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaUmbrellaBeach, 
  FaUserClock,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa';
import { apiInstance } from '../../utils/interceptor';

const StudentAttendance = () => {
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(moment().month() + 1);
  const [selectedYear, setSelectedYear] = useState(moment().year());
  const [downloadingCSV, setDownloadingCSV] = useState(false);

  // Data transformation function
  const transformAttendanceData = (apiData, year, month) => {
    const monthName = moment(`${year}-${month}`, 'YYYY-M').format('MMMM');
    
    // Calculate statistics
    const presentDays = apiData.filter(d => d.Status === 'present').length;
    const absentDays = apiData.filter(d => d.Status === 'absent').length;
    const holidayDays = apiData.filter(d => d.Status === 'holiday').length;
    const leaveDays = apiData.filter(d => d.Status === 'leave').length;
    const weekendDays = apiData.filter(d => d.Status === 'sunday').length;
    
    const workingDays = apiData.filter(d => 
      !['sunday', 'holiday'].includes(d.Status)
    ).length;
    
    const attendancePercentage = workingDays > 0 
      ? Math.round((presentDays / workingDays) * 100) 
      : 0;

    // Map daily attendance
    const dailyAttendance = apiData.map(record => {
      const date = moment(record.Date);
      return {
        day: date.date(),
        dayOfWeek: date.format('dddd'),
        date: record.Date,
        status: record.Status === 'sunday' ? 'weekend' : (record.Status === 'upcoming' ? 'upcoming' : record.Status),
        inTime: null,
        outTime: null,
        holidayName: record.Status === 'holiday' ? record.Description : null,
        leaveReason: record.Status === 'leave' ? record.Description : null
      };
    });

    // Decode student info from JWT token
    let studentName = 'N/A';
    let studentClass = 'N/A';
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        studentName = [payload.studentName, payload.parentage].filter(Boolean).join(' ') || payload.name || 'N/A';
        studentClass = payload.class || 'N/A';
      }
    } catch (e) {
      console.error('Error decoding token:', e);
    }

    return {
      monthName,
      year,
      student: {
        name: studentName,
        class: studentClass
      },
      statistics: {
        presentDays,
        absentDays,
        holidayDays,
        leaveDays,
        weekendDays,
        workingDays,
        attendancePercentage
      },
      dailyAttendance
    };
  };

  const fetchAttendanceData = async (year, month) => {
    try {
      setLoading(true);
      // Corrected API endpoint
      const response = await apiInstance.get(`/attendance/${year}/${month}`);
      // Transform API data to match component structure
      const transformedData = transformAttendanceData(response.data, year, month);
      
      setAttendanceData(transformedData);
      setError('');
    } catch (err) {
      setError('Failed to load attendance data. Please try again later.');
      console.error('Error fetching attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceData(selectedYear, selectedMonth);
  }, [selectedYear, selectedMonth]);

  const handleMonthChange = (direction) => {
    if (direction === 'prev') {
      if (selectedMonth === 1) {
        setSelectedMonth(12);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    } else {
      if (selectedMonth === 12) {
        setSelectedMonth(1);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    }
  };

  const downloadCSV = async () => {
    try {
      setDownloadingCSV(true);
      const response = await apiInstance.get(
        `/attendance/download/${selectedYear}/${selectedMonth}`,
        {
          responseType: 'blob'
        }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_${selectedYear}_${selectedMonth}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading CSV:', err);
      setError('Failed to download attendance data.');
    } finally {
      setDownloadingCSV(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
        return <FaCheckCircle className="text-green-500" />;
      case 'absent':
        return <FaTimesCircle className="text-red-500" />;
      case 'holiday':
        return <FaUmbrellaBeach className="text-blue-500" />;
      case 'leave':
        return <FaUserClock className="text-yellow-500" />;
      case 'weekend':
        return <FaCalendarAlt className="text-gray-400" />;
      case 'upcoming':
        return <FaCalendarAlt className="text-gray-300" />;
      default:
        return <FaTimesCircle className="text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 border-green-200 text-green-800';
      case 'absent':
        return 'bg-red-100 border-red-200 text-red-800';
      case 'holiday':
        return 'bg-blue-100 border-blue-200 text-blue-800';
      case 'leave':
        return 'bg-yellow-100 border-yellow-200 text-yellow-800';
      case 'weekend':
        return 'bg-gray-100 border-gray-200 text-gray-600';
      case 'upcoming':
        return 'bg-gray-50 border-gray-100 text-gray-400';
      default:
        return 'bg-gray-100 border-gray-200 text-gray-600';
    }
  };

  const formatTime = (time) => {
    if (!time) return '-';
    return moment(time).format('HH:mm');
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">My Attendance</h1>
          <p className="text-gray-600">Track your monthly attendance and download reports</p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {attendanceData && (
          <>
            {/* Header Controls */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="flex items-center mb-4 md:mb-0">
                  <button
                    onClick={() => handleMonthChange('prev')}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <FaChevronLeft className="text-gray-600" />
                  </button>
                  <h2 className="text-2xl font-semibold text-gray-800 mx-4">
                    {attendanceData.monthName} {attendanceData.year}
                  </h2>
                  <button
                    onClick={() => handleMonthChange('next')}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <FaChevronRight className="text-gray-600" />
                  </button>
                </div>
                <button
                  onClick={downloadCSV}
                  disabled={downloadingCSV}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <FaDownload className="mr-2" />
                  {downloadingCSV ? 'Downloading...' : 'Download CSV'}
                </button>
              </div>
            </div>

            {/* Student Info */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Student Name</h3>
                  <p className="text-lg font-semibold text-gray-800">{attendanceData.student.name}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Class</h3>
                  <p className="text-lg font-semibold text-gray-800">{attendanceData.student.class}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Attendance %</h3>
                  <p className="text-lg font-semibold text-green-600">
                    {attendanceData.statistics.attendancePercentage}%
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Present Days</h3>
                  <p className="text-lg font-semibold text-gray-800">
                    {attendanceData.statistics.presentDays}/{attendanceData.statistics.workingDays}
                  </p>
                </div>
              </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-600">Present</p>
                    <p className="text-2xl font-bold text-green-700">
                      {attendanceData.statistics.presentDays}
                    </p>
                  </div>
                  <FaCheckCircle className="text-green-500 text-2xl" />
                </div>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-red-600">Absent</p>
                    <p className="text-2xl font-bold text-red-700">
                      {attendanceData.statistics.absentDays}
                    </p>
                  </div>
                  <FaTimesCircle className="text-red-500 text-2xl" />
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-600">Holidays</p>
                    <p className="text-2xl font-bold text-blue-700">
                      {attendanceData.statistics.holidayDays}
                    </p>
                  </div>
                  <FaUmbrellaBeach className="text-blue-500 text-2xl" />
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-yellow-600">Leave</p>
                    <p className="text-2xl font-bold text-yellow-700">
                      {attendanceData.statistics.leaveDays}
                    </p>
                  </div>
                  <FaUserClock className="text-yellow-500 text-2xl" />
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Weekends</p>
                    <p className="text-2xl font-bold text-gray-700">
                      {attendanceData.statistics.weekendDays}
                    </p>
                  </div>
                  <FaCalendarAlt className="text-gray-500 text-2xl" />
                </div>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Daily Attendance</h3>
              <div className="grid grid-cols-7 gap-2">
                {/* Header */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="p-2 text-center text-sm font-medium text-gray-600">
                    {day}
                  </div>
                ))}
                
                {/* Days */}
                {(() => {
                  const firstDay = moment(`${attendanceData.year}-${selectedMonth}-01`).day();
                  const daysInMonth = moment(`${attendanceData.year}-${selectedMonth}`, "YYYY-M").daysInMonth();
                  const calendarCells = [];
                  
                  // Add empty cells for days before the first day of the month
                  for (let i = 0; i < firstDay; i++) {
                    calendarCells.push(
                      <div key={`empty-${i}`} className="p-3"></div>
                    );
                  }
                  
                  // Add actual days
                  attendanceData.dailyAttendance.forEach((day, index) => {
                    calendarCells.push(
                      <div
                        key={index}
                        className={`
                          p-3 rounded-lg border-2 text-center transition-all hover:scale-105 cursor-pointer
                          ${getStatusColor(day.status)}
                        `}
                        title={`${day.dayOfWeek}, ${moment(day.date).format('MMM D, YYYY')} - ${day.status.charAt(0).toUpperCase() + day.status.slice(1)}${day.holidayName ? `: ${day.holidayName}` : ''}${day.leaveReason ? `: ${day.leaveReason}` : ''}`}
                      >
                        <div className="flex flex-col items-center">
                          <div className="text-lg font-semibold mb-1">{day.day}</div>
                          <div className="mb-1">{getStatusIcon(day.status)}</div>
                          {day.status === 'present' && (
                            <div className="text-xs">
                              <div>{formatTime(day.inTime)}</div>
                              <div>{formatTime(day.outTime)}</div>
                            </div>
                          )}
                          {day.status === 'holiday' && day.holidayName && (
                            <div className="text-xs truncate w-full" title={day.holidayName}>
                              {day.holidayName}
                            </div>
                          )}
                          {day.status === 'leave' && day.leaveReason && (
                            <div className="text-xs truncate w-full" title={day.leaveReason}>
                              {day.leaveReason}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  });
                  
                  return calendarCells;
                })()}
              </div>
            </div>

            {/* Legend */}
            <div className="bg-white rounded-lg shadow-md p-6 mt-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Legend</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="flex items-center">
                  <FaCheckCircle className="text-green-500 mr-2" />
                  <span className="text-sm">Present</span>
                </div>
                <div className="flex items-center">
                  <FaTimesCircle className="text-red-500 mr-2" />
                  <span className="text-sm">Absent</span>
                </div>
                <div className="flex items-center">
                  <FaUmbrellaBeach className="text-blue-500 mr-2" />
                  <span className="text-sm">Holiday</span>
                </div>
                <div className="flex items-center">
                  <FaUserClock className="text-yellow-500 mr-2" />
                  <span className="text-sm">Leave</span>
                </div>
                <div className="flex items-center">
                  <FaCalendarAlt className="text-gray-400 mr-2" />
                  <span className="text-sm">Weekend</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StudentAttendance;