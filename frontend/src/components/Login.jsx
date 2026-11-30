import axios from "axios";
import React, { useState, useEffect } from "react"; // 1. यहाँ useEffect इम्पोर्ट किया है
import { Link, useNavigate } from 'react-router-dom'; 

// API URL को एनवायरनमेंट वेरिएबल के साथ डायनामिक बनाया
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function Login() {
   const [login, setLogin] = useState('');
   const [password, setPassword] = useState('');
   
   const navigate = useNavigate();

   // ==========================================
   // Auto-Redirect logic (यदि यूजर पहले से लॉग इन है)
   // ==========================================
   useEffect(() => {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");

      if (token && role) {
         // replace: true का उपयोग करने से हिस्ट्री स्टैक ओवरराइड हो जाता है 
         // जिससे यूजर बैक बटन दबाकर दोबारा लॉगिन पेज पर नहीं आ पाएगा।
         if (role === 'user') {
            navigate('/property', { replace: true });
         } else {
            navigate('/post', { replace: true });
         }
      }
   }, [navigate]);

   const handleSubmit = async (e) => {
     e.preventDefault();
     console.log("Submitting form data:", { login, password });
     
     try {
        const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
            login: login,
            password: password
        });

        console.log("Success Response:", response.data);
        alert("🎉 Login Successful!");
        
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("role", response.data.user.role);

        if (response.data.user.role === 'user') {
           navigate('/property', { replace: true });
        } else {
           navigate('/post', { replace: true });
        }
        
     } catch (error) {
        console.error("Login Error Details:", error);
        if (error.response && error.response.data) {
           alert(`❌ Login Failed: ${error.response.data.message}`);
        } else {
           alert("❌ Login failed! Network or server issue.");
        }
     }
   };

   return (
    <>
      <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-xl border border-gray-100">
          
          <div>
            <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight text-gray-900">
              User Login
            </h2>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-4">
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username or Email</label>
                <input
                  type="text"
                  required
                  className="relative block w-full appearance-none rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your username or email"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)} 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  className="relative block w-full appearance-none rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)} 
                />
              </div>
              
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="group relative flex w-full justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors duration-200"
              > 
                Login
              </button>
            </div>
          </form>

          <p className="text-center mt-4 text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/signup" className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
              Register here
            </Link>
          </p>

        </div>
      </div>
    </>
  );
}

export default Login;