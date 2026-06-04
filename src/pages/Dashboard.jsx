import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs, doc, deleteDoc, query, where } from 'firebase/firestore';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

import SummaryCard from '../components/SummaryCard';
import VehicleCard from '../components/VehicleCard';

export default function Dashboard() {
  const { user } = useAppContext();
  const [vehicles, setVehicles] = useState([]);
  const [totalServices, setTotalServices] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadDashboardData() {
      if (!user) return;
      try {
        // Load Vehicles
        const qV = query(collection(db, "vehicles"), where("userId", "==", user.uid));
        const vSnapshot = await getDocs(qV);
        const vData = vSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setVehicles(vData);

        // Load Services for Metrics
        const qS = query(collection(db, "services"), where("userId", "==", user.uid));
        const sSnapshot = await getDocs(qS);
        const sData = sSnapshot.docs.map(doc => doc.data());
        
        setTotalServices(sData.length);
        
        const spent = sData.reduce((sum, service) => {
          return sum + (Number(service.cost) || 0);
        }, 0);
        
        setTotalSpent(spent);

      } catch (error) {
        console.log("Error loading dashboard data: ", error);
      }
    }
    loadDashboardData();
  }, []);

  function handleAdd() {
    navigate('/add-vehicle');
  }

  async function handleDelete(id) {
    const confirmDelete = window.confirm("Are you sure you want to delete this vehicle?");
    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "vehicles", id));
      setVehicles(vehicles.filter((v) => v.id !== id));
    } catch (error) {
      console.log("Error deleting vehicle: ", error);
      alert("Failed to delete vehicle.");
    }
  }

  return (
    <div className="w-full max-w-7xl mx-auto mt-8 px-4 font-sans">
      
      {/* Header Section */}
      <div className="mb-8">
        <p className="font-medium">Welcome back, {user?.email || 'Driver'}!</p>
        <h1 className="text-4xl font-bold mt-1">Dashboard</h1>
        <p className="mt-1 font-medium">Here's an overview of your vehicles and maintenance.</p>
      </div>

      {/* Top Summary Cards Componentized */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <SummaryCard 
          title="Total Vehicles" 
          value={vehicles.length} 
          iconBg="bg-[#DAC6B6]" 
          iconColor="text-[#186784]" 
          icon={<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h8a2 2 0 012 2v2m-10-4V5a2 2 0 012-2h4a2 2 0 012 2v2M4 11h16a2 2 0 012 2v5a2 2 0 01-2 2H4a2 2 0 01-2-2v-5a2 2 0 012-2zm4 4h.01M16 15h.01"></path></svg>} 
        />
        <SummaryCard 
          title="Total Services" 
          value={totalServices} 
          iconBg="bg-[#DAC6B6]" 
          iconColor="text-[#186784]" 
          icon={<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>} 
        />
        <SummaryCard 
          title="Total Spent" 
          value={`Rs. ${totalSpent.toLocaleString()}`} 
          iconBg="bg-[#DAC6B6]" 
          iconColor="text-[#186784]" 
          icon={<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>} 
        />
      </div>

      {/* My Vehicles Componentized Array Mapping */}
      <div className="bg-[#C0A088] rounded-xl p-4 sm:p-6 shadow-md border border-[#0C2E3D] mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-2xl font-bold text-[#0C2E3D]">My Vehicles ({vehicles.length})</h2>
          <button onClick={handleAdd} className="w-full sm:w-auto bg-[#186784] text-[#DAC6B6] px-5 py-2 rounded text-sm font-bold shadow hover:opacity-90">
            + Add Vehicle
          </button>
        </div>

        {vehicles.length === 0 ? (
          <div className="text-center py-10 bg-[#DAC6B6] rounded-lg border border-[#0C2E3D]">
            <p className="text-[#0C2E3D] font-bold text-lg">No vehicles added yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {vehicles.map((vehicle, index) => (
              <VehicleCard 
                key={vehicle.id || index} 
                vehicle={vehicle} 
                onEdit={() => navigate(`/edit-vehicle/${vehicle.id}`)}
                onDelete={() => handleDelete(vehicle.id)}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
