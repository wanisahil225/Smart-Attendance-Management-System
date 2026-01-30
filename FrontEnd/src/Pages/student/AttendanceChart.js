import React from 'react';
import styled from 'styled-components';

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
      default:
        return 'Unknown';
    }
  };

  const getDayName = (date) => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return dayNames[new Date(date).getDay()];
  };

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

const ChartContainer = styled.div`
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  margin-top: 20px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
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

const StatsTitle = styled.h3`
  text-align: center;
  color: #333;
  margin-bottom: 20px;
  font-size: 18px;
  font-weight: 600;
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

const StatValue = styled.div`
  font-size: 24px;
  font-weight: bold;
  color: #333;
`;

export default AttendanceChart;