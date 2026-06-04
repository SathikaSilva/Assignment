import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { FaHome, FaClipboardList, FaBell, FaUser } from 'react-icons/fa';
import Footer from './Footer';

export default function Layout({ children }) {
  const { theme, toggleTheme, logout } = useAppContext();

  return (
    <div className={`min-h-screen font-sans flex flex-col transition-colors duration-300 ${theme === 'dark' ? 'bg-[#0C2E3D] text-[#DAC6B6]' : 'bg-[#DAC6B6] text-[#0C2E3D]'}`}>
        {/* Responsive Header */}
        <header className="bg-[#0C2E3D] text-[#DAC6B6] p-4 shadow-md">
          <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
            <div className="flex items-center gap-6">
              <Link to="/" className="text-2xl font-black tracking-wide hover:opacity-80 transition">MotoLogger</Link>
            </div>
            
            <div className="flex items-center gap-6">
              <nav className="hidden sm:flex gap-4 font-bold text-sm">
                <Link to="/" className="hover:text-white transition">Dashboard</Link>
                <Link to="/service-logs" className="hover:text-white transition">Service Logs</Link>
                <Link to="/reminders" className="hover:text-white transition">Reminders</Link>
                <Link to="/profile" className="hover:text-white transition">Profile</Link>
              </nav>

              <div className="flex items-center gap-3">
                <button onClick={toggleTheme} className="text-xs sm:text-sm border border-[#DAC6B6] px-3 py-1.5 rounded hover:bg-[#DAC6B6] hover:text-[#0C2E3D] transition">
                  {theme === 'light' ? 'Dark' : 'Light'} Mode
                </button>
                <button onClick={logout} className="text-xs sm:text-sm bg-red-700 text-[#DAC6B6] px-4 py-1.5 rounded font-bold shadow hover:opacity-90 transition">
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="max-w-6xl w-full mx-auto p-4 mt-4 flex-grow pb-24 sm:pb-4">
          {children}
        </main>

        <div className="pb-16 sm:pb-0">
          <Footer />
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-[#0C2E3D] text-[#DAC6B6] flex justify-around items-center p-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.3)] z-50 border-t-2 border-[#186784]">
          <Link to="/" className="flex flex-col items-center gap-1 hover:text-white transition">
            <FaHome size={20} />
            <span className="text-[10px] font-bold">Home</span>
          </Link>
          <Link to="/service-logs" className="flex flex-col items-center gap-1 hover:text-white transition">
            <FaClipboardList size={20} />
            <span className="text-[10px] font-bold">Logs</span>
          </Link>
          <Link to="/reminders" className="flex flex-col items-center gap-1 hover:text-white transition">
            <FaBell size={20} />
            <span className="text-[10px] font-bold">Alerts</span>
          </Link>
          <Link to="/profile" className="flex flex-col items-center gap-1 hover:text-white transition">
            <FaUser size={20} />
            <span className="text-[10px] font-bold">Profile</span>
          </Link>
        </nav>

      </div>
  );
}
