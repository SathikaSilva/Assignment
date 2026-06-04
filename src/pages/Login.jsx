import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

export default function Login({ onSwitchToSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Ensure the user is in the 'users' collection even if they logged in instead of signing up
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: email,
        lastLogin: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#DAC6B6] p-4">
      <div className="w-full max-w-md p-6 sm:p-8 bg-[#C0A088] rounded-xl shadow border border-[#0C2E3D]">
        <h2 className="text-2xl font-bold text-center text-[#0C2E3D] mb-6">
          MotoLogger Login
        </h2>
        
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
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
            Sign In
          </button>
        </form>

        <div className="mt-4 text-center">
          <button 
            type="button"
            onClick={onSwitchToSignup} 
            className="text-sm font-bold text-[#0C2E3D] hover:underline bg-transparent border-none p-0 cursor-pointer"
          >
            Don't have an account? Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
