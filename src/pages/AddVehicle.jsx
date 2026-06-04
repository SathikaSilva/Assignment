import React, { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export default function AddVehicle() {
  const navigate = useNavigate();
  const { user } = useAppContext();
  const [formData, setFormData] = useState({
    name: '',
    make: '',
    model: '',
    year: '',
    licensePlate: '',
    mileage: '',
    fuelType: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let imageUrl = "";
      if (imageFile) {
        if (imageFile.size > 800000) {
           throw new Error("Image is too large. Please upload an image smaller than 800KB.");
        }
        imageUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve(event.target.result);
          reader.onerror = () => reject(new Error("Failed to read image file."));
          reader.readAsDataURL(imageFile);
        });
      }

      await addDoc(collection(db, 'vehicles'), {
        userId: user.uid,
        name: formData.name,
        make: formData.make,
        model: formData.model,
        year: formData.year,
        licensePlate: formData.licensePlate,
        mileage: formData.mileage,
        fuelType: formData.fuelType,
        imageUrl: imageUrl,
        lastService: "Never", // Default value
        createdAt: new Date().toISOString()
      });
      
      navigate('/');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 px-4 font-sans">
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Add Vehicle</h1>
        <p className="font-medium mt-1">Enter your vehicle details below.</p>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm font-bold border border-red-700">
          {error}
        </div>
      )}

      {/* Form Container */}
      <div className="bg-[#C0A088] rounded-xl p-8 shadow-md border border-[#0C2E3D]">
        <form onSubmit={handleSubmit}>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            
            {/* Vehicle Name */}
            <div>
              <label className="block text-sm font-bold text-[#0C2E3D] mb-2">
                Vehicle Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. My Car"
                className="w-full p-3 border border-[#0C2E3D] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] placeholder-[#0C2E3D]/50"
              />
            </div>

            {/* Brand (Make) */}
            <div>
              <label className="block text-sm font-bold text-[#0C2E3D] mb-2">
                Brand <span className="text-red-600">*</span>
              </label>
              <select
                name="make"
                required
                value={formData.make}
                onChange={handleChange}
                className="w-full p-3 border border-[#0C2E3D] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D]"
              >
                <option value="">Select Brand</option>
                <option value="Toyota">Toyota</option>
                <option value="Honda">Honda</option>
                <option value="Suzuki">Suzuki</option>
                <option value="Hyundai">Hyundai</option>
                <option value="Ford">Ford</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Model */}
            <div>
              <label className="block text-sm font-bold text-[#0C2E3D] mb-2">
                Model <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="model"
                required
                value={formData.model}
                onChange={handleChange}
                placeholder="e.g. Corolla"
                className="w-full p-3 border border-[#0C2E3D] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] placeholder-[#0C2E3D]/50"
              />
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-bold text-[#0C2E3D] mb-2">
                Year <span className="text-red-600">*</span>
              </label>
              <select
                name="year"
                required
                value={formData.year}
                onChange={handleChange}
                className="w-full p-3 border border-[#0C2E3D] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D]"
              >
                <option value="">Select Year</option>
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
                <option value="2022">2022</option>
                <option value="2021">2021</option>
                <option value="2020">2020</option>
                <option value="Older">Older</option>
              </select>
            </div>

            {/* Registration Number */}
            <div>
              <label className="block text-sm font-bold text-[#0C2E3D] mb-2">
                Registration Number <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="licensePlate"
                required
                value={formData.licensePlate}
                onChange={handleChange}
                placeholder="e.g. CAA-1234"
                className="w-full p-3 border border-[#0C2E3D] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] placeholder-[#0C2E3D]/50"
              />
            </div>

            {/* Current Mileage */}
            <div>
              <label className="block text-sm font-bold text-[#0C2E3D] mb-2">
                Current Mileage (km) <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                name="mileage"
                required
                value={formData.mileage}
                onChange={handleChange}
                placeholder="e.g. 85000"
                className="w-full p-3 border border-[#0C2E3D] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] placeholder-[#0C2E3D]/50"
              />
            </div>

            {/* Fuel Type */}
            <div>
              <label className="block text-sm font-bold text-[#0C2E3D] mb-2">
                Fuel Type
              </label>
              <select
                name="fuelType"
                value={formData.fuelType}
                onChange={handleChange}
                className="w-full p-3 border border-[#0C2E3D] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D]"
              >
                <option value="">Select Fuel Type</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
              </select>
            </div>
            
            {/* Vehicle Image */}
            <div>
              <label className="block text-sm font-bold text-[#0C2E3D] mb-2">
                Vehicle Image (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="w-full p-2 border border-[#0C2E3D] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#186784] bg-[#DAC6B6] text-[#0C2E3D] text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-bold file:bg-[#0C2E3D] file:text-[#DAC6B6] hover:file:opacity-90"
              />
            </div>
            
          </div>

          <hr className="border-[#0C2E3D] my-6 opacity-30" />

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full sm:w-auto px-6 py-3 border-2 border-[#186784] text-[#186784] font-bold rounded-lg hover:bg-[#DAC6B6] transition"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 bg-[#186784] text-[#DAC6B6] font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Vehicle'}
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}
