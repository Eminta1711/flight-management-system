import { useState } from 'react';
import { Plane, MapPin, Calendar, Clock, User, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BookingData, PassengerInfo } from '../App';
import type { PageType } from '../App';

interface FlightData {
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
  // Layover/Connecting flight fields
  standby_airport?: string;
  standby_arrival_date?: string;
  standby_arrival_time?: string;
  standby_departure_date?: string;
  standby_departure_time?: string;
  connecting_flight_number?: string;
  connecting_airline_id?: number;
}

interface SeatData {
  seat: string;
  seatClass: string;
  price: number;
}

interface TicketPageProps {
  onNavigate: (page: PageType, data?: any) => void;
  flightData: FlightData | null;
  seatData: SeatData | null;
  bookingData?: BookingData;
}

export function TicketPage({ onNavigate, flightData, seatData, bookingData }: TicketPageProps) {
  const [currentPassengerIndex, setCurrentPassengerIndex] = useState(0);
  const bookingId = 'SKL' + Math.random().toString(36).substr(2, 9).toUpperCase();
  
  // Get passengers from booking data
  const passengers: PassengerInfo[] = bookingData?.passengers?.length ? bookingData.passengers : [
    { id: 1, firstName: 'John', lastName: 'Doe', email: '', phone: '', seat: seatData?.seat, seatClass: seatData?.seatClass }
  ];
  
  const currentPassenger = passengers[currentPassengerIndex];

  // Format time from HH:MM:SS to HH:MM
  const formatTime = (time: string) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    return `${hours}:${minutes}`;
  };

  // Format date to readable format
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Calculate flight duration
  const calculateDuration = () => {
    if (!flightData) return '7h 30m';
    const depTime = flightData.departure_time.split(':');
    const arrTime = flightData.arrival_time.split(':');
    const depDate = new Date(flightData.departure_date);
    const arrDate = new Date(flightData.arrival_date);
    
    depDate.setHours(parseInt(depTime[0]), parseInt(depTime[1]));
    arrDate.setHours(parseInt(arrTime[0]), parseInt(arrTime[1]));
    
    const diffMs = arrDate.getTime() - depDate.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${diffHrs}h ${diffMins}m`;
  };

  // Calculate boarding time (30 min before departure)
  const getBoardingTime = () => {
    if (!flightData) return '07:30';
    const [hours, minutes] = flightData.departure_time.split(':');
    let boardHour = parseInt(hours);
    let boardMin = parseInt(minutes) - 30;
    if (boardMin < 0) {
      boardMin += 60;
      boardHour -= 1;
    }
    if (boardHour < 0) boardHour = 23;
    return `${boardHour.toString().padStart(2, '0')}:${boardMin.toString().padStart(2, '0')}`;
  };

  // Calculate connecting flight boarding time
  const getConnectingBoardingTime = () => {
    if (!flightData?.standby_departure_time) return '';
    const [hours, minutes] = flightData.standby_departure_time.split(':');
    let boardHour = parseInt(hours);
    let boardMin = parseInt(minutes) - 30;
    if (boardMin < 0) {
      boardMin += 60;
      boardHour -= 1;
    }
    if (boardHour < 0) boardHour = 23;
    return `${boardHour.toString().padStart(2, '0')}:${boardMin.toString().padStart(2, '0')}`;
  };

  // Check if this is a connecting flight
  const hasConnectingFlight = !!(flightData?.connecting_flight_number && flightData?.standby_airport);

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
                {flightData?.airline_name || 'SkyLux Airlines'}
              </span>
            </div>
            <button
              onClick={() => onNavigate('flight-search')}
              className="px-6 py-2 rounded-xl font-semibold text-white shadow-lg"
              style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
            >
              Book Another Flight
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-4 text-center" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
            Your Boarding Pass{passengers.length > 1 ? 'es' : ''}
          </h1>
          
          {/* Passenger Navigation */}
          {passengers.length > 1 && (
            <div className="mb-8">
              <div className="flex items-center justify-center space-x-2 mb-4">
                {passengers.map((passenger, index) => (
                  <motion.button
                    key={passenger.id}
                    onClick={() => setCurrentPassengerIndex(index)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all ${
                      index === currentPassengerIndex
                        ? 'bg-gradient-to-r from-sky-400 to-primary text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <User className="w-4 h-4" />
                    <span className="font-medium">
                      {passenger.firstName || `Passenger ${index + 1}`}
                    </span>
                  </motion.button>
                ))}
              </div>
              <p className="text-center text-gray-600">
                Viewing boarding pass {currentPassengerIndex + 1} of {passengers.length}
              </p>
            </div>
          )}

          {/* Boarding Pass */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPassengerIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* Main Ticket Card */}
                <motion.div
                  className="bg-white rounded-3xl overflow-hidden shadow-2xl"
                  style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                  }}
                >
              {/* Header */}
              <div
                className="p-8 text-white relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #0B3D91 0%, #001a4d 100%)' }}
              >
                <div className="absolute top-0 right-0 opacity-10">
                  <Plane className="w-64 h-64 transform rotate-12" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 194, 255, 0.2)' }}>
                        <Plane className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold" style={{ fontFamily: 'Montserrat' }}>{flightData?.airline_name || 'SkyLux Airlines'}</h2>
                        <p className="text-sky-blue text-sm">{currentPassenger.seatClass || seatData?.seatClass || 'Economy Class'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sky-blue text-sm">Booking ID</p>
                      <p className="text-xl font-bold">{bookingId}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Flight Route */}
              <div className="px-8 py-6">
                <div className="flex items-center justify-between mb-8">
                  {/* Departure */}
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">From</p>
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <MapPin className="w-5 h-5" style={{ color: '#00C2FF' }} />
                      <h3 className="text-4xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                        {flightData?.start_airport || 'JFK'}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600">{flightData?.aircraft_type || 'New York'}</p>
                    <p className="text-2xl font-bold mt-2">{flightData ? formatTime(flightData.departure_time) : '08:00'}</p>
                    <p className="text-sm text-gray-500">{flightData ? formatDate(flightData.departure_date) : 'Mar 5, 2026'}</p>
                  </div>

                  {/* Flight Path */}
                  <div className="flex-1 px-8">
                    <div className="relative">
                      <div className="flex items-center justify-center">
                        <div className="flex-1 h-px bg-gray-300"></div>
                        <div className="mx-4 p-3 rounded-full" style={{ backgroundColor: '#00C2FF20' }}>
                          <Plane className="w-6 h-6" style={{ color: '#00C2FF' }} />
                        </div>
                        <div className="flex-1 h-px bg-gray-300"></div>
                      </div>
                      <div className="text-center mt-2">
                        <p className="text-sm text-gray-600">Duration</p>
                        <p className="font-semibold" style={{ color: '#0B3D91' }}>{calculateDuration()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Arrival */}
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">To</p>
                    <div className="flex items-center justify-center space-x-2 mb-2">
                      <MapPin className="w-5 h-5" style={{ color: '#FFB703' }} />
                      <h3 className="text-4xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                        {flightData?.end_airport || 'LHR'}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600">{flightData?.aircraft_type || 'London'}</p>
                    <p className="text-2xl font-bold mt-2">{flightData ? formatTime(flightData.arrival_time) : '20:30'}</p>
                    <p className="text-sm text-gray-500">{flightData ? formatDate(flightData.arrival_date) : 'Mar 5, 2026'}</p>
                  </div>
                </div>

                {/* Dashed Separator */}
                <div className="border-t-2 border-dashed border-gray-300 my-6"></div>

                {/* Passenger Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Passenger</p>
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4" style={{ color: '#00C2FF' }} />
                      <p className="font-semibold">{currentPassenger.firstName} {currentPassenger.lastName}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Seat</p>
                    <p className="font-semibold text-xl" style={{ color: '#FFB703' }}>{currentPassenger.seat || seatData?.seat || '12A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Gate</p>
                    <p className="font-semibold text-xl" style={{ color: '#0B3D91' }}>B22</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Boarding Time</p>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" style={{ color: '#00C2FF' }} />
                      <p className="font-semibold">{getBoardingTime()}</p>
                    </div>
                  </div>
                </div>

                {/* Dashed Separator */}
                <div className="border-t-2 border-dashed border-gray-300 my-6"></div>

                {/* QR Code Section */}
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2" style={{ fontFamily: 'Montserrat' }}>Flight Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-600">Flight:</span>
                        <span className="font-semibold">{flightData?.flight_number || 'SL 1847'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-600">Class:</span>
                        <span className="font-semibold">{currentPassenger.seatClass || seatData?.seatClass || 'Economy'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-600">Aircraft:</span>
                        <span className="font-semibold">{flightData?.aircraft_type || 'Boeing 777'}</span>
                      </div>
                    </div>
                  </div>

                  {/* QR Code Placeholder */}
                  <div className="w-32 h-32 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#0B3D9110' }}>
                    <svg viewBox="0 0 100 100" className="w-28 h-28">
                      <rect x="0" y="0" width="100" height="100" fill="white" />
                      <g fill="#0B3D91">
                        {/* Simplified QR code pattern */}
                        {[...Array(10)].map((_, i) =>
                          [...Array(10)].map((_, j) =>
                            Math.random() > 0.5 ? (
                              <rect
                                key={`${i}-${j}`}
                                x={i * 10}
                                y={j * 10}
                                width="9"
                                height="9"
                              />
                            ) : null
                          )
                        )}
                      </g>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-8 py-4" style={{ backgroundColor: '#F5F7FA' }}>
                <p className="text-center text-sm text-gray-600">
                  {hasConnectingFlight ? 'Flight 1 of 2 - ' : ''}Please arrive at the gate at least 30 minutes before boarding time
                </p>
              </div>
            </motion.div>

            {/* Connecting Flight Boarding Pass */}
            {hasConnectingFlight && (
              <motion.div
                className="bg-white rounded-3xl overflow-hidden shadow-2xl mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                style={{
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                }}
              >
                {/* Header */}
                <div
                  className="p-8 text-white relative overflow-hidden"
                  style={{ background: 'linear-gradient(135deg, #10B981 0%, #047857 100%)' }}
                >
                  <div className="absolute top-0 right-0 opacity-10">
                    <Plane className="w-64 h-64 transform rotate-12" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}>
                          <Plane className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold" style={{ fontFamily: 'Montserrat' }}>
                            {flightData?.connecting_flight_number} - Connecting Flight
                          </h2>
                          <p className="text-emerald-200 text-sm">
                            {currentPassenger.connectingSeatClass || 'Economy Class'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-emerald-200 text-sm">Flight 2 of 2</p>
                        <p className="text-xl font-bold">{bookingId}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connecting Flight Route */}
                <div className="px-8 py-6">
                  <div className="flex items-center justify-between mb-8">
                    {/* Departure from Standby */}
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-2">From (Layover)</p>
                      <div className="flex items-center justify-center space-x-2 mb-2">
                        <MapPin className="w-5 h-5" style={{ color: '#10B981' }} />
                        <h3 className="text-4xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                          {flightData?.standby_airport}
                        </h3>
                      </div>
                      <p className="text-2xl font-bold mt-2">
                        {flightData?.standby_departure_time ? formatTime(flightData.standby_departure_time) : '--:--'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {flightData?.standby_departure_date ? formatDate(flightData.standby_departure_date) : ''}
                      </p>
                    </div>

                    {/* Flight Path */}
                    <div className="flex-1 px-8">
                      <div className="relative">
                        <div className="flex items-center justify-center">
                          <div className="flex-1 h-px bg-gray-300"></div>
                          <div className="mx-4 p-3 rounded-full" style={{ backgroundColor: '#10B98120' }}>
                            <Plane className="w-6 h-6" style={{ color: '#10B981' }} />
                          </div>
                          <div className="flex-1 h-px bg-gray-300"></div>
                        </div>
                        <div className="text-center mt-2">
                          <p className="text-sm text-gray-600">Connecting</p>
                          <p className="font-semibold" style={{ color: '#10B981' }}>Flight</p>
                        </div>
                      </div>
                    </div>

                    {/* Final Arrival */}
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-2">To (Final)</p>
                      <div className="flex items-center justify-center space-x-2 mb-2">
                        <MapPin className="w-5 h-5" style={{ color: '#FFB703' }} />
                        <h3 className="text-4xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                          {flightData?.end_airport}
                        </h3>
                      </div>
                      <p className="text-2xl font-bold mt-2">
                        {flightData?.arrival_time ? formatTime(flightData.arrival_time) : '--:--'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {flightData?.arrival_date ? formatDate(flightData.arrival_date) : ''}
                      </p>
                    </div>
                  </div>

                  {/* Dashed Separator */}
                  <div className="border-t-2 border-dashed border-gray-300 my-6"></div>

                  {/* Passenger Details for Connecting Flight */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Passenger</p>
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4" style={{ color: '#10B981' }} />
                        <p className="font-semibold">{currentPassenger.firstName} {currentPassenger.lastName}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Seat</p>
                      <p className="font-semibold text-xl" style={{ color: '#10B981' }}>
                        {currentPassenger.connectingSeat || 'TBD'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Gate</p>
                      <p className="font-semibold text-xl" style={{ color: '#0B3D91' }}>TBA</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Boarding Time</p>
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4" style={{ color: '#10B981' }} />
                        <p className="font-semibold">{getConnectingBoardingTime() || 'TBA'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Dashed Separator */}
                  <div className="border-t-2 border-dashed border-gray-300 my-6"></div>

                  {/* QR Code Section */}
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold mb-2" style={{ fontFamily: 'Montserrat' }}>Connecting Flight Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-600">Flight:</span>
                          <span className="font-semibold">{flightData?.connecting_flight_number}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-600">Class:</span>
                          <span className="font-semibold">{currentPassenger.connectingSeatClass || 'Economy'}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-600">Layover:</span>
                          <span className="font-semibold">{flightData?.standby_airport}</span>
                        </div>
                      </div>
                    </div>

                    {/* QR Code Placeholder */}
                    <div className="w-32 h-32 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#10B98110' }}>
                      <svg viewBox="0 0 100 100" className="w-28 h-28">
                        <rect x="0" y="0" width="100" height="100" fill="white" />
                        <g fill="#10B981">
                          {[...Array(10)].map((_, i) =>
                            [...Array(10)].map((_, j) =>
                              Math.random() > 0.5 ? (
                                <rect
                                  key={`c-${i}-${j}`}
                                  x={i * 10}
                                  y={j * 10}
                                  width="9"
                                  height="9"
                                />
                              ) : null
                            )
                          )}
                        </g>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-8 py-4" style={{ backgroundColor: '#10B98110' }}>
                  <p className="text-center text-sm text-gray-600">
                    Flight 2 of 2 - This is your connecting flight from {flightData?.standby_airport}
                  </p>
                </div>
              </motion.div>
            )}
            </motion.div>
            </AnimatePresence>
            
            {/* Passenger Navigation Buttons */}
            {passengers.length > 1 && (
              <div className="flex justify-between mt-6">
                <motion.button
                  onClick={() => setCurrentPassengerIndex(prev => Math.max(0, prev - 1))}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                    currentPassengerIndex === 0
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white text-primary border-2 border-primary hover:bg-primary hover:text-white'
                  }`}
                  disabled={currentPassengerIndex === 0}
                  whileHover={currentPassengerIndex > 0 ? { scale: 1.02 } : {}}
                  whileTap={currentPassengerIndex > 0 ? { scale: 0.98 } : {}}
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span>Previous</span>
                </motion.button>
                
                <motion.button
                  onClick={() => setCurrentPassengerIndex(prev => Math.min(passengers.length - 1, prev + 1))}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                    currentPassengerIndex === passengers.length - 1
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'text-white shadow-lg'
                  }`}
                  style={currentPassengerIndex < passengers.length - 1 ? { background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' } : {}}
                  disabled={currentPassengerIndex === passengers.length - 1}
                  whileHover={currentPassengerIndex < passengers.length - 1 ? { scale: 1.02 } : {}}
                  whileTap={currentPassengerIndex < passengers.length - 1 ? { scale: 0.98 } : {}}
                >
                  <span>Next</span>
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </div>
            )}

            {/* Download/Print Buttons */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.button
                className="py-4 rounded-xl font-semibold text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Download All Boarding Passes
              </motion.button>
              <motion.button
                className="py-4 rounded-xl font-semibold border-2 transition-colors"
                style={{ borderColor: '#0B3D91', color: '#0B3D91' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Print All Boarding Passes
              </motion.button>
            </div>
          </div>

          {/* Important Notice */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-8 p-6 rounded-2xl"
            style={{ backgroundColor: '#00C2FF10' }}
          >
            <h3 className="font-semibold mb-3" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
              Important Information
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start space-x-2">
                <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#00C2FF' }} />
                <span>Check-in opens 3 hours before departure</span>
              </li>
              <li className="flex items-start space-x-2">
                <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#00C2FF' }} />
                <span>Please carry a valid photo ID and passport</span>
              </li>
              <li className="flex items-start space-x-2">
                <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#00C2FF' }} />
                <span>Baggage allowance: 2 x 23kg checked, 1 x 7kg cabin</span>
              </li>
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
