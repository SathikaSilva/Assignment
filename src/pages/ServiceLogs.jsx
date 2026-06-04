import React, { useState, useEffect } from 'react';
import { db, storage } from '../firebase';
import { collection, addDoc, getDocs, doc, deleteDoc, query, where } from 'firebase/firestore';
import { FaEdit, FaTrash, FaImage } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export default function ServiceLogs() {
  const { user } = useAppContext();
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    vehicleId: '',
    serviceType: '',
    date: '',
    mileage: '',
    cost: '',
    notes: ''
  });

  useEffect(() => {
    if (user) {
      fetchVehicles();
      fetchServices();
    }
  }, [user]);

  async function fetchVehicles() {
    try {
      const q = query(collection(db, "vehicles"), where("userId", "==", user.uid));
      const querySnapshot = await getDocs(q);
      setVehicles(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.log("Error fetching vehicles:", err);
    }
  }

  async function fetchServices() {
    try {
      // For simplicity, just get docs without complex indexing
      const q = query(collection(db, "services"), where("userId", "==", user.uid));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort in memory by date descending
      data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setServices(data);
    } catch (err) {
      console.log("Error fetching services:", err);
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.vehicleId || !formData.serviceType || !formData.date || !formData.mileage) {
      setError("Please fill in all required fields (*).");
      return;
    }
    setError('');
    setLoading(true);

    try {
      let receiptUrl = "";
      
      // Convert image to Base64 string to bypass Firebase Storage completely
      if (receiptFile) {
        // Simple check to prevent exceeding Firestore 1MB document limit
        if (receiptFile.size > 800000) {
           throw new Error("Image is too large. Please upload an image smaller than 800KB.");
        }
        
        receiptUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve(event.target.result);
          reader.onerror = () => reject(new Error("Failed to read image file."));
          reader.readAsDataURL(receiptFile);
        });
      }

      const selectedVehicle = vehicles.find(v => v.id === formData.vehicleId);
      await addDoc(collection(db, 'services'), {
        userId: user.uid,
        vehicleId: formData.vehicleId,
        vehicleName: `${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.licensePlate})`,
        serviceType: formData.serviceType,
        date: formData.date,
        mileage: formData.mileage,
        cost: formData.cost,
        notes: formData.notes,
        receiptUrl: receiptUrl,
        createdAt: new Date().toISOString()
      });
      
      // Reset form
      setFormData({ vehicleId: '', serviceType: '', date: '', mileage: '', cost: '', notes: '' });
      setReceiptFile(null);
      fetchServices(); // Refresh list
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service record?")) return;
    try {
      await deleteDoc(doc(db, "services", id));
      setServices(services.filter(s => s.id !== id));
    } catch (err) {
      console.log("Error deleting:", err);
    }
  };

  const filteredServices = services.filter(service => {
    const query = searchQuery.toLowerCase();
    const vName = service.vehicleName?.toLowerCase() || '';
    const sType = service.serviceType?.toLowerCase() || '';
    const notes = service.notes?.toLowerCase() || '';
    return vName.includes(query) || sType.includes(query) || notes.includes(query);
  });

  return (
    <div className="w-full max-w-7xl mx-auto mt-8 px-4 font-sans">
      
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Service Logs</h1>
        <p className="mt-1 font-medium">Add and manage all your vehicle service records.</p>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm font-bold border border-red-700">
          {error}
        </div>
      )}

      {/* Add New Service Form */}
      <div className="bg-[#C0A088] rounded-xl p-4 sm:p-6 shadow-md border border-[#0C2E3D] mb-8">
        <h2 className="text-2xl font-bold text-[#0C2E3D] mb-4">Add New Service</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            
            {/* Vehicle Selection */}
            <div>
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Vehicle *</label>
              <select name="vehicleId" value={formData.vehicleId} onChange={handleChange} className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D]">
                <option value="">Select Vehicle</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.make} {v.model} ({v.licensePlate})</option>
                ))}
              </select>
            </div>

            {/* Service Type */}
            <div>
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Service Type *</label>
              <select name="serviceType" value={formData.serviceType} onChange={handleChange} className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D]">
                <option value="">Select Service Type</option>
                <option value="Oil Change">Oil Change</option>
                <option value="Battery Replacement">Battery Replacement</option>
                <option value="Tire Rotation">Tire Rotation</option>
                <option value="Brake Service">Brake Service</option>
                <option value="Air Filter Change">Air Filter Change</option>
                <option value="General Maintenance">General Maintenance</option>
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Service Date *</label>
              <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D]" />
            </div>

            {/* Mileage */}
            <div>
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Mileage (km) *</label>
              <input type="number" name="mileage" value={formData.mileage} onChange={handleChange} placeholder="e.g. 85000" className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] placeholder-[#0C2E3D]/50" />
            </div>
            
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
             {/* Cost */}
             <div className="md:col-span-1">
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Cost (Rs.)</label>
              <input type="number" name="cost" value={formData.cost} onChange={handleChange} placeholder="e.g. 12000" className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] placeholder-[#0C2E3D]/50" />
            </div>

            {/* Notes */}
            <div className="md:col-span-2">
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Notes</label>
              <input type="text" name="notes" value={formData.notes} onChange={handleChange} placeholder="e.g. Oil filter changed" className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] placeholder-[#0C2E3D]/50" />
            </div>

            {/* Receipt Upload (Optional) */}
            <div className="md:col-span-1">
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Receipt Image</label>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setReceiptFile(e.target.files[0])} 
                className="w-full p-1.5 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] text-sm file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-bold file:bg-[#0C2E3D] file:text-[#DAC6B6] hover:file:opacity-90"
              />
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <button type="submit" disabled={loading} className="w-full sm:w-auto px-6 py-2 bg-[#186784] text-[#DAC6B6] font-bold rounded shadow hover:opacity-90 transition disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Service'}
            </button>
          </div>
        </form>
      </div>

      {/* All Service Records */}
      <div className="bg-[#DAC6B6] rounded-xl p-4 sm:p-6 shadow-md border border-[#0C2E3D] mb-8 overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-2xl font-bold text-[#0C2E3D]">All Service Records</h2>
          <input 
            type="text" 
            placeholder="Search records..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#C0A088] text-[#0C2E3D] placeholder-[#0C2E3D]/70"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#0C2E3D]">
            <thead className="bg-[#C0A088] border-b border-[#0C2E3D]">
              <tr>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Vehicle</th>
                <th className="px-4 py-3 font-bold">Service Type</th>
                <th className="px-4 py-3 font-bold">Mileage (km)</th>
                <th className="px-4 py-3 font-bold">Cost (Rs.)</th>
                <th className="px-4 py-3 font-bold">Notes</th>
                <th className="px-4 py-3 font-bold">Receipt</th>
                <th className="px-4 py-3 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredServices.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-4 py-6 text-center font-medium opacity-70">
                    No service records found.
                  </td>
                </tr>
              ) : (
                filteredServices.map((service) => (
                  <tr key={service.id} className="border-b border-[#0C2E3D]/20 hover:bg-[#C0A088]/20 transition">
                    <td className="px-4 py-3 whitespace-nowrap">{new Date(service.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td className="px-4 py-3 font-medium">
                      {service.vehicleName.split('(')[0]}
                      <span className="block text-xs opacity-70">({service.vehicleName.split('(')[1] || ''}</span>
                    </td>
                    <td className="px-4 py-3 font-medium">{service.serviceType}</td>
                    <td className="px-4 py-3">{Number(service.mileage).toLocaleString()}</td>
                    <td className="px-4 py-3">{service.cost ? Number(service.cost).toLocaleString() : '-'}</td>
                    <td className="px-4 py-3">{service.notes || '-'}</td>
                    <td className="px-4 py-3">
                      {service.receiptUrl ? (
                        <a href={service.receiptUrl} target="_blank" rel="noopener noreferrer">
                          <img 
                            src={service.receiptUrl} 
                            alt="Receipt Thumbnail" 
                            className="h-10 w-10 object-cover rounded shadow border border-[#0C2E3D] hover:scale-110 transition cursor-pointer" 
                          />
                        </a>
                      ) : (
                        <span className="text-xs opacity-50 font-bold">N/A</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => handleDelete(service.id)} className="p-2 border border-red-500 text-red-600 rounded hover:bg-red-50 transition" title="Delete">
                          <FaTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
