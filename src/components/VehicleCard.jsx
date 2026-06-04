import React from 'react';
import { FaCar } from "react-icons/fa";

export default function VehicleCard({ vehicle, onEdit, onDelete }) {
  return (
    <div className="border border-[#0C2E3D] bg-[#DAC6B6] rounded-xl p-4 flex flex-col shadow">
      <div className="bg-blue-50 h-32 rounded-lg mb-4 flex items-center justify-center border border-[#0C2E3D] overflow-hidden">
        {vehicle.imageUrl ? (
          <img src={vehicle.imageUrl} alt={`${vehicle.make} ${vehicle.model}`} className="w-full h-full object-cover" />
        ) : (
          <FaCar className="text-6xl text-[#0C2E3D]" />
        )}
      </div>
      <h3 className="font-black text-xl text-[#0C2E3D]">{vehicle.make} {vehicle.model || vehicle.name}</h3>
      <span className="bg-[#0C2E3D] text-[#DAC6B6] text-xs font-bold px-3 py-1 rounded w-fit mt-1 mb-4 shadow">
        {vehicle.licensePlate || "NO-PLATE"}
      </span>

      <div className="grid grid-cols-2 gap-y-2 text-sm mb-4 flex-grow">
        <span className="text-[#0C2E3D] font-bold">Year</span>
        <span className="text-right font-bold text-[#186784]">{vehicle.year || "N/A"}</span>

        <span className="text-[#0C2E3D] font-bold">Mileage</span>
        <span className="text-right font-bold text-[#186784]">{vehicle.mileage || "0"} km</span>

        <span className="text-[#0C2E3D] font-bold">Last Service</span>
        <span className="text-right font-bold text-[#186784]">{vehicle.lastService || "Never"}</span>
      </div>

      <div className="flex gap-3 mt-auto pt-2 border-t border-[#0C2E3D]/30">
        <button
          onClick={onEdit}
          className="flex-1 border-2 border-[#186784] text-[#186784] font-bold py-2 rounded shadow hover:bg-[#C0A088] transition"
        >
          Edit
        </button>
        <button
          onClick={onDelete}
          className="flex-1 bg-red-700 text-white font-bold py-2 rounded shadow hover:opacity-90 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
