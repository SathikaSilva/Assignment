import React from 'react';
import { useAppContext } from '../context/AppContext';

export default function Profile() {
  const { user, logout } = useAppContext();

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 px-4 font-sans">
      
      <div className="mb-8">
        <h1 className="text-4xl font-bold">My Profile</h1>
      </div>

      <div className="bg-[#C0A088] rounded-xl p-6 shadow-md border border-[#0C2E3D]">
        <div className="mb-6">
          <label className="block text-sm font-bold text-[#0C2E3D] mb-1">Full Name</label>
          <div className="p-3 bg-[#DAC6B6] rounded-lg border border-[#0C2E3D] font-medium">
            {user?.displayName || 'Not Set'}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-[#0C2E3D] mb-1">Email Address</label>
          <div className="p-3 bg-[#DAC6B6] rounded-lg border border-[#0C2E3D] font-medium">
            {user?.email || 'No email available'}
          </div>
        </div>
      </div>
      
      <div className="mt-8 flex justify-center">
        <button 
          onClick={logout} 
          className="w-full sm:w-auto px-8 py-3 bg-red-700 text-[#DAC6B6] font-bold rounded-lg shadow hover:opacity-90 transition"
        >
          Logout
        </button>
      </div>
      
    </div>
  );
}
