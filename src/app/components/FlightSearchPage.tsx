import { useState, useEffect } from 'react';
import { Plane, MapPin, Calendar, Users, Search, Menu, User } from 'lucide-react';
import { motion } from 'motion/react';
import axios from 'axios';

import type { PageType } from '../App';
interface FlightSearchPageProps {
  onNavigate: (page: PageType, data?: any) => void;
}

export function FlightSearchPage({ onNavigate }: FlightSearchPageProps) {
  const [passengers, setPassengers] = useState(1);
  const [fromQuery, setFromQuery] = useState('');
  const [fromSuggestions, setFromSuggestions] = useState<any[]>([]);
  const [toQuery, setToQuery] = useState('');
  const [toSuggestions, setToSuggestions] = useState<any[]>([]);

  const fetchAirports = async (query: string, setSuggestions: React.Dispatch<React.SetStateAction<any[]>>) => {
    if (!query) return setSuggestions([]);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/airports?query=${query}`);
      setSuggestions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAirports(fromQuery, setFromSuggestions);
  }, [fromQuery]);

  useEffect(() => {
    fetchAirports(toQuery, setToSuggestions);
  }, [toQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const extractCode = (q: string) => {
      const m = q.match(/\(([^)]+)\)/);
      return m ? m[1] : q;
    };
    const fromCode = extractCode(fromQuery.trim());
    const toCode = extractCode(toQuery.trim());
    onNavigate('flight-results', { passengerCount: passengers, from: fromCode, to: toCode });
  };

  return (
    <div className="min-h-screen bg-soft-grey">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}>
                <Plane className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                SkyLux Airlines
              </span>
            </div>
            <div className="flex items-center space-x-6">
              <button onClick={() => onNavigate('my-bookings')} className="text-gray-700 hover:text-primary transition-colors">My Bookings</button>
              <button onClick={() => onNavigate('support')} className="text-gray-700 hover:text-primary transition-colors">Support</button>
              <button onClick={() => onNavigate('profile')} className="flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors">
                <User className="w-5 h-5" />
                <span>Profile</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative h-[500px] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1627663412345-aad473f2ba39?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwbGFuZSUyMGZseWluZyUyMGNsb3VkcyUyMHNreXxlbnwxfHx8fDE3NzI2MzAxODN8MA&ixlib=rb-4.1.0&q=80&w=1080)',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-navy-blue/90 to-navy-blue/60" />
        </div>

        {/* Animated Airplane */}
        <motion.div
          className="absolute top-20 right-20 text-white/20"
          animate={{
            x: [0, 50, 0],
            y: [0, -30, 0],
            rotate: [0, 5, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        >
          <Plane className="w-64 h-64" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4" style={{ fontFamily: 'Montserrat' }}>
              Explore the World
            </h1>
            <p className="text-xl text-white/90 mb-8">
              Book your next adventure with SkyLux Airlines
            </p>
          </motion.div>

          {/* Search Box */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="glass rounded-3xl p-8 shadow-2xl max-w-5xl"
          >
            <form onSubmit={handleSearch}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {/* From */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="New York (JFK)"
                      value={fromQuery}
                      onChange={(e) => setFromQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      autoComplete="off"
                      required
                    />
                    {fromSuggestions.length > 0 && (
                      <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg">
                        {fromSuggestions.map((airport) => (
                          <li
                            key={airport.id}
                            className="px-4 py-2 hover:bg-sky-100 cursor-pointer"
                            onClick={() => {
                              setFromQuery(`${airport.name} (${airport.code})`);
                              setFromSuggestions([]);
                            }}
                          >
                            {airport.name} ({airport.code}) - {airport.city}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* To */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="London (LHR)"
                      value={toQuery}
                      onChange={(e) => setToQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      autoComplete="off"
                      required
                    />
                    {toSuggestions.length > 0 && (
                      <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-xl mt-1 max-h-60 overflow-y-auto shadow-lg">
                        {toSuggestions.map((airport) => (
                          <li
                            key={airport.id}
                            className="px-4 py-2 hover:bg-sky-100 cursor-pointer"
                            onClick={() => {
                              setToQuery(`${airport.name} (${airport.code})`);
                              setToSuggestions([]);
                            }}
                          >
                            {airport.name} ({airport.code}) - {airport.city}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Departure Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departure Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Passengers and Search Button */}
              <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Passengers</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      min="1"
                      max="9"
                      value={passengers}
                      onChange={(e) => setPassengers(parseInt(e.target.value))}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                    />
                  </div>
                </div>

                <motion.button
                  type="submit"
                  className="px-8 py-3 rounded-xl font-semibold text-white shadow-lg flex items-center space-x-2"
                  style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Search className="w-5 h-5" />
                  <span>Search Flights</span>
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div
            className="bg-white rounded-2xl p-6 shadow-lg text-center"
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
          >
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#00C2FF20' }}>
              <Plane className="w-8 h-8" style={{ color: '#00C2FF' }} />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Montserrat' }}>Premium Comfort</h3>
            <p className="text-gray-600">Experience luxury in every journey with our world-class amenities</p>
          </motion.div>

          <motion.div
            className="bg-white rounded-2xl p-6 shadow-lg text-center"
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
          >
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#FFB70320' }}>
              <MapPin className="w-8 h-8" style={{ color: '#FFB703' }} />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Montserrat' }}>Global Network</h3>
            <p className="text-gray-600">Fly to over 150 destinations across 6 continents</p>
          </motion.div>

          <motion.div
            className="bg-white rounded-2xl p-6 shadow-lg text-center"
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
          >
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#0B3D9120' }}>
              <Users className="w-8 h-8" style={{ color: '#0B3D91' }} />
            </div>
            <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Montserrat' }}>Award-Winning Service</h3>
            <p className="text-gray-600">Recognized for excellence in customer satisfaction</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
