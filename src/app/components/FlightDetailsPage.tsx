import { useState, useEffect } from 'react';
import { Plane, MapPin, Clock, Briefcase, User, Mail, Phone, ArrowLeft, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
// axios removed: no admin/summary data shown in user view
import FlightMap from './FlightMap';

interface FlightData {
  id: number;
  flight_number: string;
  airline_name: string;
  aircraft_type: string;
  start_airport: string;
  end_airport: string;
  standby_airport?: string;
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

interface PassengerDetails {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  passportNumber: string;
}

import type { PageType } from '../App';
interface FlightDetailsPageProps {
  onNavigate: (page: PageType, data?: any) => void;
  flightData: FlightData | null;
  passengerCount?: number;
}

export function FlightDetailsPage({ onNavigate, flightData, passengerCount = 1 }: FlightDetailsPageProps) {
  const [currentPassenger, setCurrentPassenger] = useState(1);
  const [passengers, setPassengers] = useState<PassengerDetails[]>(
    Array.from({ length: passengerCount }, (_, i) => ({
      id: i + 1,
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      passportNumber: '',
    }))
  );

  const currentPassengerData = passengers[currentPassenger - 1];

  const updatePassenger = (field: keyof PassengerDetails, value: string) => {
    setPassengers(prev => prev.map((p, i) => 
      i === currentPassenger - 1 ? { ...p, [field]: value } : p
    ));
  };

  const isCurrentPassengerValid = () => {
    const p = currentPassengerData;
    return p.firstName && p.lastName && p.email && p.phone;
  };


  const handleNext = () => {
    if (currentPassenger < passengerCount) {
      setCurrentPassenger(prev => prev + 1);
    } else {
      onNavigate('seat-selection', { passengers: passengers.map(p => ({
        id: p.id,
        firstName: p.firstName,
        lastName: p.lastName,
        email: p.email,
        phone: p.phone,
      })) });
    }
  };

  const handlePrev = () => {
    if (currentPassenger > 1) {
      setCurrentPassenger(prev => prev - 1);
    }
  };

  // Format time from HH:MM:SS to HH:MM AM/PM
  const formatTime = (time: string) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Format date to readable format
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  // Calculate flight duration
  const calculateDuration = () => {
    if (!flightData) return '';
    const depTime = flightData.departure_time.split(':');
    const arrTime = flightData.arrival_time.split(':');
    const depDate = new Date(flightData.departure_date);
    const arrDate = new Date(flightData.arrival_date);
    
    depDate.setHours(parseInt(depTime[0]), parseInt(depTime[1]));
    arrDate.setHours(parseInt(arrTime[0]), parseInt(arrTime[1]));
    
    const diffMs = arrDate.getTime() - depDate.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${diffHrs} hours ${diffMins} minutes`;
  };

  if (!flightData) {
    return (
      <div className="min-h-screen bg-soft-grey flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4" style={{ color: '#0B3D91' }}>No flight selected</h2>
          <button
            onClick={() => onNavigate('flight-results')}
            className="px-6 py-3 rounded-xl font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
          >
            Back to Flights
          </button>
        </div>
      </div>
    );
  }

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
                {flightData.airline_name}
              </span>
            </div>
            <button
              onClick={() => onNavigate('flight-results')}
              className="flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Results</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Flight Information Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-lg mb-8"
        >
          <h1 className="text-3xl font-bold mb-6" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
            Flight Details - {flightData.flight_number}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Departure */}
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#00C2FF20' }}>
                  <MapPin className="w-6 h-6" style={{ color: '#00C2FF' }} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg" style={{ fontFamily: 'Montserrat' }}>Departure Airport</h3>
                  <p className="text-gray-600">{flightData.start_airport}</p>
                  <p className="text-sm text-gray-500">Aircraft: {flightData.aircraft_type}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#0B3D9120' }}>
                  <Clock className="w-6 h-6" style={{ color: '#0B3D91' }} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg" style={{ fontFamily: 'Montserrat' }}>Boarding Time</h3>
                  <p className="text-gray-600">{formatTime(flightData.departure_time)}</p>
                  <p className="text-sm text-gray-500">{formatDate(flightData.departure_date)}</p>
                </div>
              </div>
            </div>

            {/* Arrival */}
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#00C2FF20' }}>
                  <MapPin className="w-6 h-6" style={{ color: '#00C2FF' }} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg" style={{ fontFamily: 'Montserrat' }}>Arrival Airport</h3>
                  <p className="text-gray-600">{flightData.end_airport}</p>
                  <p className="text-sm text-gray-500">Arrival: {formatTime(flightData.arrival_time)}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#FFB70320' }}>
                  <Briefcase className="w-6 h-6" style={{ color: '#FFB703' }} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg" style={{ fontFamily: 'Montserrat' }}>Available Seats & Prices</h3>
                  <p className="text-gray-600">Economy: {flightData.economy_seats} seats - ${flightData.economy_price}</p>
                  <p className="text-gray-600">Business: {flightData.business_seats} seats - ${flightData.business_price}</p>
                  <p className="text-gray-600">First Class: {flightData.first_class_seats} seats - ${flightData.first_class_price}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Flight Duration */}
          <div className="mt-8 p-6 rounded-2xl" style={{ backgroundColor: '#0B3D9105' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Plane className="w-6 h-6" style={{ color: '#0B3D91' }} />
                <span className="font-semibold">Flight Duration:</span>
              </div>
              <span className="text-xl font-bold" style={{ color: '#0B3D91' }}>{calculateDuration()}</span>
            </div>
          </div>

          {/* Booking Info */}
          <div className="mt-6 p-4 rounded-xl" style={{ backgroundColor: '#FFB70315' }}>
            <div className="flex items-center justify-between">
              <span className="font-semibold" style={{ color: '#0B3D91' }}>Booking for {passengerCount} passenger{passengerCount > 1 ? 's' : ''}</span>
              <span className="text-lg font-bold" style={{ color: '#FFB703' }}>
                Total from ${flightData.economy_price * passengerCount}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Flight Route Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl p-6 shadow-lg mb-8"
        >
          <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
            ✈️ Flight Route
          </h2>
          <FlightMap 
            startAirport={flightData.start_airport}
            endAirport={flightData.end_airport}
            standbyAirport={flightData.standby_airport}
          />
        </motion.div>

        {/* Flight Food & Hotel summaries intentionally hidden in user view */}

        {/* Passenger Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl p-8 shadow-lg"
        >
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                Passenger Information
              </h2>
              <span className="text-sm font-medium px-4 py-2 rounded-full" style={{ backgroundColor: '#00C2FF20', color: '#0B3D91' }}>
                Passenger {currentPassenger} of {passengerCount}
              </span>
            </div>
            
            {/* Progress Steps */}
            {passengerCount > 1 && (
              <div className="flex items-center justify-center space-x-2 mb-6">
                {Array.from({ length: passengerCount }, (_, i) => {
                  const passengerData = passengers[i];
                  const isCompleted = passengerData.firstName && passengerData.lastName && passengerData.email && passengerData.phone;
                  const isCurrent = i === currentPassenger - 1;
                  return (
                    <div key={i} className="flex items-center">
                      <motion.div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all cursor-pointer`}
                        style={{
                          backgroundColor: isCompleted && !isCurrent ? '#00C2FF' : isCurrent ? '#0B3D91' : '#E5E7EB',
                          color: isCompleted || isCurrent ? '#ffffff' : '#9CA3AF',
                        }}
                        onClick={() => setCurrentPassenger(i + 1)}
                        whileHover={{ scale: 1.1 }}
                      >
                        {isCompleted && !isCurrent ? <Check className="w-5 h-5" /> : i + 1}
                      </motion.div>
                      {i < passengerCount - 1 && (
                        <div 
                          className="w-8 h-1 mx-1 rounded-full transition-all"
                          style={{ backgroundColor: passengers[i].firstName && passengers[i].lastName ? '#00C2FF' : '#E5E7EB' }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentPassenger}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Passenger Name Badge */}
              <div className="mb-6 p-4 rounded-xl flex items-center space-x-3" style={{ backgroundColor: '#0B3D9108' }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0B3D91' }}>
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                    {currentPassengerData.firstName || currentPassengerData.lastName 
                      ? `${currentPassengerData.firstName} ${currentPassengerData.lastName}`.trim()
                      : `Passenger ${currentPassenger}`}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {currentPassenger === 1 ? 'Primary Contact' : `Additional Passenger`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="John"
                      value={currentPassengerData.firstName}
                      onChange={(e) => updatePassenger('firstName', e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Doe"
                      value={currentPassengerData.lastName}
                      onChange={(e) => updatePassenger('lastName', e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      placeholder="john.doe@example.com"
                      value={currentPassengerData.email}
                      onChange={(e) => updatePassenger('email', e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={currentPassengerData.phone}
                      onChange={(e) => updatePassenger('phone', e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                  <input
                    type="date"
                    value={currentPassengerData.dateOfBirth}
                    onChange={(e) => updatePassenger('dateOfBirth', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Passport Number</label>
                  <input
                    type="text"
                    placeholder="AB1234567"
                    value={currentPassengerData.passportNumber}
                    onChange={(e) => updatePassenger('passportNumber', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent"
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between">
            {currentPassenger > 1 ? (
              <motion.button
                onClick={handlePrev}
                className="px-6 py-3 rounded-xl font-semibold border-2 flex items-center space-x-2"
                style={{ borderColor: '#0B3D91', color: '#0B3D91' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Previous Passenger</span>
              </motion.button>
            ) : (
              <div />
            )}

            <motion.button
              onClick={handleNext}
              disabled={!isCurrentPassengerValid()}
              className="px-8 py-4 rounded-xl font-semibold text-white shadow-lg text-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
              whileHover={isCurrentPassengerValid() ? { scale: 1.02 } : {}}
              whileTap={isCurrentPassengerValid() ? { scale: 0.98 } : {}}
            >
              <span>
                {currentPassenger < passengerCount 
                  ? `Next: Passenger ${currentPassenger + 1}` 
                  : 'Continue to Seat Selection'}
              </span>
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Passengers Summary */}
          {passengerCount > 1 && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="font-semibold mb-4" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                Passengers Summary
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {passengers.map((p, i) => (
                  <div 
                    key={p.id}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      i === currentPassenger - 1 ? 'border-sky-blue' : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setCurrentPassenger(i + 1)}
                  >
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ 
                          backgroundColor: p.firstName && p.lastName ? '#00C2FF' : '#E5E7EB',
                          color: p.firstName && p.lastName ? '#ffffff' : '#9CA3AF'
                        }}
                      >
                        {p.firstName && p.lastName ? <Check className="w-5 h-5" /> : i + 1}
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {p.firstName || p.lastName 
                            ? `${p.firstName} ${p.lastName}`.trim() 
                            : `Passenger ${i + 1}`}
                        </p>
                        <p className="text-xs text-gray-500">
                          {p.email || 'Not filled'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
