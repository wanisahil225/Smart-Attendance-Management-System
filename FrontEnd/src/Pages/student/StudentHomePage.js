import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { apiInstance } from '../../utils/interceptor';

// AttendanceChart Component
const AttendanceChart = ({ data }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'present':
        return '#4CAF50'; // Green
      case 'absent':
        return '#F44336'; // Red
      case 'leave':
        return '#FFC107'; // Yellow
      case 'holiday':
        return '#2196F3'; // Blue
      case 'sunday':
        return '#9C27B0'; // Purple
      case 'upcoming':
        return '#E0E0E0'; // Light gray
      default:
        return '#9E9E9E'; // Gray
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'present':
        return 'Present';
      case 'absent':
        return 'Absent';
      case 'leave':
        return 'On Leave';
      case 'holiday':
        return 'Holiday';
      case 'sunday':
        return 'Sunday';
      case 'upcoming':
        return 'Upcoming';
      default:
        return 'Unknown';
    }
  };

  const getDayName = (date) => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return dayNames[new Date(date).getDay()];
  };

  if (!data || data.length === 0) {
    return <div>No data available</div>;
  }

  return (
    <ChartContainer>
      <h2>Attendance Overview</h2>
      <Legend>
        <LegendItem>
          <ColorBox color="#4CAF50" />
          <span>Present</span>
        </LegendItem>
        <LegendItem>
          <ColorBox color="#F44336" />
          <span>Absent</span>
        </LegendItem>
        <LegendItem>
          <ColorBox color="#FFC107" />
          <span>On Leave</span>
        </LegendItem>
        <LegendItem>
          <ColorBox color="#2196F3" />
          <span>Holiday</span>
        </LegendItem>
        <LegendItem>
          <ColorBox color="#9C27B0" />
          <span>Sunday</span>
        </LegendItem>
      </Legend>
      
      <CalendarGrid>
        {/* Day of week headers */}
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((dayLabel) => (
          <DayHeader key={dayLabel} style={{ justifyContent: 'center', fontWeight: 'bold', color: '#666', fontSize: '0.85rem' }}>
            <DayName>{dayLabel}</DayName>
          </DayHeader>
        ))}
        {/* Empty cells for offset */}
        {data.length > 0 && (() => {
          const firstDate = new Date(data[0].Date);
          // getDay() returns 0=Sun, we want Mon=0, so (getDay()+6)%7
          const offset = (firstDate.getDay() + 6) % 7;
          const emptyCells = [];
          for (let i = 0; i < offset; i++) {
            emptyCells.push(<div key={`empty-${i}`} />);
          }
          return emptyCells;
        })()}
        {data.map((item, index) => {
          const date = new Date(item.Date);
          const dayOfMonth = date.getDate();
          const dayName = getDayName(item.Date);
          
          return (
            <CalendarDay
              key={index}
              color={getStatusColor(item.Status)}
              title={`${date.toLocaleDateString()} (${dayName}) - ${getStatusText(item.Status)}: ${item.Description}`}
            >
              <DayHeader>
                <DayName>{dayName}</DayName>
                <DayNumber>{dayOfMonth}</DayNumber>
              </DayHeader>
              <StatusIndicator color={getStatusColor(item.Status)}>
                {getStatusText(item.Status)}
              </StatusIndicator>
            </CalendarDay>
          );
        })}
      </CalendarGrid>
      
      <Summary>
        <SummaryItem>
          <strong>Present:</strong> {data.filter(item => item.Status === 'present').length}
        </SummaryItem>
        <SummaryItem>
          <strong>Absent:</strong> {data.filter(item => item.Status === 'absent').length}
        </SummaryItem>
        <SummaryItem>
          <strong>On Leave:</strong> {data.filter(item => item.Status === 'leave').length}
        </SummaryItem>
        <SummaryItem>
          <strong>Holidays:</strong> {data.filter(item => item.Status === 'holiday').length}
        </SummaryItem>
        <SummaryItem>
          <strong>Sundays:</strong> {data.filter(item => item.Status === 'sunday').length}
        </SummaryItem>
      </Summary>
      
      <DetailedStats>
        <StatsTitle>Monthly Statistics</StatsTitle>
        <StatsGrid>
          <StatBox color="#4CAF50">
            <StatLabel>Working Days Present</StatLabel>
            <StatValue>{data.filter(item => item.Status === 'present').length}</StatValue>
          </StatBox>
          <StatBox color="#F44336">
            <StatLabel>Working Days Absent</StatLabel>
            <StatValue>{data.filter(item => item.Status === 'absent').length}</StatValue>
          </StatBox>
          <StatBox color="#FFC107">
            <StatLabel>Leave Days</StatLabel>
            <StatValue>{data.filter(item => item.Status === 'leave').length}</StatValue>
          </StatBox>
          <StatBox color="#FF5722">
            <StatLabel>Total Working Days</StatLabel>
            <StatValue>
              {data.filter(item => 
                item.Status !== 'sunday' && item.Status !== 'holiday'
              ).length}
            </StatValue>
          </StatBox>
        </StatsGrid>
      </DetailedStats>
    </ChartContainer>
  );
};

