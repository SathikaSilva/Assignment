import React from 'react';

export default function SummaryCard({ title, value, icon, iconBg, iconColor }) {
  return (
    <div className="bg-[#C0A088] rounded-xl p-6 shadow-md border border-[#0C2E3D] flex items-center gap-6">
      <div className={`w-14 h-14 ${iconBg} rounded-xl flex items-center justify-center ${iconColor}`}>
        {icon}
      </div>
      <div>
        <p className="text-[#0C2E3D] font-bold text-sm">{title}</p>
        <h2 className="text-3xl font-black text-[#0C2E3D]">{value}</h2>
      </div>
    </div>
  );
}
