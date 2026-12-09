import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import PostData from './PostData'

function DetailedPost() {
  const { id } = useParams();

  // 1. States
  const [formdata, setFormdata] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    contact: '',
    width: '',
    length: '',
  });

  const [originalData, setOriginalData] = useState(null); // For Cancel feature
  const [isEditing, setIsEditing] = useState(false);       // Controls edit mode
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

       const token = localStorage.getItem('token');

  


  const fetchDetails = async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/user/detailProperty/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data?.data) {
        setFormdata(response.data.data);
        setOriginalData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDetails();
    }
  }, [id]);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormdata((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save Updates to Backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('token');

      const cleanPayload = {
        title: formdata.title,
        description: formdata.description,
        price: formdata.price,
        location: formdata.location,
        contact: formdata.contact,
        width: formdata.width,
        length: formdata.length,
      };

      await axios.patch(
        `http://localhost:3000/api/property/update/${id}`,
        cleanPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert('Property updated successfully!');
      setOriginalData(formdata);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating property:', error);
      alert('Failed to update property.');
    } finally {
      setSaving(false);
    }
  };

  // Cancel Editing and Reset Form
  const handleCancel = () => {
    setFormdata(originalData);
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center space-x-3 text-slate-600">
          <svg className="animate-spin h-6 w-6 text-indigo-600" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span className="font-medium text-lg">Loading Property Details...</span>
        </div>
      </div>
    );
  }

  return (
<>
    <PostData/>
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden transition-all">
        
        {/* Card Header */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold tracking-wider text-indigo-400 uppercase">
              Management Portal
            </span>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Property Details
            </h2>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              Edit Details
            </button>
          )}
        </div>

        {/* Card Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          
          {/* Status Banner */}
          <div className={`p-4 rounded-xl text-sm flex items-center justify-between border ${
            isEditing 
              ? 'bg-amber-50 border-amber-200 text-amber-800' 
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}>
            <span className="font-medium">
              Mode: {isEditing ? "Editing Enabled" : "Read-Only View"}
            </span>
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${
              isEditing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
            }`} />
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Property Title
            </label>
            <input
              type="text"
              name="title"
              disabled={!isEditing}
              value={formdata?.title || ''}
              onChange={handleChange}
              placeholder="E.g. Luxury Modern Villa"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 disabled:bg-slate-100/70 disabled:text-slate-500 text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Description
            </label>
            <textarea
              rows={4}
              name="description"
              disabled={!isEditing}
              value={formdata?.description || ''}
              onChange={handleChange}
              placeholder="Describe the property highlights..."
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 disabled:bg-slate-100/70 disabled:text-slate-500 text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none resize-none"
            />
          </div>

          {/* Grid Layout for Numeric & Short Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Price */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Price ($)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400 font-medium">$</span>
                <input
                  type="number"
                  name="price"
                  disabled={!isEditing}
                  value={formdata?.price || ''}
                  onChange={handleChange}
                  className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-300 bg-slate-50 disabled:bg-slate-100/70 disabled:text-slate-500 text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                />
              </div>
            </div>

            {/* Contact */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Contact Number
              </label>
              <input
                type="text"
                name="contact"
                disabled={!isEditing}
                value={formdata?.contact || ''}
                onChange={handleChange}
                placeholder="+1 234 567 890"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 disabled:bg-slate-100/70 disabled:text-slate-500 text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Location
            </label>
            <input
              type="text"
              name="location"
              disabled={!isEditing}
              value={formdata?.location || ''}
              onChange={handleChange}
              placeholder="City, State / Address"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 disabled:bg-slate-100/70 disabled:text-slate-500 text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
            />
          </div>

          {/* Dimensions Section */}
          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
              Property Dimensions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Width */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Width (ft)
                </label>
                <input
                  type="number"
                  name="width"
                  disabled={!isEditing}
                  value={formdata?.width || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 disabled:bg-slate-100/70 disabled:text-slate-500 text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                />
              </div>

              {/* Length */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Length (ft)
                </label>
                <input
                  type="number"
                  name="length"
                  disabled={!isEditing}
                  value={formdata?.length || ''}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 disabled:bg-slate-100/70 disabled:text-slate-500 text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex flex-col-reverse sm:flex-row gap-4 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCancel}
                className="w-full sm:w-1/2 py-3.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 transition-all active:scale-95 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-1/2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-400 text-white font-medium shadow-md shadow-emerald-600/20 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                {saving ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          )}

        </form>
      </div>
    </div>
    </>
  );
}

export default DetailedPost;