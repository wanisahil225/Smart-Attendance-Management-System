import axios from "axios";

// Create an Axios instance
export const apiInstance = axios.create({
  baseURL: "http://localhost:5000", // Replace with your API base URL
});
 
apiInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
     if (token) {
       // Add the token to the 'Authorization' header
       config.headers["token"] = token;
     }
    // console.log("Request Interceptor:", config);
    return config;
  },
  (error) => {
   
    // console.error("Request Error Interceptor:", error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiInstance.interceptors.response.use(
  (response) => {
    console.log("Response Interceptor:", response);
    return response;
  },
  (error) => {
    // console.error("Response Error Interceptor:", error);
    return Promise.reject(error);
  }
);
