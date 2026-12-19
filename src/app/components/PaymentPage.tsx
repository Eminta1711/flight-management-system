import { useState } from 'react';
import { Plane, ArrowLeft, CreditCard, User, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BookingData, PassengerInfo } from '../App';
import axios from 'axios';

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
}

interface SeatData {
  seat: string;
  seatClass: string;
  price: number;
}

import type { PageType } from '../App';
interface PaymentPageProps {
  onNavigate: (page: PageType, data?: any) => void;
  flightData: FlightData | null;
  seatData: SeatData | null;
  bookingData?: BookingData;
  updateBookingData?: (data: Partial<BookingData>) => void;
}

export function PaymentPage({ onNavigate, flightData, seatData, bookingData, updateBookingData }: PaymentPageProps) {
  const [pin, setPin] = useState('');
  const [expandedPassenger, setExpandedPassenger] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Get passengers from booking data
  const passengers: PassengerInfo[] = bookingData?.passengers?.length ? bookingData.passengers : [];
  const passengerCount = bookingData?.passengerCount || passengers.length || 1;
  
  // Calculate seat totals
  const calculateSeatTotal = () => {
    return passengers.reduce((total, p) => total + (p.seatPrice || 0), 0);
  };
  
  // Calculate flight food totals
  const calculateFoodTotal = () => {
    if (bookingData?.foodSelections) {
      return bookingData.foodSelections.reduce((total, fs) => total + fs.total, 0);
    }
    return passengers.reduce((total, p) => {
      const foodTotal = p.flightFood?.reduce((ft, f) => ft + f.price * (f.quantity || 1), 0) || 0;
      return total + foodTotal;
    }, 0);
  };
  
  // Calculate hotel total
  const calculateHotelTotal = () => {
    return bookingData?.hotelSelection?.totalPrice || 0;
  };
  
  // Calculate hotel food total
  const calculateHotelFoodTotal = () => {
    if (bookingData?.hotelFoodSelections) {
      return bookingData.hotelFoodSelections.reduce((total, hfs) => total + hfs.total, 0);
    }
    return 0;
  };
  
  const seatTotal = calculateSeatTotal();
  const foodTotal = calculateFoodTotal();
  const hotelTotal = calculateHotelTotal();
  const hotelFoodTotal = calculateHotelFoodTotal();
  const taxesFee = Math.round((seatTotal + foodTotal + hotelTotal + hotelFoodTotal) * 0.112);
  const totalAmount = seatTotal + foodTotal + hotelTotal + hotelFoodTotal + taxesFee;

  const handleNumberClick = (num: string) => {
    if (pin.length < 4) {
      setPin(pin + num);
    }
  };

  const handleClear = () => {
    setPin('');
  };

  // Helper to convert seat class to DB format
  const convertSeatClass = (seatClass: string | undefined): string => {
    if (!seatClass) return 'Economy';
    if (seatClass.includes('First')) return 'First';
    if (seatClass.includes('Business')) return 'Business';
    return 'Economy';
  };

  const handlePay = async () => {
    if (pin.length !== 4) return;
    
    setIsProcessing(true);
    setError(null);

    try {
      // Prepare passenger data with all selections
      const passengersData = passengers.map(p => {
        // Get food selections for this passenger
        const foodSelection = bookingData?.foodSelections?.find(fs => fs.passengerId === p.id);
        const foodOrders = foodSelection?.items.map(item => ({
          food_id: item.mealId,
          quantity: item.quantity,
          price: item.price
        })) || [];

        // Get hotel food selections for this passenger
        const hotelFoodSelection = bookingData?.hotelFoodSelections?.find(hfs => hfs.passengerId === p.id);
        const hotelFoodOrders = hotelFoodSelection?.items.map(item => ({
          hotel_food_id: item.foodId,
          quantity: 1,
          price: item.price
        })) || [];

        // Get hotel selection (shared for all passengers)
        const hotel = bookingData?.hotelSelection ? {
          hotel_id: bookingData.hotelSelection.hotelId,
          price: bookingData.hotelSelection.pricePerNight,
          nights: 1
        } : null;

        return {
          firstName: p.firstName,
          lastName: p.lastName,
          email: p.email,
          phone: p.phone,
          seatClass: convertSeatClass(p.seatClass),
          seatNumber: p.seat,
          seatPrice: p.seatPrice || 0,
          foodOrders,
          hotel,
          hotelFoodOrders
        };
      });

      // Call the API to save the complete booking
      const response = await axios.post('${import.meta.env.VITE_API_URL}/api/bookings/complete', {
        flight_id: flightData?.id,
        user_email: passengers[0]?.email || '',
        passengers: passengersData,
        payment_method: 'Card'
      });

      if (response.data.success) {
        // Update booking data with booking reference
        if (updateBookingData) {
          updateBookingData({
            bookingReference: response.data.booking_reference,
            totalAmount: response.data.billing.grand_total
          });
        }
        onNavigate('payment-success');
      } else {
        setError('Payment failed. Please try again.');
      }
    } catch (err: any) {
      console.error('Payment error:', err);
      setError(err.response?.data?.error || 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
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
              onClick={() => onNavigate('layover-hotel')}
              className="flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-lg"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4" style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}>
              <CreditCard className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
              Complete Payment
            </h1>
            <p className="text-gray-600">Enter your secure PIN to confirm</p>
          </div>

          {/* Total Amount */}
          <div className="mb-8 p-6 rounded-2xl text-center" style={{ backgroundColor: '#0B3D9108' }}>
            <p className="text-sm text-gray-600 mb-2">Total Amount</p>
            <p className="text-5xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
              ${totalAmount.toLocaleString()}
            </p>
          </div>

          {/* Booking Summary */}
          <div className="mb-8 space-y-3">
            <h3 className="font-semibold mb-3" style={{ fontFamily: 'Montserrat' }}>Booking Summary</h3>
            {flightData && (
              <div className="flex justify-between text-gray-700 pb-2 border-b border-gray-100">
                <span className="font-medium">{flightData.flight_number}: {flightData.start_airport} → {flightData.end_airport}</span>
              </div>
            )}
            
            {/* Passengers Summary */}
            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">{passengerCount} Passenger(s)</div>
              {passengers.map((passenger, index) => (
                <div key={passenger.id} className="mb-2">
                  <motion.button
                    onClick={() => setExpandedPassenger(expandedPassenger === index ? null : index)}
                    className="w-full flex justify-between items-center p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4" style={{ color: '#0B3D91' }} />
                      <span className="font-medium">{passenger.firstName || `Passenger ${index + 1}`} {passenger.lastName || ''}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold" style={{ color: '#FFB703' }}>
                        ${(passenger.seatPrice || 0) + 
                          (bookingData?.foodSelections?.find(fs => fs.passengerId === passenger.id)?.total || 0) +
                          (bookingData?.hotelFoodSelections?.find(hfs => hfs.passengerId === passenger.id)?.total || 0)}
                      </span>
                      {expandedPassenger === index ? (
                        <ChevronUp className="w-4 h-4 text-gray-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                      )}
                    </div>
                  </motion.button>
                  
                  <AnimatePresence>
                    {expandedPassenger === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-3 space-y-2 text-sm border-l-2 ml-4 mt-2" style={{ borderColor: '#00C2FF' }}>
                          {passenger.seat && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Seat {passenger.seat} ({passenger.seatClass})</span>
                              <span className="font-medium">${passenger.seatPrice || 0}</span>
                            </div>
                          )}
                          {bookingData?.foodSelections?.find(fs => fs.passengerId === passenger.id)?.items.map((item, i) => (
                            <div key={i} className="flex justify-between">
                              <span className="text-gray-600">{item.mealName} x{item.quantity}</span>
                              <span className="font-medium">${item.price * item.quantity}</span>
                            </div>
                          ))}
                          {bookingData?.hotelFoodSelections?.find(hfs => hfs.passengerId === passenger.id)?.items.map((item, i) => (
                            <div key={i} className="flex justify-between">
                              <span className="text-gray-600">{item.foodName} (Hotel)</span>
                              <span className="font-medium">${item.price}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
            
            {/* Summary Totals */}
            <div className="space-y-2 pt-2 border-t border-gray-200">
              <div className="flex justify-between text-gray-700">
                <span>Seats Total</span>
                <span className="font-semibold">${seatTotal.toLocaleString()}</span>
              </div>
              {foodTotal > 0 && (
                <div className="flex justify-between text-gray-700">
                  <span>Flight Meals</span>
                  <span className="font-semibold">${foodTotal.toLocaleString()}</span>
                </div>
              )}
              {hotelTotal > 0 && (
                <div className="flex justify-between text-gray-700">
                  <span>Hotel ({bookingData?.hotelSelection?.hotelName})</span>
                  <span className="font-semibold">${hotelTotal.toLocaleString()}</span>
                </div>
              )}
              {hotelFoodTotal > 0 && (
                <div className="flex justify-between text-gray-700">
                  <span>Hotel Food</span>
                  <span className="font-semibold">${hotelFoodTotal.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-700">
                <span>Taxes & Fees (11.2%)</span>
                <span className="font-semibold">${taxesFee.toLocaleString()}</span>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-lg">Total</span>
                <span className="font-bold text-2xl" style={{ color: '#FFB703' }}>
                  ${totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* PIN Input Display */}
          <div className="mb-8">
            <p className="text-center text-sm text-gray-600 mb-3">Enter 4-digit PIN</p>
            <div className="flex justify-center space-x-4">
              {[0, 1, 2, 3].map((index) => (
                <motion.div
                  key={index}
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold"
                  style={{
                    backgroundColor: pin.length > index ? '#0B3D91' : '#F5F7FA',
                    color: pin.length > index ? '#ffffff' : '#9CA3AF',
                  }}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: pin.length === index ? 1.1 : 1 }}
                  transition={{ type: 'spring' }}
                >
                  {pin.length > index ? '•' : ''}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <motion.button
                key={num}
                onClick={() => handleNumberClick(num.toString())}
                className="h-16 rounded-xl text-2xl font-semibold"
                style={{ backgroundColor: '#F5F7FA', color: '#0B3D91' }}
                whileHover={{ scale: 1.05, backgroundColor: '#E8ECEF' }}
                whileTap={{ scale: 0.95 }}
              >
                {num}
              </motion.button>
            ))}
            <motion.button
              onClick={handleClear}
              className="h-16 rounded-xl font-semibold"
              style={{ backgroundColor: '#F5F7FA', color: '#EF4444' }}
              whileHover={{ scale: 1.05, backgroundColor: '#E8ECEF' }}
              whileTap={{ scale: 0.95 }}
            >
              Clear
            </motion.button>
            <motion.button
              onClick={() => handleNumberClick('0')}
              className="h-16 rounded-xl text-2xl font-semibold"
              style={{ backgroundColor: '#F5F7FA', color: '#0B3D91' }}
              whileHover={{ scale: 1.05, backgroundColor: '#E8ECEF' }}
              whileTap={{ scale: 0.95 }}
            >
              0
            </motion.button>
            <motion.button
              onClick={handlePay}
              disabled={pin.length !== 4 || isProcessing}
              className="h-16 rounded-xl font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
              whileHover={pin.length === 4 && !isProcessing ? { scale: 1.05 } : {}}
              whileTap={pin.length === 4 && !isProcessing ? { scale: 0.95 } : {}}
            >
              {isProcessing ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Pay'
              )}
            </motion.button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm text-center">
              {error}
            </div>
          )}

          {/* Security Notice */}
          <p className="text-center text-xs text-gray-500">
            🔒 Your payment is secured with 256-bit encryption
          </p>
        </motion.div>
      </div>
    </div>
  );
}
