import { useState, useMemo } from 'react';
import { Plane, ArrowLeft, Check, User, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { BookingData, PassengerInfo } from '../App';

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
  // Connecting/Standby flight fields
  standby_hotels?: boolean;
  standby_airport?: string;
  standby_arrival_date?: string;
  standby_arrival_time?: string;
  standby_departure_date?: string;
  standby_departure_time?: string;
  connecting_flight_number?: string;
  connecting_airline_id?: number;
}

import type { PageType } from '../App';
interface SeatSelectionPageProps {
  onNavigate: (page: PageType, data?: any) => void;
  flightData: FlightData | null;
  bookingData: BookingData;
  updateBookingData: (data: Partial<BookingData>) => void;
  flightLeg: number;
}

type SeatStatus = 'available' | 'booked' | 'selected' | 'selected-other';
type SeatClass = 'first' | 'business' | 'economy';

interface SeatInfo {
  status: SeatStatus;
  seatClass: SeatClass;
  selectedBy?: number; // passenger id
}

export function SeatSelectionPage({ onNavigate, flightData, bookingData, updateBookingData }: SeatSelectionPageProps) {
  const passengerCount = bookingData.passengerCount || 1;
  const [currentPassengerIndex, setCurrentPassengerIndex] = useState(0);
  const [passengers, setPassengers] = useState<PassengerInfo[]>(
    bookingData.passengers.length > 0 
      ? bookingData.passengers 
      : Array.from({ length: passengerCount }, (_, i) => ({
          id: i + 1,
          firstName: `Passenger ${i + 1}`,
          lastName: '',
          email: '',
          phone: '',
        }))
  );

  // Check if flight has a connecting/standby flight
  const hasConnectingFlight = !!(flightData?.connecting_flight_number && flightData?.standby_airport);
  
  // Flight leg state: 1 = main flight, 2 = connecting flight
  const [currentFlightLeg, setCurrentFlightLeg] = useState<1 | 2>(1);
  
  // Seat layout: 3 columns - aisle - 5 columns - aisle - 3 columns = 11 seats per row
  const columns = ['A', 'B', 'C', '', 'D', 'E', 'F', 'G', 'H', '', 'I', 'J', 'K'];
  const seatsPerRow = 11; // excluding aisles

  // Calculate rows needed for each class
  const seatConfig = useMemo(() => {
    const firstClassSeats = flightData?.first_class_seats || 0;
    const businessSeats = flightData?.business_seats || 0;
    const economySeats = flightData?.economy_seats || 0;

    const firstClassRows = Math.ceil(firstClassSeats / seatsPerRow);
    const businessRows = Math.ceil(businessSeats / seatsPerRow);
    const economyRows = Math.ceil(economySeats / seatsPerRow);

    return {
      firstClassSeats,
      businessSeats,
      economySeats,
      firstClassRows,
      businessRows,
      economyRows,
      totalRows: firstClassRows + businessRows + economyRows
    };
  }, [flightData]);

  // Initialize seats based on flight data
  const [seats, setSeats] = useState<Record<string, SeatInfo>>(() => {
    const initialSeats: Record<string, SeatInfo> = {};
    let seatCount = { first: 0, business: 0, economy: 0 };
    
    for (let row = 1; row <= seatConfig.totalRows; row++) {
      columns.forEach(col => {
        if (col) {
          const seatId = `${row}${col}`;
          let seatClass: SeatClass;
          
          // Determine seat class based on row
          if (row <= seatConfig.firstClassRows) {
            seatClass = 'first';
            if (seatCount.first < seatConfig.firstClassSeats) {
              seatCount.first++;
              initialSeats[seatId] = {
                status: Math.random() > 0.8 ? 'booked' : 'available',
                seatClass
              };
            }
          } else if (row <= seatConfig.firstClassRows + seatConfig.businessRows) {
            seatClass = 'business';
            if (seatCount.business < seatConfig.businessSeats) {
              seatCount.business++;
              initialSeats[seatId] = {
                status: Math.random() > 0.8 ? 'booked' : 'available',
                seatClass
              };
            }
          } else {
            seatClass = 'economy';
            if (seatCount.economy < seatConfig.economySeats) {
              seatCount.economy++;
              initialSeats[seatId] = {
                status: Math.random() > 0.8 ? 'booked' : 'available',
                seatClass
              };
            }
          }
        }
      });
    }
    return initialSeats;
  });

  // Initialize connecting flight seats (uses same layout as main flight for simplicity)
  const [connectingSeats, setConnectingSeats] = useState<Record<string, SeatInfo>>(() => {
    if (!hasConnectingFlight) return {};
    const initialSeats: Record<string, SeatInfo> = {};
    let seatCount = { first: 0, business: 0, economy: 0 };
    
    for (let row = 1; row <= seatConfig.totalRows; row++) {
      columns.forEach(col => {
        if (col) {
          const seatId = `${row}${col}`;
          let seatClass: SeatClass;
          
          if (row <= seatConfig.firstClassRows) {
            seatClass = 'first';
            if (seatCount.first < seatConfig.firstClassSeats) {
              seatCount.first++;
              initialSeats[seatId] = {
                status: Math.random() > 0.75 ? 'booked' : 'available',
                seatClass
              };
            }
          } else if (row <= seatConfig.firstClassRows + seatConfig.businessRows) {
            seatClass = 'business';
            if (seatCount.business < seatConfig.businessSeats) {
              seatCount.business++;
              initialSeats[seatId] = {
                status: Math.random() > 0.75 ? 'booked' : 'available',
                seatClass
              };
            }
          } else {
            seatClass = 'economy';
            if (seatCount.economy < seatConfig.economySeats) {
              seatCount.economy++;
              initialSeats[seatId] = {
                status: Math.random() > 0.75 ? 'booked' : 'available',
                seatClass
              };
            }
          }
        }
      });
    }
    return initialSeats;
  });

  // Get current seats based on flight leg
  const currentSeats = currentFlightLeg === 1 ? seats : connectingSeats;
  const setCurrentSeats = currentFlightLeg === 1 ? setSeats : setConnectingSeats;

  const currentPassenger = passengers[currentPassengerIndex];

  const handleSeatClick = (seatId: string) => {
    const seat = currentSeats[seatId];
    if (!seat || seat.status === 'booked' || seat.status === 'selected-other') return;
    
    if (currentFlightLeg === 1) {
      // Main flight seat selection
      const previousSeat = currentPassenger.seat;
      if (previousSeat && seats[previousSeat]) {
        setSeats(prev => ({ 
          ...prev, 
          [previousSeat]: { ...prev[previousSeat], status: 'available', selectedBy: undefined } 
        }));
      }
      
      setSeats(prev => ({ 
        ...prev, 
        [seatId]: { ...prev[seatId], status: 'selected', selectedBy: currentPassenger.id } 
      }));
      
      const seatPrice = getSeatPriceByClass(seat.seatClass);
      setPassengers(prev => prev.map((p, i) => 
        i === currentPassengerIndex 
          ? { ...p, seat: seatId, seatClass: getClassName(seat.seatClass), seatPrice } 
          : p
      ));
    } else {
      // Connecting flight seat selection
      const previousSeat = currentPassenger.connectingSeat;
      if (previousSeat && connectingSeats[previousSeat]) {
        setConnectingSeats(prev => ({ 
          ...prev, 
          [previousSeat]: { ...prev[previousSeat], status: 'available', selectedBy: undefined } 
        }));
      }
      
      setConnectingSeats(prev => ({ 
        ...prev, 
        [seatId]: { ...prev[seatId], status: 'selected', selectedBy: currentPassenger.id } 
      }));
      
      const seatPrice = getSeatPriceByClass(seat.seatClass);
      setPassengers(prev => prev.map((p, i) => 
        i === currentPassengerIndex 
          ? { ...p, connectingSeat: seatId, connectingSeatClass: getClassName(seat.seatClass), connectingSeatPrice: seatPrice } 
          : p
      ));
    }
  };

  const getSeatPriceByClass = (seatClass: SeatClass) => {
    if (!flightData) return 0;
    switch (seatClass) {
      case 'first': return flightData.first_class_price;
      case 'business': return flightData.business_price;
      case 'economy': return flightData.economy_price;
    }
  };

  // Colors for each class
  const getClassColor = (seatClass: SeatClass) => {
    switch (seatClass) {
      case 'first': return '#FFD700'; // Gold
      case 'business': return '#0B3D91'; // Deep Blue
      case 'economy': return '#00C2FF'; // Sky Blue
    }
  };

  const getSeatColor = (seat: SeatInfo | undefined) => {
    if (!seat) return 'transparent';
    if (seat.status === 'booked') return '#9CA3AF';
    if (seat.status === 'selected') {
      if (seat.selectedBy === currentPassenger.id) return '#FFB703';
      return '#10B981'; // Different color for other passengers' selections
    }
    if (seat.status === 'selected-other') return '#10B981';
    return getClassColor(seat.seatClass);
  };

  const getClassName = (seatClass: SeatClass | null) => {
    if (!seatClass) return '';
    switch (seatClass) {
      case 'first': return 'First Class';
      case 'business': return 'Business Class';
      case 'economy': return 'Economy Class';
    }
  };

  // Get row class label
  const getRowClass = (row: number): SeatClass | null => {
    if (row <= seatConfig.firstClassRows) return 'first';
    if (row <= seatConfig.firstClassRows + seatConfig.businessRows) return 'business';
    if (row <= seatConfig.totalRows) return 'economy';
    return null;
  };

  const allPassengersHaveSeats = passengers.every(p => 
    p.seat && (!hasConnectingFlight || p.connectingSeat)
  );
  
  // Check if current passenger has completed seat selection for current flight leg
  const currentSeatSelected = currentFlightLeg === 1 
    ? !!currentPassenger.seat 
    : !!currentPassenger.connectingSeat;
  
  const handleContinue = () => {
    // If on main flight and there's a connecting flight, move to connecting flight
    if (currentFlightLeg === 1 && hasConnectingFlight) {
      setCurrentFlightLeg(2);
      return;
    }
    
    // Move to next passenger or finish
    if (currentPassengerIndex < passengerCount - 1) {
      setCurrentPassengerIndex(prev => prev + 1);
      if (hasConnectingFlight) {
        setCurrentFlightLeg(1); // Reset to main flight for next passenger
      }
    } else {
      // All passengers have selected seats, continue to food selection
      onNavigate('food-selection', { passengers });
    }
  };

  const handlePrevPassenger = () => {
    // If on connecting flight, go back to main flight
    if (currentFlightLeg === 2) {
      setCurrentFlightLeg(1);
      return;
    }
    
    if (currentPassengerIndex > 0) {
      setCurrentPassengerIndex(prev => prev - 1);
      if (hasConnectingFlight) {
        setCurrentFlightLeg(2); // Show connecting flight for previous passenger
      }
    }
  };

  const getTotalSeatPrice = () => {
    return passengers.reduce((sum, p) => {
      return sum + (p.seatPrice || 0) + (p.connectingSeatPrice || 0);
    }, 0);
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
                {flightData?.airline_name || 'SkyLux Airlines'}
              </span>
            </div>
            <button
              onClick={() => onNavigate('flight-details')}
              className="flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Details</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Flight Summary */}
        {flightData && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-4 shadow-md mb-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Plane className="w-6 h-6" style={{ color: '#0B3D91' }} />
                <div>
                  <p className="font-semibold" style={{ color: '#0B3D91' }}>{flightData.flight_number}</p>
                  <p className="text-sm text-gray-600">{flightData.start_airport} → {flightData.end_airport}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">{flightData.departure_date}</p>
                <p className="font-semibold" style={{ color: '#FFB703' }}>{flightData.aircraft_type}</p>
              </div>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
              Select Your Seat
            </h1>
            <span className="text-sm font-medium px-4 py-2 rounded-full" style={{ backgroundColor: '#00C2FF20', color: '#0B3D91' }}>
              Passenger {currentPassengerIndex + 1} of {passengerCount}
            </span>
          </div>
          
          {/* Current Passenger Indicator */}
          <div className="mb-6 p-4 rounded-xl flex items-center justify-between" style={{ backgroundColor: '#FFB70315' }}>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#FFB703' }}>
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-semibold" style={{ color: '#0B3D91' }}>
                  {currentPassenger.firstName} {currentPassenger.lastName}
                </p>
                <p className="text-sm text-gray-600">
                  {currentFlightLeg === 1 
                    ? (currentPassenger.seat 
                        ? `Flight 1 Seat: ${currentPassenger.seat} (${currentPassenger.seatClass})` 
                        : 'Select a seat for Flight 1')
                    : (currentPassenger.connectingSeat 
                        ? `Flight 2 Seat: ${currentPassenger.connectingSeat} (${currentPassenger.connectingSeatClass})` 
                        : 'Select a seat for Flight 2')}
                </p>
              </div>
            </div>
            {currentFlightLeg === 1 ? (
              currentPassenger.seatPrice && (
                <p className="text-xl font-bold" style={{ color: '#FFB703' }}>${currentPassenger.seatPrice}</p>
              )
            ) : (
              currentPassenger.connectingSeatPrice && (
                <p className="text-xl font-bold" style={{ color: '#FFB703' }}>${currentPassenger.connectingSeatPrice}</p>
              )
            )}
          </div>
          
          {/* Passenger Progress */}
          {passengerCount > 1 && (
            <div className="flex items-center justify-center space-x-2 mb-6">
              {passengers.map((p, i) => {
                const isComplete = p.seat && (!hasConnectingFlight || p.connectingSeat);
                return (
                  <div key={p.id} className="flex items-center">
                    <motion.div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold cursor-pointer transition-all`}
                      style={{
                        backgroundColor: isComplete ? '#10B981' : i === currentPassengerIndex ? '#0B3D91' : '#E5E7EB',
                        color: isComplete || i === currentPassengerIndex ? '#ffffff' : '#9CA3AF',
                      }}
                      onClick={() => setCurrentPassengerIndex(i)}
                      whileHover={{ scale: 1.1 }}
                    >
                      {isComplete ? <Check className="w-5 h-5" /> : i + 1}
                    </motion.div>
                    {i < passengerCount - 1 && (
                      <div 
                        className="w-8 h-1 mx-1 rounded-full transition-all"
                        style={{ backgroundColor: isComplete ? '#10B981' : '#E5E7EB' }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Flight Leg Toggle (only shown if connecting flight exists) */}
          {hasConnectingFlight && (
            <div className="mb-6">
              <div className="flex justify-center">
                <div className="inline-flex items-center p-1 rounded-xl" style={{ backgroundColor: '#0B3D9110' }}>
                  <motion.button
                    onClick={() => setCurrentFlightLeg(1)}
                    className="px-6 py-3 rounded-lg font-semibold text-sm transition-all flex items-center space-x-2"
                    style={{
                      backgroundColor: currentFlightLeg === 1 ? '#0B3D91' : 'transparent',
                      color: currentFlightLeg === 1 ? '#ffffff' : '#0B3D91',
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Plane className="w-4 h-4" />
                    <span>Flight 1: {flightData?.start_airport} → {flightData?.standby_airport}</span>
                    {currentPassenger.seat && <Check className="w-4 h-4 ml-1" />}
                  </motion.button>
                  <motion.button
                    onClick={() => setCurrentFlightLeg(2)}
                    className="px-6 py-3 rounded-lg font-semibold text-sm transition-all flex items-center space-x-2"
                    style={{
                      backgroundColor: currentFlightLeg === 2 ? '#0B3D91' : 'transparent',
                      color: currentFlightLeg === 2 ? '#ffffff' : '#0B3D91',
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Plane className="w-4 h-4" />
                    <span>Flight 2: {flightData?.standby_airport} → {flightData?.end_airport}</span>
                    {currentPassenger.connectingSeat && <Check className="w-4 h-4 ml-1" />}
                  </motion.button>
                </div>
              </div>
              <p className="text-center text-sm text-gray-500 mt-2">
                Connecting Flight: {flightData?.connecting_flight_number}
              </p>
            </div>
          )}

          <p className="text-gray-600 mb-8">
            {hasConnectingFlight 
              ? `Choose your preferred seat for ${currentFlightLeg === 1 ? 'the first leg' : 'the connecting flight'}`
              : 'Choose your preferred seat for the journey'}
          </p>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-8 p-4 rounded-xl" style={{ backgroundColor: '#F5F7FA' }}>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: '#FFD700' }}></div>
              <span className="text-sm font-medium">First Class</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: '#0B3D91' }}></div>
              <span className="text-sm font-medium">Business Class</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: '#00C2FF' }}></div>
              <span className="text-sm font-medium">Economy Class</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gray-400"></div>
              <span className="text-sm">Booked</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: '#FFB703' }}></div>
              <span className="text-sm">Your Selection</span>
            </div>
            {passengerCount > 1 && (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: '#10B981' }}></div>
                <span className="text-sm">Other Passengers</span>
              </div>
            )}
          </div>

          {/* Seat Availability Summary */}
          {flightData && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-3 rounded-xl text-center" style={{ backgroundColor: '#FFD70020' }}>
                <p className="text-xs text-gray-600">First Class</p>
                <p className="font-bold" style={{ color: '#FFD700' }}>{flightData.first_class_seats} seats</p>
                <p className="text-xs" style={{ color: '#FFD700' }}>${flightData.first_class_price}</p>
              </div>
              <div className="p-3 rounded-xl text-center" style={{ backgroundColor: '#0B3D9120' }}>
                <p className="text-xs text-gray-600">Business Class</p>
                <p className="font-bold" style={{ color: '#0B3D91' }}>{flightData.business_seats} seats</p>
                <p className="text-xs" style={{ color: '#0B3D91' }}>${flightData.business_price}</p>
              </div>
              <div className="p-3 rounded-xl text-center" style={{ backgroundColor: '#00C2FF20' }}>
                <p className="text-xs text-gray-600">Economy Class</p>
                <p className="font-bold" style={{ color: '#00C2FF' }}>{flightData.economy_seats} seats</p>
                <p className="text-xs" style={{ color: '#00C2FF' }}>${flightData.economy_price}</p>
              </div>
            </div>
          )}

          {/* Airplane Front */}
          <div className="flex justify-center mb-4">
            <div className="w-40 h-20 rounded-t-full border-4 border-gray-300 flex items-center justify-center" style={{ backgroundColor: '#0B3D9110' }}>
              <Plane className="w-10 h-10" style={{ color: '#0B3D91' }} />
            </div>
          </div>

          {/* Seat Map */}
          <div className="overflow-x-auto pb-4">
            <div className="inline-block min-w-full">
              {/* Column Headers */}
              <div className="flex justify-center mb-2">
                <div className="flex items-center">
                  <div className="w-8 text-center font-semibold text-gray-500 text-sm"></div>
                  {columns.map((col, index) => (
                    <div 
                      key={index} 
                      className={`text-center font-semibold text-gray-500 text-sm ${col ? 'w-9' : 'w-6'}`}
                    >
                      {col}
                    </div>
                  ))}
                </div>
              </div>

              {/* Seats by Class */}
              <div className="space-y-1">
                {Array.from({ length: seatConfig.totalRows }, (_, rowIndex) => {
                  const rowNum = rowIndex + 1;
                  const rowClass = getRowClass(rowNum);
                  const isClassStart = rowNum === 1 || 
                    rowNum === seatConfig.firstClassRows + 1 || 
                    rowNum === seatConfig.firstClassRows + seatConfig.businessRows + 1;

                  return (
                    <div key={rowNum}>
                      {/* Class Separator */}
                      {isClassStart && rowClass && (
                        <div 
                          className="flex justify-center my-3 py-2 rounded-lg mx-auto"
                          style={{ 
                            backgroundColor: `${getClassColor(rowClass)}15`,
                            maxWidth: '500px'
                          }}
                        >
                          <span 
                            className="text-sm font-semibold"
                            style={{ color: getClassColor(rowClass) }}
                          >
                            {getClassName(rowClass)}
                          </span>
                        </div>
                      )}
                      
                      <div className="flex justify-center">
                        <div className="flex items-center">
                          {/* Row Number */}
                          <div className="w-8 text-center font-semibold text-gray-500 text-sm">
                            {rowNum}
                          </div>
                          
                          {/* Seats */}
                          {columns.map((col, colIndex) => {
                            if (!col) {
                              // Aisle
                              return <div key={colIndex} className="w-6"></div>;
                            }
                            
                            const seatId = `${rowNum}${col}`;
                            const seat = currentSeats[seatId];
                            
                            // If seat doesn't exist (not part of flight capacity)
                            if (!seat) {
                              return (
                                <div 
                                  key={seatId} 
                                  className="w-9 h-9 m-0.5"
                                ></div>
                              );
                            }
                            
                            return (
                              <motion.button
                                key={seatId}
                                onClick={() => handleSeatClick(seatId)}
                                disabled={seat.status === 'booked' || (seat.status === 'selected' && seat.selectedBy !== currentPassenger.id)}
                                className="w-9 h-9 m-0.5 rounded-lg transition-all relative flex items-center justify-center text-xs font-medium text-white"
                                style={{
                                  backgroundColor: getSeatColor(seat),
                                  cursor: seat.status === 'booked' || (seat.status === 'selected' && seat.selectedBy !== currentPassenger.id) ? 'not-allowed' : 'pointer',
                                  opacity: seat.status === 'booked' ? 0.5 : 1,
                                }}
                                whileHover={(seat.status !== 'booked' && !(seat.status === 'selected' && seat.selectedBy !== currentPassenger.id)) ? { scale: 1.1 } : {}}
                                whileTap={(seat.status !== 'booked' && !(seat.status === 'selected' && seat.selectedBy !== currentPassenger.id)) ? { scale: 0.95 } : {}}
                                title={`${seatId} - ${getClassName(seat.seatClass)}${seat.selectedBy ? ` (Passenger ${seat.selectedBy})` : ''}`}
                              >
                                {seat.status === 'selected' ? (
                                  seat.selectedBy === currentPassenger.id ? (
                                    <Check className="w-5 h-5 text-white" />
                                  ) : (
                                    <span className="text-white font-bold">{seat.selectedBy}</span>
                                  )
                                ) : (
                                  <span className="text-white text-opacity-80">{col}</span>
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* All Passengers Seats Summary */}
          {passengerCount > 1 && (
            <div className="mt-8 p-6 rounded-2xl" style={{ backgroundColor: '#0B3D9108' }}>
              <h3 className="font-semibold text-lg mb-4" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                All Passengers' Seats
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {passengers.map((p, i) => (
                  <div 
                    key={p.id}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      i === currentPassengerIndex ? 'border-sky-blue' : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setCurrentPassengerIndex(i)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center"
                          style={{ 
                            backgroundColor: (p.seat && (!hasConnectingFlight || p.connectingSeat)) ? '#10B981' : '#E5E7EB',
                            color: (p.seat && (!hasConnectingFlight || p.connectingSeat)) ? '#ffffff' : '#9CA3AF'
                          }}
                        >
                          {(p.seat && (!hasConnectingFlight || p.connectingSeat)) ? <Check className="w-5 h-5" /> : i + 1}
                        </div>
                        <div>
                          <p className="font-medium text-sm">
                            {p.firstName} {p.lastName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {p.seat ? `Flight 1: ${p.seat}` : 'No seat selected'}
                            {hasConnectingFlight && (
                              <span className="ml-2">
                                {p.connectingSeat ? `| Flight 2: ${p.connectingSeat}` : '| Flight 2: -'}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        {(p.seatPrice || p.connectingSeatPrice) && (
                          <p className="font-bold" style={{ color: '#FFB703' }}>
                            ${(p.seatPrice || 0) + (p.connectingSeatPrice || 0)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Total Price */}
              <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                <span className="font-semibold">Total Seat Price</span>
                <span className="text-2xl font-bold" style={{ color: '#FFB703' }}>${getTotalSeatPrice()}</span>
              </div>
            </div>
          )}

          {/* Single Passenger Seat Info */}
          {passengerCount === 1 && (
            <div className="mt-8 p-6 rounded-2xl" style={{ backgroundColor: '#0B3D9108' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg mb-1" style={{ fontFamily: 'Montserrat' }}>Selected Seats</h3>
                  <div className="space-y-1">
                    <p className="text-gray-600">
                      <span className="text-sm font-medium">Flight 1:</span>{' '}
                      {currentPassenger.seat ? (
                        <>
                          Seat <span className="font-bold">{currentPassenger.seat}</span>
                          {currentPassenger.seatClass && (
                            <span 
                              className="ml-2 px-2 py-1 rounded-full text-xs font-medium text-white"
                              style={{ backgroundColor: '#00C2FF' }}
                            >
                              {currentPassenger.seatClass}
                            </span>
                          )}
                        </>
                      ) : 'No seat selected'}
                    </p>
                    {hasConnectingFlight && (
                      <p className="text-gray-600">
                        <span className="text-sm font-medium">Flight 2:</span>{' '}
                        {currentPassenger.connectingSeat ? (
                          <>
                            Seat <span className="font-bold">{currentPassenger.connectingSeat}</span>
                            {currentPassenger.connectingSeatClass && (
                              <span 
                                className="ml-2 px-2 py-1 rounded-full text-xs font-medium text-white"
                                style={{ backgroundColor: '#10B981' }}
                              >
                                {currentPassenger.connectingSeatClass}
                              </span>
                            )}
                          </>
                        ) : 'No seat selected'}
                      </p>
                    )}
                  </div>
                </div>
                {(currentPassenger.seatPrice || currentPassenger.connectingSeatPrice) && (
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total Seat Price</p>
                    <p className="text-2xl font-bold" style={{ color: '#FFB703' }}>
                      ${(currentPassenger.seatPrice || 0) + (currentPassenger.connectingSeatPrice || 0)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between">
            {(currentPassengerIndex > 0 || currentFlightLeg === 2) ? (
              <motion.button
                onClick={handlePrevPassenger}
                className="px-6 py-3 rounded-xl font-semibold border-2 flex items-center space-x-2"
                style={{ borderColor: '#0B3D91', color: '#0B3D91' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <ChevronLeft className="w-5 h-5" />
                <span>
                  {currentFlightLeg === 2 
                    ? 'Back to Flight 1' 
                    : 'Previous Passenger'}
                </span>
              </motion.button>
            ) : (
              <div />
            )}

            <motion.button
              onClick={handleContinue}
              disabled={!currentSeatSelected}
              className="px-8 py-4 rounded-xl font-semibold text-white shadow-lg text-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
              whileHover={currentSeatSelected ? { scale: 1.02 } : {}}
              whileTap={currentSeatSelected ? { scale: 0.98 } : {}}
            >
              <span>
                {currentFlightLeg === 1 && hasConnectingFlight
                  ? 'Continue to Flight 2'
                  : currentPassengerIndex < passengerCount - 1 
                    ? `Next: ${passengers[currentPassengerIndex + 1].firstName}'s Seat` 
                    : 'Continue to Food Selection'}
              </span>
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
