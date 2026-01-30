import React from 'react'

export const AttendanceId = ({ close, appId }) => {
  console.log(appId)
  return (
    <div>
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="bg-green-500 p-8 rounded-md shadow-md text-white">
          <svg
            className="w-16 h-16 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 13l4 4L19 7"
            ></path>
          </svg>
          <p className="text-lg font-semibold mb-4">
            Your Attendance ID: {appId}
          </p>
          <button
            className="bg-white text-green-500 px-4 py-2 rounded-md hover:bg-green-100 focus:outline-none focus:shadow-outline-green"
            onClick={close}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};
