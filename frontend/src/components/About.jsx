import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function About() {
    const { id } = useParams(); 
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem("token"); 
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/user/about/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            setUser(response.data.data); 
            setLoading(false);
        } catch (error) {
            console.error("Error fetching user data:", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchUserData();
        }
    }, [id]);

    // Beautiful Skeleton Loader with structural blocks
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
                    <div className="h-6 w-32 animate-pulse rounded bg-gray-200 mb-2"></div>
                    <div className="h-20 w-full animate-pulse rounded-xl bg-gray-100"></div>
                    <div className="h-20 w-full animate-pulse rounded-xl bg-gray-100"></div>
                    <div className="h-20 w-full animate-pulse rounded-xl bg-gray-100"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-indigo-50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-100 p-6 space-y-5">
                
                {/* Heading Block */}
                <div>
            
                    <p className="text-sm text-slate-400 mt-0.5">User Account Details</p>
                </div>

                {/* Main Content Area */}
                {user ? (
                    <div className="space-y-4">
                        
                        {/* Block 1: Username */}
                        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/20">
                            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Username
                            </span>
                            <span className="block text-lg font-semibold text-slate-800 mt-1">
                                {user.username}
                            </span>
                        </div>

                        {/* Block 2: Email */}
                        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/20">
                            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Email Address
                            </span>
                            <span className="block text-base font-medium text-slate-600 mt-1 break-all">
                                {user.email}
                            </span>
                        </div>

                        {/* Block 3: Account Type & Status */}
                        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/20 flex items-center justify-between">
                            <div>
                                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Account Type
                                </span>
                                <span className="block text-base font-semibold text-slate-700 capitalize mt-1">
                                    {user.role}
                                </span>
                            </div>
                            
                            {/* Dynamic Badge Block */}
                            <span className={`inline-flex items-center rounded-lg px-3 py-1 text-xs font-semibold capitalize tracking-wide border ${
                                user.role === 'admin' 
                                    ? 'bg-rose-50 text-rose-700 border-rose-200' 
                                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}>
                                {user.role} Status
                            </span>
                        </div>

                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
                        <p className="text-sm font-medium text-slate-500">No user data found.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default About;