// Main Component
const StudentHomePage = () => {
  const [data, setData] = useState([]);
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(String(new Date().getMonth() + 1).padStart(2, '0'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const years = Array.from(
    { length: 10 },
    (_, i) => new Date().getFullYear() - i
  );
  
  const months = [
    { value: "01", label: "January" },
    { value: "02", label: "February" },
    { value: "03", label: "March" },
    { value: "04", label: "April" },
    { value: "05", label: "May" },
    { value: "06", label: "June" },
    { value: "07", label: "July" },
    { value: "08", label: "August" },
    { value: "09", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];

  const handleYearChange = (e) => {
    setSelectedYear(e.target.value);
  };

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  // Mock data for demonstration
  const generateMockData = () => {
    const mockData = [];
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(selectedYear, selectedMonth - 1, i);
      const dayOfWeek = date.getDay();
      
      let status, description;
      
      if (dayOfWeek === 0) { // Sunday
        status = 'sunday';
        description = 'Sunday';
      } else if (Math.random() > 0.9) { // 10% chance of holiday
        status = 'holiday';
        description = 'National Holiday';
      } else if (Math.random() > 0.95) { // 5% chance of leave
        status = 'leave';
        description = 'Personal Leave';
      } else if (Math.random() > 0.1) { // 90% chance of present
        status = 'present';
        description = 'Present';
      } else { // 10% chance of absent
        status = 'absent';
        description = 'Absent';
      }
      
      mockData.push({
        Date: date.toISOString().split('T')[0],
        Status: status,
        Description: description
      });
    }
    
    return mockData;
  };

  useEffect(() => {
    const fetchAttendanceData = async () => {
      if (!selectedYear || !selectedMonth) return;
      
      setLoading(true);
      setError(null);
      
      try {
        
        
       
        const response = await apiInstance(`/attendance/${selectedYear}/${selectedMonth}`);
        const data = await response.data
      
    //    const mockData = generateMockData();
        setData(data);
      } catch (error) {
        console.error("Error fetching attendance data:", error);
        setError("Failed to fetch attendance data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAttendanceData();
  }, [selectedYear, selectedMonth]);

  useEffect(() => {
    // Set current year and month as selected initially
    const currentDate = new Date();
    const currentYearValue = currentDate.getFullYear().toString();
    setSelectedYear(currentYearValue);

    const currentMonthValue = String(currentDate.getMonth() + 1).padStart(2, "0");
    setSelectedMonth(currentMonthValue);
  }, []);

  // Calculate statistics
  const stats = {
    present: data.filter(item => item.Status === 'present').length,
    absent: data.filter(item => item.Status === 'absent').length,
    leave: data.filter(item => item.Status === 'leave').length,
    holiday: data.filter(item => item.Status === 'holiday').length,
    sunday: data.filter(item => item.Status === 'sunday').length,
    total: data.length
  };

  // Calculate working days (excluding Sundays and holidays)
  const workingDays = stats.total - stats.holiday - stats.sunday;
  const attendancePercentage = workingDays > 0 ? 
    ((stats.present / workingDays) * 100).toFixed(1) : 0;

  // Get current month name
  const getCurrentMonthName = () => {
    const month = months.find(m => m.value === selectedMonth);
    return month ? month.label : '';
  };

  return (
    <Container>
      <HeaderSection>
        <MainTitle>📊 Attendance Dashboard</MainTitle>
        <SubTitle>
          {getCurrentMonthName()} {selectedYear} - Student Attendance Overview
        </SubTitle>
        <FiltersContainer>
          <FilterGroup>
            <FilterLabel>📅 Year:</FilterLabel>
            <FilterSelect
              value={selectedYear}
              onChange={handleYearChange}
            >
              <option value="">Select Year</option>
              {years.map((year, index) => (
                <option key={index} value={year}>
                  {year}
                </option>
              ))}
            </FilterSelect>
          </FilterGroup>
          <FilterGroup>
            <FilterLabel>🗓️ Month:</FilterLabel>
            <FilterSelect
              value={selectedMonth}
              onChange={handleMonthChange}
            >
              <option value="">Select Month</option>
              {months.map((month, index) => (
                <option key={index} value={month.value}>
                  {month.label}
                </option>
              ))}
            </FilterSelect>
          </FilterGroup>
        </FiltersContainer>
      </HeaderSection>

      {/* Statistics Cards */}
      <StatsContainer>
        <StatsCard color="#4CAF50">
          <StatsIcon>✅</StatsIcon>
          <StatsContent>
            <StatsTitle>Present Days</StatsTitle>
            <StatsValue>{stats.present}</StatsValue>
          </StatsContent>
        </StatsCard>
        
        <StatsCard color="#F44336">
          <StatsIcon>❌</StatsIcon>
          <StatsContent>
            <StatsTitle>Absent Days</StatsTitle>
            <StatsValue>{stats.absent}</StatsValue>
          </StatsContent>
        </StatsCard>
        
        <StatsCard color="#FFC107">
          <StatsIcon>🏖️</StatsIcon>
          <StatsContent>
            <StatsTitle>Leave Days</StatsTitle>
            <StatsValue>{stats.leave}</StatsValue>
          </StatsContent>
        </StatsCard>
        
        <StatsCard color="#2196F3">
          <StatsIcon>🎉</StatsIcon>
          <StatsContent>
            <StatsTitle>Holidays</StatsTitle>
            <StatsValue>{stats.holiday}</StatsValue>
          </StatsContent>
        </StatsCard>
        
        <StatsCard color="#9C27B0">
          <StatsIcon>🌅</StatsIcon>
          <StatsContent>
            <StatsTitle>Sundays</StatsTitle>
            <StatsValue>{stats.sunday}</StatsValue>
          </StatsContent>
        </StatsCard>
        
        <StatsCard color="#FF5722">
          <StatsIcon>📈</StatsIcon>
          <StatsContent>
            <StatsTitle>Attendance %</StatsTitle>
            <StatsValue>{attendancePercentage}%</StatsValue>
          </StatsContent>
        </StatsCard>
      </StatsContainer>

      {/* Additional Summary Cards */}
      <SummaryContainer>
        <SummaryCard>
          <SummaryTitle>📋 Monthly Summary</SummaryTitle>
          <SummaryContent>
            <SummaryRow>
              <SummaryLabel>Total Days in Month:</SummaryLabel>
              <SummaryValue>{stats.total}</SummaryValue>
            </SummaryRow>
            <SummaryRow>
              <SummaryLabel>Working Days:</SummaryLabel>
              <SummaryValue>{workingDays}</SummaryValue>
            </SummaryRow>
            <SummaryRow>
              <SummaryLabel>Days Present:</SummaryLabel>
              <SummaryValue>{stats.present}</SummaryValue>
            </SummaryRow>
            <SummaryRow>
              <SummaryLabel>Days Absent:</SummaryLabel>
              <SummaryValue>{stats.absent}</SummaryValue>
            </SummaryRow>
          </SummaryContent>
        </SummaryCard>
        
        <SummaryCard>
          <SummaryTitle>🎯 Performance Metrics</SummaryTitle>
          <SummaryContent>
            <MetricRow>
              <MetricLabel>Attendance Rate:</MetricLabel>
              <MetricValue color="#4CAF50">{attendancePercentage}%</MetricValue>
            </MetricRow>
            <MetricRow>
              <MetricLabel>Absence Rate:</MetricLabel>
              <MetricValue color="#F44336">
                {workingDays > 0 ? ((stats.absent / workingDays) * 100).toFixed(1) : 0}%
              </MetricValue>
            </MetricRow>
            <MetricRow>
              <MetricLabel>Leave Utilization:</MetricLabel>
              <MetricValue color="#FFC107">
                {workingDays > 0 ? ((stats.leave / workingDays) * 100).toFixed(1) : 0}%
              </MetricValue>
            </MetricRow>
          </SummaryContent>
        </SummaryCard>
      </SummaryContainer>

      {/* Loading and Error States */}
      {loading && (
        <LoadingContainer>
          <LoadingSpinner />
          <LoadingText>Loading attendance data...</LoadingText>
        </LoadingContainer>
      )}
      
      {error && (
        <ErrorContainer>
          <ErrorIcon>⚠️</ErrorIcon>
          <ErrorText>{error}</ErrorText>
        </ErrorContainer>
      )}

      {/* Attendance Chart */}
      {!loading && !error && data.length > 0 && (
        <AttendanceChart data={data} />
      )}
      
      {!loading && !error && data.length === 0 && (
        <NoDataContainer>
          <NoDataIcon>📊</NoDataIcon>
          <NoDataText>No attendance data available for the selected period.</NoDataText>
          <NoDataSubtext>Please select a different month or year.</NoDataSubtext>
        </NoDataContainer>
      )}
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
`;

const HeaderSection = styled.div`
  margin-bottom: 30px;
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: white;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
`;

const MainTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 10px;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
`;

const SubTitle = styled.p`
  font-size: 1.2rem;
  opacity: 0.9;
  margin-bottom: 25px;
`;

const FiltersContainer = styled.div`
  display: flex;
  gap: 25px;
  justify-content: center;
  flex-wrap: wrap;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
`;

const FilterLabel = styled.label`
  font-weight: 600;
  font-size: 14px;
  color: white;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
`;

const FilterSelect = styled.select`
  padding: 10px 15px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  min-width: 140px;
  background: white;
  color: #333;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(255,255,255,0.3);
    transform: translateY(-1px);
  }
  
  &:hover {
    transform: translateY(-1px);
  }
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const StatsCard = styled.div`
  background: white;
  padding: 25px;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  gap: 15px;
  border-left: 5px solid ${props => props.color};
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 8px 30px rgba(0,0,0,0.15);
  }
`;

const StatsIcon = styled.div`
  font-size: 2.5rem;
  opacity: 0.8;
`;

const StatsContent = styled.div`
  flex: 1;
`;

const StatsTitle = styled.h3`
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 600;
`;

const StatsValue = styled.div`
  font-size: 2.2rem;
  font-weight: 700;
  color: #333;
  line-height: 1;
`;

const SummaryContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const SummaryCard = styled.div`
  background: white;
  padding: 25px;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  transition: transform 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
  }
`;

const SummaryTitle = styled.h3`
  font-size: 18px;
  color: #333;
  margin-bottom: 20px;
  font-weight: 600;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 10px;
`;

const SummaryContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f8f9fa;
  
  &:last-child {
    border-bottom: none;
  }
`;

const SummaryLabel = styled.span`
  color: #666;
  font-weight: 500;
`;

const SummaryValue = styled.span`
  font-weight: 700;
  color: #333;
  font-size: 16px;
`;

const MetricRow = styled(SummaryRow)``;

const MetricLabel = styled(SummaryLabel)``;

const MetricValue = styled.span`
  font-weight: 700;
  color: ${props => props.color || '#333'};
  font-size: 16px;
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
`;

const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const LoadingText = styled.p`
  color: #666;
  font-size: 16px;
  margin: 0;
`;

const ErrorContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  border-left: 5px solid #F44336;
`;

const ErrorIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 15px;
`;

const ErrorText = styled.p`
  color: #F44336;
  font-size: 16px;
  margin: 0;
  text-align: center;
`;

const NoDataContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
`;

const NoDataIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 20px;
`;

const NoDataText = styled.p`
  color: #666;
  font-size: 18px;
  margin: 0 0 10px 0;
  text-align: center;
  font-weight: 600;
`;

const NoDataSubtext = styled.p`
  color: #999;
  font-size: 14px;
  margin: 0;
  text-align: center;
`;

// AttendanceChart Styled Components
const ChartContainer = styled.div`
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  margin-top: 20px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  
  h2 {
    text-align: center;
    color: #333;
    margin-bottom: 20px;
    font-size: 24px;
    font-weight: 600;
  }
`;

const Legend = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  padding: 15px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
`;

const ColorBox = styled.div`
  width: 18px;
  height: 18px;
  background-color: ${props => props.color};
  border-radius: 3px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.2);
`;

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 10px;
  margin-bottom: 25px;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const CalendarDay = styled.div`
  background: white;
  border: 3px solid ${props => props.color};
  border-radius: 12px;
  padding: 12px 8px;
  text-align: center;
  min-height: 90px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 12px rgba(0,0,0,0.15);
    border-width: 4px;
  }
`;

const DayHeader = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
`;
const StatValue = styled.div`
  font-size: 24px;
  font-weight: bold;
  color: #333;
`;

const DayName = styled.div`
  font-size: 10px;
  font-weight: bold;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const DayNumber = styled.div`
  font-weight: bold;
  font-size: 18px;
  color: #333;
`;

const StatusIndicator = styled.div`
  background-color: ${props => props.color};
  color: white;
  padding: 4px 6px;
  border-radius: 6px;
  font-size: 9px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.2);
`;

const Summary = styled.div`
  display: flex;
  justify-content: space-around;
  background: white;
  padding: 20px;
  border-radius: 8px;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const SummaryItem = styled.div`
  text-align: center;
  color: #333;
  font-size: 14px;
  
  strong {
    color: #555;
    font-weight: 600;
  }
`;

const DetailedStats = styled.div`
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 15px;
`;

const StatBox = styled.div`
  background: linear-gradient(135deg, ${props => props.color}15, ${props => props.color}05);
  border: 2px solid ${props => props.color}30;
  border-radius: 8px;
  padding: 15px;
  text-align: center;
  transition: transform 0.2s;
  
  &:hover {
    transform: translateY(-2px);
  }
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: #666;
  font-weight: 500;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export default StudentHomePage;