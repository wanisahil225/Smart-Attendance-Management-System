import React, { useEffect, useState } from 'react';
import Chart from 'chart.js/auto';
import { Line } from "react-chartjs-2";
import { apiInstance } from '../../utils/interceptor';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';

const Analytics = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));
  
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: "Attendance In-Time",
        data: [],
        borderColor: "blue",
        backgroundColor: "rgba(0, 123, 255, 0.3)",
        fill: true,
      },
    ],
  });

  // Fetch classes on mount
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await apiInstance.get("/report/students/classes");
        setClasses(response.data);
      } catch (error) {
        if (error.response?.status === 401) {
          navigate("/");
        }
        console.error("Error fetching classes:", error);
      }
    };
    
    fetchClasses();
  }, []);

  // Fetch pie chart data
  const fetchPieData = async () => {
    try {
      const params = {
        date: selectedDate,
        class: selectedClass === 'all' ? null : selectedClass
      };
      
      const res = await apiInstance.get("/report/todayReport", { params });
      renderPieChart(res.data);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/");
      }
      console.error("Error fetching pie data:", error);
    }
  };

  // Render pie chart function
  const renderPieChart = (data) => {
    const config = {
      type: "pie",
      data: {
        labels: ["Present", "Absent", "On Leave"],
        datasets: [{
          data: [data.present, data.absent, data.onLeave],
          backgroundColor: ["#4CAF50", "#F44336", "#FFEB3B"]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
          title: {
            display: true,
            text: `Attendance for ${moment(selectedDate).format('MMM D, YYYY')}`
          }
        }
      }
    };

    const canvasId = "myPieChart";
    const canvas = document.getElementById(canvasId);
    
    if (!canvas) return;
    
    // Destroy existing chart
    const existingChart = Chart.getChart(canvas);
    if (existingChart) existingChart.destroy();
    
    new Chart(canvas, config);
  };

  // Fetch line chart data
  const fetchLineData = async () => {
    try {
      const response = await apiInstance.get("/report/dayTimelyAttendance", {
        params: { date: selectedDate }
      });
      
      const apiData = response.data;
      const newChartData = {
        labels: apiData.map((entry) => moment(entry.Intime).format('HH:mm:ss')),
        datasets: [
          {
            label: "Attendance In-Time",
            data: apiData.map((_, index) => index + 1),
            borderColor: "blue",
            backgroundColor: "rgba(0, 123, 255, 0.3)",
            fill: true,
          },
        ],
      };

      setChartData(newChartData);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/");
      }
      console.error("Error fetching line chart data:", error);
    }
  };

  // Fetch data when filters change
  useEffect(() => {
    fetchPieData();
    fetchLineData();
  }, [selectedClass, selectedDate]);

  // Line chart options
  const options = {
    responsive: true,
    scales: {
      x: {
        title: {
          display: true,
          text: 'Time'
        }
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Students'
        }
      },
    },
    plugins: {
      title: {
        display: true,
        text: `Attendance Timeline for ${moment(selectedDate).format('MMM D, YYYY')}`
      }
    }
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Attendance Analytics</h1>
      
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Class:
            </label>
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Classes</option>
              {classes.map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>
          
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date:
            </label>
            <input 
              type="date" 
              value={selectedDate}
              max={new Date().toISOString().split('T')[0]}
              
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex items-center">
            <div className="flex items-center mr-4">
              <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm">Present</span>
            </div>
            <div className="flex items-center mr-4">
              <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
              <span className="text-sm">Absent</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-yellow-400 rounded-full mr-2"></div>
              <span className="text-sm">On Leave</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4 text-center">Attendance Distribution</h2>
          <div className="h-80 flex items-center justify-center">
            <canvas id="myPieChart"></canvas>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4 text-center">Attendance Timeline</h2>
          <div className="h-80">
            <Line data={chartData} options={options} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;