import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, where } from 'firebase/firestore';
import { FaEdit, FaTrash, FaCheck } from 'react-icons/fa';
import { useAppContext } from '../context/AppContext';

export default function Reminders() {
  const { user } = useAppContext();
  const [vehicles, setVehicles] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  
  const [formData, setFormData] = useState({
    vehicleId: '',
    reminderType: '',
    dueDate: '',
    dueMileage: '',
    notes: ''
  });

  useEffect(() => {
    if (user) {
      fetchVehicles();
      fetchReminders();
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

  async function fetchReminders() {
    try {
      const q = query(collection(db, "reminders"), where("userId", "==", user.uid));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Sort by due date ascending
      data.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
      setReminders(data);
    } catch (err) {
      console.log("Error fetching reminders:", err);
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.vehicleId || !formData.reminderType || !formData.dueDate) {
      setError("Please fill in all required fields (*).");
      return;
    }
    setError('');
    setLoading(true);

    try {
      const selectedVehicle = vehicles.find(v => v.id === formData.vehicleId);
      await addDoc(collection(db, 'reminders'), {
        userId: user.uid,
        vehicleId: formData.vehicleId,
        vehicleName: `${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.licensePlate})`,
        reminderType: formData.reminderType,
        dueDate: formData.dueDate,
        dueMileage: formData.dueMileage,
        notes: formData.notes,
        completed: false,
        createdAt: new Date().toISOString()
      });
      
      setFormData({ vehicleId: '', reminderType: '', dueDate: '', dueMileage: '', notes: '' });
      fetchReminders();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this reminder?")) return;
    try {
      await deleteDoc(doc(db, "reminders", id));
      setReminders(reminders.filter(r => r.id !== id));
    } catch (err) {
      console.log("Error deleting:", err);
    }
  };

  const handleToggleComplete = async (id, currentStatus) => {
    try {
      const docRef = doc(db, 'reminders', id);
      await updateDoc(docRef, { completed: !currentStatus });
      fetchReminders();
    } catch (err) {
      console.log("Error updating reminder:", err);
    }
  };

  const getStatus = (reminder) => {
    if (reminder.completed) return { text: 'Completed', color: 'bg-green-100 text-green-800 border-green-200' };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(reminder.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: 'Overdue', color: 'bg-red-100 text-red-800 border-red-200' };
    } else {
      return { text: 'Upcoming', color: 'bg-blue-100 text-blue-800 border-blue-200' };
    }
  };

  const getDiffDaysText = (reminder) => {
    if (reminder.completed) return '';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(reminder.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return `(${Math.abs(diffDays)} days ago)`;
    if (diffDays === 0) return '(Today)';
    if (diffDays === 1) return '(in 1 day)';
    return `(in ${diffDays} days)`;
  };

  const filteredReminders = reminders.filter(r => {
    if (filter === 'All') return true;
    const status = getStatus(r).text;
    return status === filter;
  });

  return (
    <div className="w-full max-w-7xl mx-auto mt-8 px-4 font-sans">
      
      {/* Page Header */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold">Reminders</h1>
          <p className="mt-1 font-medium">Set and track all your vehicle maintenance reminders.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm font-bold border border-red-700">
          {error}
        </div>
      )}

      {/* Add New Reminder Form */}
      <div className="bg-[#C0A088] rounded-xl p-4 sm:p-6 shadow-md border border-[#0C2E3D] mb-8">
        <h2 className="text-xl font-bold text-[#0C2E3D] mb-4">Add New Reminder</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            
            {/* Vehicle */}
            <div>
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Vehicle <span className="text-red-600">*</span></label>
              <select name="vehicleId" value={formData.vehicleId} onChange={handleChange} className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D]">
                <option value="">Select Vehicle</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.make} {v.model} ({v.licensePlate})</option>
                ))}
              </select>
            </div>

            {/* Reminder Type */}
            <div>
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Reminder Type <span className="text-red-600">*</span></label>
              <select name="reminderType" value={formData.reminderType} onChange={handleChange} className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D]">
                <option value="">Select Reminder Type</option>
                <option value="Oil Change">Oil Change</option>
                <option value="Brake Check">Brake Check</option>
                <option value="Air Filter Change">Air Filter Change</option>
                <option value="Tire Rotation">Tire Rotation</option>
                <option value="Battery Check">Battery Check</option>
                <option value="Insurance Renewal">Insurance Renewal</option>
                <option value="Registration Renewal">Registration Renewal</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Due Date <span className="text-red-600">*</span></label>
              <input type="date" name="dueDate" value={formData.dueDate} onChange={handleChange} className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D]" />
            </div>

            {/* Due Mileage */}
            <div>
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Due Mileage (km)</label>
              <input type="number" name="dueMileage" value={formData.dueMileage} onChange={handleChange} placeholder="e.g. 90000" className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] placeholder-[#0C2E3D]/50" />
            </div>
            
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="md:col-span-3">
              <label className="block text-sm font-bold mb-1 text-[#0C2E3D]">Notes (Optional)</label>
              <input type="text" name="notes" value={formData.notes} onChange={handleChange} placeholder="e.g. Oil change, tire rotation, etc." className="w-full p-2 border border-[#0C2E3D] rounded focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] placeholder-[#0C2E3D]/50" />
            </div>
            <div className="md:col-span-1 flex items-end">
              <button type="submit" disabled={loading} className="w-full py-2 bg-[#186784] text-[#DAC6B6] font-bold rounded shadow hover:opacity-90 transition disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Reminder'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Upcoming Reminders Section */}
      <div className="bg-[#DAC6B6] rounded-xl p-4 sm:p-6 shadow-md border border-[#0C2E3D] mb-8 overflow-hidden">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h2 className="text-2xl font-bold text-[#0C2E3D]">Upcoming Reminders</h2>
          
          {/* Filters */}
          <div className="flex flex-wrap gap-2 text-sm font-bold">
            {['All', 'Upcoming', 'Overdue', 'Completed'].map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded border transition ${
                  filter === f 
                  ? 'bg-[#186784] text-[#DAC6B6] border-[#186784]' 
                  : 'bg-white/40 text-[#0C2E3D] border-[#0C2E3D]/30 hover:bg-white/60'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#0C2E3D]">
            <thead className="bg-[#C0A088] border-b border-[#0C2E3D]">
              <tr>
                <th className="px-4 py-3 font-bold">Vehicle</th>
                <th className="px-4 py-3 font-bold">Reminder Type</th>
                <th className="px-4 py-3 font-bold">Due Date</th>
                <th className="px-4 py-3 font-bold">Due Mileage (km)</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReminders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-center font-medium opacity-70">
                    No reminders found for this filter.
                  </td>
                </tr>
              ) : (
                filteredReminders.map((reminder) => {
                  const status = getStatus(reminder);
                  const diffText = getDiffDaysText(reminder);
                  
                  return (
                    <tr key={reminder.id} className="border-b border-[#0C2E3D]/20 hover:bg-[#C0A088]/20 transition">
                      <td className="px-4 py-3">
                        <div className="font-bold">{reminder.vehicleName.split('(')[0]}</div>
                        <div className="text-xs opacity-70">({reminder.vehicleName.split('(')[1] || ''}</div>
                      </td>
                      <td className="px-4 py-3 font-bold">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#186784]/10 flex items-center justify-center border border-[#186784]/30">
                            {/* Simple generic icon for all types */}
                            <svg className="w-4 h-4 text-[#186784]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                          </div>
                          {reminder.reminderType}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold">{new Date(reminder.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                        <div className={`text-xs font-bold ${status.text === 'Overdue' ? 'text-red-600' : 'opacity-70'}`}>{diffText}</div>
                      </td>
                      <td className="px-4 py-3 font-bold">{reminder.dueMileage ? Number(reminder.dueMileage).toLocaleString() : '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${status.color}`}>
                          {status.text}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button onClick={() => handleToggleComplete(reminder.id, reminder.completed)} className={`p-2 border rounded transition ${reminder.completed ? 'border-gray-400 text-gray-500 hover:bg-gray-100' : 'border-green-500 text-green-600 hover:bg-green-50'}`} title={reminder.completed ? "Mark Incomplete" : "Mark Complete"}>
                            <FaCheck size={14} />
                          </button>
                          <button onClick={() => handleDelete(reminder.id)} className="p-2 border border-red-500 text-red-600 rounded hover:bg-red-50 transition" title="Delete">
                            <FaTrash size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
