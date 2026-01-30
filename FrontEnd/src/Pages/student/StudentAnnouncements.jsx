// src/pages/StudentAnnouncements.jsx
import React, { useState, useEffect } from 'react';
import moment from 'moment';
import { FaCalendarAlt, FaExclamationTriangle, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { apiInstance } from '../../utils/interceptor';

const StudentAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'upcoming'
  
 const fetchAnnouncements = async (pageNum, reset = false) => {
  try {
    setLoading(true);
    const response = await apiInstance.get(`/announcements/paginated?page=${pageNum}&limit=5`);
    setAnnouncements(prev =>
      reset ? response.data.announcements : [...prev, ...response.data.announcements]
    );
    setTotalPages(response.data.totalPages);
    setError('');
  } catch (err) {
    setError('Failed to load announcements. Please try again later.');
    console.error('Error fetching announcements:', err);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  setPage(1);
  fetchAnnouncements(1, true); // pass reset=true
}, []);


useEffect(() => {
  setPage(1); // Reset page
  setAnnouncements([]); // Clear announcements before fetch
  fetchAnnouncements(1,true); // Fetch fresh
}, []);

  const handleLoadMore = () => {
    if (page < totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchAnnouncements(nextPage);
    }
  };

  const toggleExpand = (id) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
    }
  };

  const getPriorityIcon = (priority) => {
    if (priority === 'high') {
      return <FaExclamationTriangle className="text-red-500 mr-2" />;
    }
    return null;
  };

  const formatDate = (date) => {
    return moment(date).format('MMM D, YYYY');
  };

  const getTimeLeft = (endDate) => {
    const end = moment(endDate);
    const now = moment();
    const daysLeft = end.diff(now, 'days');
    
    if (daysLeft < 0) return 'Expired';
    if (daysLeft === 0) return 'Today';
    if (daysLeft === 1) return 'Tomorrow';
    return `${daysLeft} days left`;
  };

  const filterAnnouncements = () => {
    const now = moment();
    
    switch (filter) {
      case 'active':
        return announcements.filter(ann => 
          moment(ann.startDate).isSameOrBefore(now) && 
          moment(ann.endDate).isSameOrAfter(now)
        );
      case 'upcoming':
        return announcements.filter(ann => moment(ann.startDate).isAfter(now));
      default:
        return announcements;
    }
  };

  const filteredAnnouncements = filterAnnouncements();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Announcements</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Stay updated with the latest news, events, and important information from your school
          </p>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}
        
        {/* Filters */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex rounded-md shadow-sm" role="group">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-4 py-2 text-sm font-medium rounded-l-lg border ${
                filter === 'all'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              All Announcements
            </button>
            <button
              type="button"
              onClick={() => setFilter('active')}
              className={`px-4 py-2 text-sm font-medium border-t border-b ${
                filter === 'active'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              Currently Active
            </button>
            <button
              type="button"
              onClick={() => setFilter('upcoming')}
              className={`px-4 py-2 text-sm font-medium rounded-r-lg border ${
                filter === 'upcoming'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              Upcoming
            </button>
          </div>
        </div>
        
        <div className="space-y-5">
          {filteredAnnouncements.length > 0 ? (
            filteredAnnouncements.map((announcement,index) => (
              <div 
                
                key={announcement.id} 
                className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
              >
                <div 
                  className={`p-5 cursor-pointer ${expandedId === announcement.id ? 'border-b border-gray-200' : ''}`}
                  onClick={() => toggleExpand(announcement.id)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center mb-2">
                        {getPriorityIcon(announcement.priority)}
                        <h3 className="text-lg font-semibold text-gray-800">{announcement.title}</h3>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <FaCalendarAlt className="mr-1.5" />
                        <span>
                          {formatDate(announcement.startDate)} - {formatDate(announcement.endDate)}
                        </span>
                        <span className="mx-2">•</span>
                        <span className={`font-medium ${
                          announcement.priority === 'high' ? 'text-red-500' : 
                          announcement.priority === 'medium' ? 'text-yellow-500' : 'text-green-500'
                        }`}>
                          {getTimeLeft(announcement.endDate)}
                        </span>
                      </div>
                    </div>
                    <button className="text-gray-500 hover:text-gray-700">
                      {expandedId === announcement.id ? <FaChevronUp /> : <FaChevronDown />}
                    </button>
                  </div>
                </div>
                
                {expandedId === announcement.id && (
                  <div className="p-5 bg-gray-50">
                    <div className="flex items-center mb-4">
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium mr-3">
                        {announcement.category}
                      </span>
                      <span className="text-sm text-gray-600">
                        Posted on {formatDate(announcement.createdAt)}
                      </span>
                    </div>
                    
                    <div className="prose max-w-none">
                      <p className="text-gray-700">{announcement.content}</p>
                    </div>
                    
                    {announcement.priority === 'high' && (
                      <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex">
                        <FaExclamationTriangle className="text-red-500 mt-1 mr-3 flex-shrink-0" />
                        <p className="text-red-700">
                          This is a high priority announcement. Please pay special attention to this information.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            !loading && (
              <div className="text-center py-12">
                <div className="bg-gray-100 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <FaCalendarAlt className="text-gray-400 text-2xl" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">No announcements</h3>
                <p className="text-gray-500">
                  {filter === 'active' 
                    ? "There are no active announcements at the moment." 
                    : filter === 'upcoming'
                    ? "There are no upcoming announcements." 
                    : "There are no announcements to display."}
                </p>
              </div>
            )
          )}
        </div>
        
        {loading && page === 1 && (
          <div className="flex justify-center my-8">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        )}
        
        {page < totalPages && filteredAnnouncements.length > 0 && (
          <div className="mt-8 text-center">
            <button
              onClick={handleLoadMore}
              disabled={loading}
              className="px-6 py-3 bg-white border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mx-auto"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-blue-600 mr-2"></div>
                  Loading...
                </>
              ) : (
                <>
                  Load More Announcements
                  <FaChevronDown className="ml-2" />
                </>
              )}
            </button>
            <p className="text-gray-500 text-sm mt-2">
              Showing {filteredAnnouncements.length} of {announcements.length} announcements
            </p>
          </div>
        )}
        
        {filteredAnnouncements.length > 0 && page === totalPages && (
          <div className="text-center text-gray-500 py-6">
            You've reached the end of announcements
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentAnnouncements;