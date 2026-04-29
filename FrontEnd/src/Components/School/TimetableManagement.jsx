import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { FaClock, FaEdit, FaSave, FaTimes, FaBook, FaCalendarAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import { apiInstance } from "../../utils/interceptor";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const TimetableManagement = () => {
  const { isDarkMode, isSuperAdmin } = useOutletContext() || {};
  const [timetable, setTimetable] = useState([]);
  const [selectedDay, setSelectedDay] = useState(() => {
    const today = new Date().toLocaleString("en-US", { weekday: "long" });
    return DAYS.includes(today) ? today : "Monday";
  });
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  // Fetch timetable
  const fetchTimetable = async () => {
    try {
      setIsLoading(true);
      const res = await apiInstance.get("/timetable/");
      setTimetable(res.data.timetable || []);
    } catch (error) {
      toast.error("Failed to load timetable", {
        position: "top-right",
        theme: isDarkMode ? "dark" : "light",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, []);

  // Filter by selected day
  const dayEntries = timetable
    .filter((t) => t.day === selectedDay)
    .sort((a, b) => a.period - b.period);

  // Start editing
  const startEdit = (entry) => {
    setEditingId(entry.id);
    setEditData({
      subject: entry.subject,
      startTime: entry.startTime ? entry.startTime.substring(0, 5) : "",
      endTime: entry.endTime ? entry.endTime.substring(0, 5) : "",
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  // Save edit
  const saveEdit = async (id) => {
    try {
      const payload = {
        subject: editData.subject,
        subjectId: editData.subject.toLowerCase().replace(/\s+/g, "_"),
        startTime: editData.startTime + ":00",
        endTime: editData.endTime + ":00",
      };

      await apiInstance.put("/timetable/" + id, payload);

      toast.success("Timetable updated successfully!", {
        position: "top-right",
        theme: isDarkMode ? "dark" : "light",
      });

      setEditingId(null);
      setEditData({});
      fetchTimetable();
    } catch (error) {
      toast.error("Failed to update timetable", {
        position: "top-right",
        theme: isDarkMode ? "dark" : "light",
      });
    }
  };

  // Apply to all days
  const applyToAllDays = async (entry) => {
    if (
      !window.confirm(
        `Apply this time (${editData.startTime} - ${editData.endTime}) and subject (${editData.subject}) to Period ${entry.period} for ALL days?`
      )
    )
      return;

    try {
      const allPeriodEntries = timetable.filter(
        (t) => t.period === entry.period
      );
      const payload = {
        subject: editData.subject,
        subjectId: editData.subject.toLowerCase().replace(/\s+/g, "_"),
        startTime: editData.startTime + ":00",
        endTime: editData.endTime + ":00",
      };

      await Promise.all(
        allPeriodEntries.map((e) => apiInstance.put("/timetable/" + e.id, payload))
      );

      toast.success(
        `Updated Period ${entry.period} for all days!`,
        {
          position: "top-right",
          theme: isDarkMode ? "dark" : "light",
        }
      );

      setEditingId(null);
      setEditData({});
      fetchTimetable();
    } catch (error) {
      toast.error("Failed to update all days", {
        position: "top-right",
        theme: isDarkMode ? "dark" : "light",
      });
    }
  };

  const formatTime12h = (timeStr) => {
    if (!timeStr) return "—";
    const [h, m] = timeStr.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const h12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${h12}:${m} ${ampm}`;
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-xl ${
              isDarkMode ? "bg-indigo-900/50" : "bg-indigo-100"
            }`}
          >
            <FaCalendarAlt
              className={`text-xl ${
                isDarkMode ? "text-indigo-300" : "text-indigo-600"
              }`}
            />
          </div>
          <div>
            <h1
              className={`text-2xl lg:text-3xl font-bold ${
                isDarkMode ? "text-indigo-300" : "text-indigo-600"
              }`}
            >
              Timetable Management
            </h1>
            <p
              className={`text-sm ${
                isDarkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              {isSuperAdmin ? 'Click edit to change subject or class timings' : 'View your class schedule'}
            </p>
          </div>
        </div>
      </div>

      {/* Day Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {DAYS.map((day) => {
          // Calculate the date for each day of the current week
          const today = new Date();
          const currentDayIndex = today.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
          const dayIndex = DAYS.indexOf(day) + 1; // Mon=1, Tue=2, ..., Sat=6
          const diff = dayIndex - currentDayIndex;
          const dayDate = new Date(today);
          dayDate.setDate(today.getDate() + diff);
          const dateLabel = `${dayDate.getDate()}/${dayDate.getMonth() + 1}`;

          return (
            <button
              key={day}
              onClick={() => {
                setSelectedDay(day);
                cancelEdit();
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                selectedDay === day
                  ? isDarkMode
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/30"
                    : "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                  : isDarkMode
                  ? "bg-gray-800/60 text-gray-400 hover:bg-gray-700/60 border border-gray-700"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
              }`}
            >
              <div className="flex flex-col items-center">
                <span>{day.substring(0, 3)}</span>
                <span className={`text-[10px] font-normal ${
                  selectedDay === day
                    ? 'text-indigo-200'
                    : isDarkMode ? 'text-gray-500' : 'text-gray-400'
                }`}>{dateLabel}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Timetable Cards */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      ) : dayEntries.length === 0 ? (
        <div
          className={`text-center py-16 rounded-2xl ${
            isDarkMode ? "bg-gray-700/30" : "bg-gray-50"
          }`}
        >
          <FaCalendarAlt
            className={`mx-auto text-3xl mb-4 ${
              isDarkMode ? "text-gray-500" : "text-gray-400"
            }`}
          />
          <p className="text-lg font-semibold">
            No timetable entries for {selectedDay}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {dayEntries.map((entry) => {
            const isEditing = editingId === entry.id;
            const isLunch =
              entry.subject?.toLowerCase().includes("lunch") ||
              entry.subject?.toLowerCase().includes("break");

            return (
              <div
                key={entry.id}
                className={`rounded-xl border overflow-hidden transition-all duration-300 ${
                  isEditing
                    ? isDarkMode
                      ? "border-indigo-500/50 shadow-lg shadow-indigo-900/20 bg-gray-800/80"
                      : "border-indigo-300 shadow-lg shadow-indigo-100 bg-white"
                    : isLunch
                    ? isDarkMode
                      ? "border-amber-800/30 bg-amber-900/10"
                      : "border-amber-200 bg-amber-50/50"
                    : isDarkMode
                    ? "border-gray-700/60 bg-gray-800/40 hover:bg-gray-800/60"
                    : "border-gray-200/80 bg-white hover:shadow-md"
                }`}
              >
                <div className="flex items-center px-4 py-4">
                  {/* Period Number */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0 mr-4 ${
                      isLunch
                        ? isDarkMode
                          ? "bg-amber-900/40 text-amber-300"
                          : "bg-amber-100 text-amber-700"
                        : isDarkMode
                        ? "bg-indigo-900/40 text-indigo-300"
                        : "bg-indigo-100 text-indigo-700"
                    }`}
                  >
                    P{entry.period}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      /* Edit Mode */
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {/* Subject */}
                        <div>
                          <label
                            className={`text-[10px] uppercase font-semibold tracking-wider block mb-1 ${
                              isDarkMode ? "text-gray-500" : "text-gray-400"
                            }`}
                          >
                            Subject
                          </label>
                          <div className="flex items-center gap-2">
                            <FaBook
                              className={`text-xs flex-shrink-0 ${
                                isDarkMode
                                  ? "text-gray-500"
                                  : "text-gray-400"
                              }`}
                            />
                            <input
                              type="text"
                              value={editData.subject}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  subject: e.target.value,
                                })
                              }
                              className={`w-full px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                isDarkMode
                                  ? "bg-gray-900/50 border border-gray-700 text-gray-200"
                                  : "bg-gray-50 border border-gray-200 text-gray-800"
                              }`}
                            />
                          </div>
                        </div>

                        {/* Start Time */}
                        <div>
                          <label
                            className={`text-[10px] uppercase font-semibold tracking-wider block mb-1 ${
                              isDarkMode ? "text-gray-500" : "text-gray-400"
                            }`}
                          >
                            Start Time
                          </label>
                          <div className="flex items-center gap-2">
                            <FaClock
                              className={`text-xs flex-shrink-0 ${
                                isDarkMode
                                  ? "text-gray-500"
                                  : "text-gray-400"
                              }`}
                            />
                            <input
                              type="time"
                              value={editData.startTime}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  startTime: e.target.value,
                                })
                              }
                              className={`w-full px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                isDarkMode
                                  ? "bg-gray-900/50 border border-gray-700 text-gray-200"
                                  : "bg-gray-50 border border-gray-200 text-gray-800"
                              }`}
                            />
                          </div>
                        </div>

                        {/* End Time */}
                        <div>
                          <label
                            className={`text-[10px] uppercase font-semibold tracking-wider block mb-1 ${
                              isDarkMode ? "text-gray-500" : "text-gray-400"
                            }`}
                          >
                            End Time
                          </label>
                          <div className="flex items-center gap-2">
                            <FaClock
                              className={`text-xs flex-shrink-0 ${
                                isDarkMode
                                  ? "text-gray-500"
                                  : "text-gray-400"
                              }`}
                            />
                            <input
                              type="time"
                              value={editData.endTime}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  endTime: e.target.value,
                                })
                              }
                              className={`w-full px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                isDarkMode
                                  ? "bg-gray-900/50 border border-gray-700 text-gray-200"
                                  : "bg-gray-50 border border-gray-200 text-gray-800"
                              }`}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* View Mode */
                      <div className="flex items-center gap-4 flex-wrap">
                        <div className="min-w-0">
                          <p
                            className={`font-semibold text-sm ${
                              isLunch
                                ? isDarkMode
                                  ? "text-amber-300"
                                  : "text-amber-700"
                                : isDarkMode
                                ? "text-gray-100"
                                : "text-gray-800"
                            }`}
                          >
                            {entry.subject}
                          </p>
                        </div>
                        <div
                          className={`flex items-center gap-1.5 text-sm ${
                            isDarkMode ? "text-gray-400" : "text-gray-500"
                          }`}
                        >
                          <FaClock className="text-xs" />
                          <span>
                            {formatTime12h(
                              entry.startTime?.substring(0, 5)
                            )}{" "}
                            –{" "}
                            {formatTime12h(entry.endTime?.substring(0, 5))}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => applyToAllDays(entry)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            isDarkMode
                              ? "bg-purple-900/50 text-purple-300 hover:bg-purple-800/50 border border-purple-700/50"
                              : "bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200"
                          }`}
                          title="Apply to all days"
                        >
                          All Days
                        </button>
                        <button
                          onClick={() => saveEdit(entry.id)}
                          className={`p-2 rounded-lg transition-all ${
                            isDarkMode
                              ? "bg-emerald-900/50 text-emerald-300 hover:bg-emerald-800/50"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          }`}
                          title="Save changes"
                        >
                          <FaSave size={14} />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className={`p-2 rounded-lg transition-all ${
                            isDarkMode
                              ? "bg-gray-700/50 text-gray-400 hover:bg-gray-600/50"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                          }`}
                          title="Cancel"
                        >
                          <FaTimes size={14} />
                        </button>
                      </>
                    ) : (
                      isSuperAdmin ? (
                        <button
                          onClick={() => startEdit(entry)}
                          className={`p-2 rounded-lg transition-all opacity-60 hover:opacity-100 ${
                            isDarkMode
                              ? "hover:bg-indigo-900/50 text-indigo-400"
                              : "hover:bg-indigo-50 text-indigo-500"
                          }`}
                          title="Edit"
                        >
                          <FaEdit size={14} />
                        </button>
                      ) : null
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TimetableManagement;
