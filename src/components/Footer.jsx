import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-[#0C2E3D] text-[#DAC6B6] py-6 mt-12 border-t-4 border-[#186784]">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
        
        <div className="mb-2 md:mb-0">
          <h2 className="text-xl font-black tracking-wider">MotoLogger</h2>
          <p className="text-sm font-medium opacity-70 mt-1">Keep track of every mile.</p>
        </div>

        <div className="mb-2 md:mb-0 text-sm font-bold">
          <a href="mailto:support@motologger.com" className="hover:text-white transition opacity-80 hover:opacity-100">
            Contact: support@motologger.com
          </a>
        </div>

        <div className="text-sm font-bold opacity-80">
          &copy; {new Date().getFullYear()} MotoLogger. All rights reserved.
        </div>

      </div>
    </footer>
  );
}
