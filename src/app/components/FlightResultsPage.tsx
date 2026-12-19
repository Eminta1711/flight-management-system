import { useState, useEffect } from 'react';
import { Plane, Clock, Users, Filter, ChevronRight, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import axios from 'axios';

import type { PageType } from '../App';
interface FlightResultsPageProps {
  onNavigate: (page: PageType, data?: any) => void;
  passengerCount?: number;
}

interface Flight {
  id: number;
  flight_number: string;
  airline_name: string;
  aircraft_type: string;
  start_airport: string;
  end_airport: string;
  departure_date: string;
  departure_time: string;
  arrival_date: string;
  arrival_time: string;
  economy_seats: number;
  business_seats: number;
  first_class_seats: number;
  economy_price: number;
  business_price: number;
  first_class_price: number;
  status: string;
}

interface FlightResultsPagePropsWithRoute extends FlightResultsPageProps {
  from?: string;
  to?: string;
}

export function FlightResultsPage({ onNavigate, passengerCount = 1, from, to }: FlightResultsPagePropsWithRoute) {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [selectedClass, setSelectedClass] = useState<string[]>([]);
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);

  // Fetch flights from backend
  useEffect(() => {
    const fetchFlights = async () => {
      try {
        const res = await axios.get('${import.meta.env.VITE_API_URL}/api/flights');
        const all = res.data;
        const matchAirport = (field: string, query?: string) => {
          if (!query) return true;
          const q = query.toLowerCase();
          return field.toLowerCase().includes(q) || field.toLowerCase().includes(q.replace(/\s/g, ''));
        };

        if (from && to) {
          setFlights(Array.isArray(all) ? all.filter((f: any) => matchAirport(f.start_airport, from) && matchAirport(f.end_airport, to)) : []);
        } else {
          setFlights(all);
        }
      } catch (err) {
        console.error('Error fetching flights:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFlights();
  }, []);

  // Format time for display
  const formatTime = (time: string) => {
    if (!time) return '--:--';
    return time.substring(0, 5);
  };

  // Get total seats
  const getTotalSeats = (flight: Flight) => {
    return flight.economy_seats + flight.business_seats + flight.first_class_seats;
  };

  // Get lowest price
  const getLowestPrice = (flight: Flight) => {
    return Math.min(flight.economy_price, flight.business_price, flight.first_class_price);
  };

  // Derived filtered flights based on price range, availability, selected class and airlines
  const filteredFlights = flights.filter((flight) => {
    // Helper to check seats for a class
    const classHasSeats = (classType: string) => {
      if (classType === 'Economy') return flight.economy_seats > 0 && flight.economy_price >= priceRange[0] && flight.economy_price <= priceRange[1];
      if (classType === 'Business') return flight.business_seats > 0 && flight.business_price >= priceRange[0] && flight.business_price <= priceRange[1];
      if (classType === 'First Class') return flight.first_class_seats > 0 && flight.first_class_price >= priceRange[0] && flight.first_class_price <= priceRange[1];
      return false;
    };

    // If user selected specific classes, require at least one selected class to be available and in price range
    if (selectedClass.length > 0) {
      const anyClassOk = selectedClass.some(cls => classHasSeats(cls));
      if (!anyClassOk) return false;
    } else {
      // No class filter: require that the flight has any seats available and its lowest price falls within range
      const anySeats = (flight.economy_seats + flight.business_seats + flight.first_class_seats) > 0;
      const lowest = getLowestPrice(flight);
      if (!anySeats) return false;
      if (lowest < priceRange[0] || lowest > priceRange[1]) return false;
    }

    // Airline filter
    if (selectedAirlines.length > 0 && !selectedAirlines.includes(flight.airline_name)) return false;

    return true;
  });

  const toggleClass = (classType: string) => {
    setSelectedClass(prev =>
      prev.includes(classType)
        ? prev.filter(c => c !== classType)
        : [...prev, classType]
    );
  };

  const toggleAirline = (airline: string) => {
    setSelectedAirlines(prev =>
      prev.includes(airline)
        ? prev.filter(a => a !== airline)
        : [...prev, airline]
    );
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
            <button
              onClick={() => onNavigate('flight-search')}
              className="flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Search</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
            Available Flights
          </h1>
          <p className="text-gray-600">{filteredFlights.length} flights found</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-lg sticky top-8">
              <div className="flex items-center space-x-2 mb-6">
                <Filter className="w-5 h-5" style={{ color: '#0B3D91' }} />
                <h2 className="text-xl font-semibold" style={{ fontFamily: 'Montserrat' }}>Filters</h2>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3 text-gray-700">Price Range</h3>
                <input
                  type="range"
                  min="0"
                  max="10000"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                  style={{ background: 'linear-gradient(to right, #00C2FF, #0B3D91)' }}
                />
                <div className="flex justify-between mt-2 text-sm text-gray-600">
                  <span>${priceRange[0]}</span>
                  <span>${priceRange[1]}</span>
                </div>
              </div>

              {/* Class Type */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3 text-gray-700">Class Type</h3>
                <div className="space-y-2">
                  {['Economy', 'Business', 'First Class'].map((classType) => (
                    <label key={classType} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedClass.includes(classType)}
                        onChange={() => toggleClass(classType)}
                        className="w-4 h-4 rounded border-gray-300"
                        style={{ accentColor: '#00C2FF' }}
                      />
                      <span className="text-gray-700">{classType}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Airlines */}
              <div>
                <h3 className="font-semibold mb-3 text-gray-700">Airlines</h3>
                <div className="space-y-2">
                  {['SkyLux Airlines', 'Emirates', 'Qatar Airways', 'British Airways'].map((airline) => (
                    <label key={airline} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedAirlines.includes(airline)}
                        onChange={() => toggleAirline(airline)}
                        className="w-4 h-4 rounded border-gray-300"
                        style={{ accentColor: '#00C2FF' }}
                      />
                      <span className="text-gray-700 text-sm">{airline}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Flight Cards */}
          <div className="lg:col-span-3 space-y-4">
            {loading ? (
              <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
                <p className="text-gray-600">Loading flights...</p>
              </div>
            ) : flights.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
                <p className="text-gray-600">No flights found. Add a flight from the admin dashboard.</p>
              </div>
            ) : (
              filteredFlights.map((flight, index) => (
                <motion.div
                  key={flight.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    {/* Airline Info */}
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl" style={{ backgroundColor: '#0B3D9110' }}>
                        ✈️
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg" style={{ fontFamily: 'Montserrat' }}>
                          {flight.flight_number}
                        </h3>
                        <div className="text-sm text-gray-600">{flight.airline_name} • {flight.aircraft_type}</div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            flight.status === 'Active' ? 'bg-green-100 text-green-700' :
                            flight.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                            flight.status === 'Delayed' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {flight.status}
                          </span>
                          <span className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            {getTotalSeats(flight)} seats
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Flight Times */}
                    <div className="flex items-center space-x-8">
                      <div className="text-center">
                        <div className="text-2xl font-bold" style={{ color: '#0B3D91' }}>{formatTime(flight.departure_time)}</div>
                        <div className="text-sm text-gray-600">{flight.start_airport}</div>
                      </div>

                      <div className="flex flex-col items-center">
                        <div className="flex items-center space-x-2 text-gray-400">
                          <div className="w-2 h-2 rounded-full bg-sky-blue"></div>
                          <div className="w-24 h-px bg-gray-300 relative">
                            <Plane className="w-4 h-4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-sky-blue" />
                          </div>
                          <div className="w-2 h-2 rounded-full bg-sky-blue"></div>
                        </div>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Clock className="w-3 h-3 mr-1" />
                          {flight.departure_date}
                        </div>
                      </div>

                      <div className="text-center">
                        <div className="text-2xl font-bold" style={{ color: '#0B3D91' }}>{formatTime(flight.arrival_time)}</div>
                        <div className="text-sm text-gray-600">{flight.end_airport}</div>
                      </div>
                    </div>

                    {/* Price & Select Button */}
                    <div className="flex flex-col items-end space-y-3">
                      <div className="text-right">
                        <div className="text-sm text-gray-600">From</div>
                        <div className="text-3xl font-bold" style={{ fontFamily: 'Montserrat', color: '#FFB703' }}>
                          ${getLowestPrice(flight).toFixed(2)}
                        </div>
                      </div>
                      <motion.button
                        onClick={() => onNavigate('flight-details', { flight, passengerCount })}
                        className="px-6 py-2.5 rounded-xl font-semibold text-white shadow-lg flex items-center space-x-2"
                        style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <span>Select</span>
                        <ChevronRight className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
