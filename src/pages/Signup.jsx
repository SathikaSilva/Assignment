import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

export default function Signup({ onSwitchToLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Save user details to Firestore Database
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: name,
        email: email,
        createdAt: new Date().toISOString()
      });
      
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#DAC6B6] p-4">
      <div className="w-full max-w-md p-6 sm:p-8 bg-[#C0A088] rounded-xl shadow border border-[#0C2E3D]">
        <h2 className="text-2xl font-bold text-center text-[#0C2E3D] mb-6">
          Create an Account
        </h2>
        
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#0C2E3D] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:border-[#0C2E3D] bg-[#DAC6B6] text-[#0C2E3D]"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0C2E3D] mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:border-[#0C2E3D] bg-[#DAC6B6] text-[#0C2E3D]"
              placeholder="student@apiit.edu"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0C2E3D] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:border-[#0C2E3D] bg-[#DAC6B6] text-[#0C2E3D]"
              placeholder="password123"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 px-4 bg-[#0C2E3D] text-[#DAC6B6] rounded transition font-bold"
          >
            Sign Up
          </button>
        </form>

        <div className="mt-4 text-center">
          <button 
            type="button"
            onClick={onSwitchToLogin} 
            className="text-sm font-bold text-[#0C2E3D] hover:underline bg-transparent border-none p-0 cursor-pointer"
          >
            Already have an account? Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
