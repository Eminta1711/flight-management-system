import { useState, useEffect } from 'react';
import { Plane, ArrowLeft, MapPin, Calendar, Clock, Users, DollarSign, Hotel } from 'lucide-react';
import { motion } from 'motion/react';
import axios from 'axios';

import type { PageType } from '../App';
interface EditFlightFormProps {
  onNavigate: (page: PageType, data?: any) => void;
  flightData: any;
}

interface Airline {
  id: number;
  name: string;
  aircraft_type: string;
}

export function EditFlightForm({ onNavigate, flightData }: EditFlightFormProps) {
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [formData, setFormData] = useState({
    flight_number: flightData?.flight_number || '',
    airline_id: flightData?.airline_id || 1,
    start_airport: flightData?.start_airport || '',
    end_airport: flightData?.end_airport || '',
    departure_date: flightData?.departure_date?.split('T')[0] || '',
    departure_time: flightData?.departure_time || '',
    arrival_date: flightData?.arrival_date?.split('T')[0] || '',
    arrival_time: flightData?.arrival_time || '',
    economy_seats: flightData?.economy_seats || '',
    business_seats: flightData?.business_seats || '',
    first_class_seats: flightData?.first_class_seats || '',
    economy_price: flightData?.economy_price || '',
    business_price: flightData?.business_price || '',
    first_class_price: flightData?.first_class_price || '',
    status: flightData?.status || 'Scheduled',
    standby_hotels: flightData?.standby_hotels === 1 || flightData?.standby_hotels === true || false,
    standby_airport: flightData?.standby_airport || '',
    standby_arrival_date: flightData?.standby_arrival_date?.split('T')[0] || '',
    standby_arrival_time: flightData?.standby_arrival_time || '',
    standby_departure_date: flightData?.standby_departure_date?.split('T')[0] || '',
    standby_departure_time: flightData?.standby_departure_time || '',
    connecting_flight_number: flightData?.connecting_flight_number || '',
    connecting_airline_id: flightData?.connecting_airline_id || ''
  });
  
  // Airport autocomplete state
  const [startSuggestions, setStartSuggestions] = useState<any[]>([]);
  const [endSuggestions, setEndSuggestions] = useState<any[]>([]);
  const [standbySuggestions, setStandbySuggestions] = useState<any[]>([]);

  useEffect(() => {
    // Fetch airlines for dropdown
    const fetchAirlines = async () => {
      try {
        const res = await axios.get('${import.meta.env.VITE_API_URL}/api/airlines');
        setAirlines(res.data);
      } catch (err) {
        console.error('Error fetching airlines:', err);
      }
    };
    fetchAirlines();
  }, []);

  // Fetch airport suggestions
  const fetchAirports = async (query: string, setSuggestions: React.Dispatch<React.SetStateAction<any[]>>) => {
    if (!query || query.length < 2) return setSuggestions([]);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/airports?query=${query}`);
      setSuggestions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAirports(formData.start_airport, setStartSuggestions);
    }, 300);
    return () => clearTimeout(timer);
  }, [formData.start_airport]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAirports(formData.end_airport, setEndSuggestions);
    }, 300);
    return () => clearTimeout(timer);
  }, [formData.end_airport]);

  useEffect(() => {
    if (formData.standby_hotels) {
      const timer = setTimeout(() => {
        fetchAirports(formData.standby_airport, setStandbySuggestions);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [formData.standby_airport, formData.standby_hotels]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value,
      // Clear standby fields when standby_hotels is turned off
      ...(name === 'standby_hotels' && !checked ? { 
        standby_airport: '',
        standby_arrival_date: '',
        standby_arrival_time: '',
        standby_departure_date: '',
        standby_departure_time: '',
        connecting_flight_number: '',
        connecting_airline_id: ''
      } : {})
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await axios.put(`${import.meta.env.VITE_API_URL}/api/flights/${flightData.id}`, formData);
      if (res.data.success) {
        alert('Flight updated successfully!');
        onNavigate('admin-dashboard');
      } else {
        alert('Error updating flight');
      }
    } catch (err) {
      console.error(err);
      alert('Network error');
    }
  };

  return (
    <div className="min-h-screen bg-soft-grey">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FFB703 0%, #FF8C00 100%)' }}>
                <Plane className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                Edit Flight
              </span>
            </div>
            <button
              onClick={() => onNavigate('admin-dashboard')}
              className="flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-lg"
        >
          <h1 className="text-3xl font-bold mb-8" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
            Edit Flight: {flightData?.flight_number}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Flight Number & Aircraft */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Flight Number</label>
                <div className="relative">
                  <Plane className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="flight_number"
                    value={formData.flight_number}
                    onChange={handleChange}
                    placeholder="SL1847"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Aircraft Type</label>
                <select 
                  name="airline_id"
                  value={formData.airline_id}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                >
                  {airlines.map((airline) => (
                    <option key={airline.id} value={airline.id}>
                      {airline.aircraft_type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Route Information */}
            <div className="p-6 rounded-2xl" style={{ backgroundColor: '#F5F7FA' }}>
              <h3 className="font-semibold mb-4" style={{ fontFamily: 'Montserrat' }}>Route Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departure Airport</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="start_airport"
                      value={formData.start_airport}
                      onChange={handleChange}
                      placeholder="JFK - New York"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      autoComplete="off"
                      required
                    />
                    {startSuggestions.length > 0 && (
                      <ul className="absolute z-10 w-full bg-white border border-gray-200 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg">
                        {startSuggestions.map((airport) => (
                          <li
                            key={airport.id}
                            className="px-4 py-2 hover:bg-sky-100 cursor-pointer"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, start_airport: `${airport.code} - ${airport.city}` }));
                              setStartSuggestions([]);
                            }}
                          >
                            {airport.code} - {airport.name}, {airport.city}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Arrival Airport</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      name="end_airport"
                      value={formData.end_airport}
                      onChange={handleChange}
                      placeholder="LHR - London"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      autoComplete="off"
                      required
                    />
                    {endSuggestions.length > 0 && (
                      <ul className="absolute z-10 w-full bg-white border border-gray-200 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg">
                        {endSuggestions.map((airport) => (
                          <li
                            key={airport.id}
                            className="px-4 py-2 hover:bg-sky-100 cursor-pointer"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, end_airport: `${airport.code} - ${airport.city}` }));
                              setEndSuggestions([]);
                            }}
                          >
                            {airport.code} - {airport.name}, {airport.city}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule */}
            <div className="p-6 rounded-2xl" style={{ backgroundColor: '#F5F7FA' }}>
              <h3 className="font-semibold mb-4" style={{ fontFamily: 'Montserrat' }}>Schedule</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departure Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      name="departure_date"
                      value={formData.departure_date}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departure Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="time"
                      name="departure_time"
                      value={formData.departure_time}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Arrival Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      name="arrival_date"
                      value={formData.arrival_date}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Arrival Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="time"
                      name="arrival_time"
                      value={formData.arrival_time}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Capacity & Pricing */}
            <div className="p-6 rounded-2xl" style={{ backgroundColor: '#F5F7FA' }}>
              <h3 className="font-semibold mb-4" style={{ fontFamily: 'Montserrat' }}>Capacity & Pricing</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Economy Seats</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      name="economy_seats"
                      value={formData.economy_seats}
                      onChange={handleChange}
                      placeholder="150"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Business Seats</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      name="business_seats"
                      value={formData.business_seats}
                      onChange={handleChange}
                      placeholder="30"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Class Seats</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      name="first_class_seats"
                      value={formData.first_class_seats}
                      onChange={handleChange}
                      placeholder="12"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Economy Price ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      name="economy_price"
                      value={formData.economy_price}
                      onChange={handleChange}
                      placeholder="850"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Business Price ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      name="business_price"
                      value={formData.business_price}
                      onChange={handleChange}
                      placeholder="1250"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Class Price ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      name="first_class_price"
                      value={formData.first_class_price}
                      onChange={handleChange}
                      placeholder="2500"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Flight Status</label>
              <select 
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
              >
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Delayed">Delayed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Standby Hotels Option */}
            <div className="p-6 rounded-2xl" style={{ backgroundColor: '#FFF7E6' }}>
              <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ fontFamily: 'Montserrat' }}>
                <Hotel className="w-5 h-5" style={{ color: '#FF8C00' }} />
                Layover Hotel Option
              </h3>
              <div className="space-y-4">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="standby_hotels"
                    checked={formData.standby_hotels}
                    onChange={handleChange}
                    className="w-5 h-5 rounded border-gray-300 text-sky-500 focus:ring-sky-500"
                  />
                  <span className="text-gray-700 font-medium">Enable Standby Hotel Booking</span>
                </label>
                <p className="text-sm text-gray-500 ml-8">
                  When enabled, passengers can book hotels near the layover airport during their journey.
                </p>
                
                {formData.standby_hotels && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 space-y-4"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Standby/Layover Airport</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          name="standby_airport"
                          value={formData.standby_airport}
                          onChange={handleChange}
                          placeholder="LHR - London Heathrow"
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                          autoComplete="off"
                          required={formData.standby_hotels}
                        />
                        {standbySuggestions.length > 0 && (
                          <ul className="absolute z-10 w-full bg-white border border-gray-200 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg">
                            {standbySuggestions.map((airport) => (
                              <li
                                key={airport.id}
                                className="px-4 py-2 hover:bg-sky-100 cursor-pointer"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, standby_airport: `${airport.code} - ${airport.city}` }));
                                  setStandbySuggestions([]);
                                }}
                              >
                                {airport.code} - {airport.name}, {airport.city}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    {/* Layover Arrival Schedule */}
                    <div className="p-4 rounded-xl bg-white border border-orange-200">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Arrival at Layover Airport</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Arrival Date</label>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="date"
                              name="standby_arrival_date"
                              value={formData.standby_arrival_date}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent text-sm"
                              required={formData.standby_hotels}
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Arrival Time</label>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="time"
                              name="standby_arrival_time"
                              value={formData.standby_arrival_time}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent text-sm"
                              required={formData.standby_hotels}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Layover Departure Schedule */}
                    <div className="p-4 rounded-xl bg-white border border-orange-200">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Departure from Layover Airport</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Departure Date</label>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="date"
                              name="standby_departure_date"
                              value={formData.standby_departure_date}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent text-sm"
                              required={formData.standby_hotels}
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Departure Time</label>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="time"
                              name="standby_departure_time"
                              value={formData.standby_departure_time}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent text-sm"
                              required={formData.standby_hotels}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Connecting Flight Info (Layover → Destination) */}
                    <div className="p-4 rounded-xl bg-white border border-orange-200">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Connecting Flight (Layover → Destination)</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Flight Number</label>
                          <div className="relative">
                            <Plane className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="text"
                              name="connecting_flight_number"
                              value={formData.connecting_flight_number}
                              onChange={handleChange}
                              placeholder="SL1848"
                              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent text-sm"
                              required={formData.standby_hotels}
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Aircraft Type</label>
                          <select
                            name="connecting_airline_id"
                            value={formData.connecting_airline_id}
                            onChange={handleChange}
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent text-sm"
                            required={formData.standby_hotels}
                          >
                            <option value="">Select Aircraft</option>
                            {airlines.map((airline) => (
                              <option key={airline.id} value={airline.id}>
                                {airline.aircraft_type}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex space-x-4 pt-6">
              <motion.button
                type="submit"
                className="flex-1 py-4 rounded-xl font-semibold text-white shadow-lg text-lg"
                style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Update Flight
              </motion.button>

              <motion.button
                type="button"
                onClick={() => onNavigate('admin-dashboard')}
                className="flex-1 py-4 rounded-xl font-semibold border-2 transition-colors"
                style={{ borderColor: '#0B3D91', color: '#0B3D91' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Cancel
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
