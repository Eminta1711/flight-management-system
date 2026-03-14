import { Plane, CheckCircle, Mail, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { BookingData, PassengerInfo } from '../App';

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
interface PaymentSuccessPageProps {
  onNavigate: (page: PageType, data?: any) => void;
  flightData: FlightData | null;
  seatData?: SeatData | null;
  bookingData?: BookingData;
}

export function PaymentSuccessPage({ onNavigate, flightData, seatData, bookingData }: PaymentSuccessPageProps) {
  const bookingId = 'SKL' + Math.random().toString(36).substr(2, 9).toUpperCase();
  
  // Get passengers from booking data
  const passengers: PassengerInfo[] = bookingData?.passengers?.length ? bookingData.passengers : [];

  // Format time from HH:MM:SS to HH:MM AM/PM
  const formatTime = (time: string) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Format date
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Calculate total from bookingData
  const calculateTotal = () => {
    if (bookingData) {
      // Sum from booking data
      const seatTotal = passengers.reduce((sum, p) => sum + (p.seatPrice || 0), 0);
      const foodTotal = bookingData.foodSelections?.reduce((sum, fs) => sum + fs.total, 0) || 0;
      const hotelTotal = bookingData.hotelSelection?.totalPrice || 0;
      const hotelFoodTotal = bookingData.hotelFoodSelections?.reduce((sum, hfs) => sum + hfs.total, 0) || 0;
      const subtotal = seatTotal + foodTotal + hotelTotal + hotelFoodTotal;
      return subtotal + Math.round(subtotal * 0.112);
    }
    // Fallback calculation
    const flightPrice = seatData?.price || flightData?.economy_price || 1250;
    return flightPrice + 25 + 55 + 180 + Math.round(flightPrice * 0.112);
  };

  const totalAmount = calculateTotal();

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
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-3xl p-12 shadow-lg text-center"
        >
          {/* Animated Checkmark */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="mb-8"
          >
            <div className="w-32 h-32 mx-auto rounded-full flex items-center justify-center" style={{ backgroundColor: '#10B98120' }}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
              >
                <CheckCircle className="w-20 h-20" style={{ color: '#10B981' }} strokeWidth={2} />
              </motion.div>
            </div>
          </motion.div>

          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
              Payment Successful!
            </h1>
            <p className="text-gray-600 text-lg mb-8">
              Your booking has been confirmed
            </p>

            {/* Booking ID */}
            <div className="mb-8 p-6 rounded-2xl" style={{ backgroundColor: '#0B3D9108' }}>
              <p className="text-sm text-gray-600 mb-2">Booking Reference</p>
              <p className="text-3xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                {bookingId}
              </p>
            </div>

            {/* Booking Details */}
            <div className="space-y-3 mb-8 text-left">
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-600">Route</span>
                <span className="font-semibold">{flightData ? `${flightData.start_airport} → ${flightData.end_airport}` : 'JFK → LHR'}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-600">Departure</span>
                <span className="font-semibold">{flightData ? `${formatDate(flightData.departure_date)} • ${formatTime(flightData.departure_time)}` : 'Mar 5, 2026 • 08:00 AM'}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-600">Flight</span>
                <span className="font-semibold">{flightData?.flight_number || 'SL 1847'}</span>
              </div>
              
              {/* Show Passengers */}
              {passengers.length > 0 && (
                <div className="py-3 border-b border-gray-200">
                  <div className="flex items-center space-x-2 mb-2">
                    <Users className="w-4 h-4" style={{ color: '#0B3D91' }} />
                    <span className="text-gray-600">Passengers ({passengers.length})</span>
                  </div>
                  <div className="space-y-2 ml-6">
                    {passengers.map((p, idx) => (
                      <div key={p.id} className="flex justify-between items-center text-sm">
                        <span className="font-medium">{p.firstName} {p.lastName}</span>
                        <span className="px-2 py-0.5 rounded-full text-xs" style={{ backgroundColor: '#FFB70320', color: '#FFB703' }}>
                          Seat {p.seat || 'N/A'} • {p.seatClass || 'Economy'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {passengers.length === 0 && (
                <>
                  <div className="flex justify-between items-center py-3 border-b border-gray-200">
                    <span className="text-gray-600">Class</span>
                    <span className="font-semibold">{seatData?.seatClass || 'Economy Class'}</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-gray-200">
                    <span className="text-gray-600">Seat</span>
                    <span className="font-bold text-xl" style={{ color: '#FFB703' }}>{seatData?.seat || '12A'}</span>
                  </div>
                </>
              )}
              
              <div className="flex justify-between items-center py-3">
                <span className="text-gray-600">Amount Paid</span>
                <span className="font-bold text-xl" style={{ color: '#FFB703' }}>${totalAmount.toLocaleString()}</span>
              </div>
            </div>

            {/* Email Confirmation */}
            <div className="flex items-center justify-center space-x-2 mb-8 p-4 rounded-xl" style={{ backgroundColor: '#00C2FF10' }}>
              <Mail className="w-5 h-5" style={{ color: '#00C2FF' }} />
              <p className="text-sm" style={{ color: '#0B3D91' }}>
                Confirmation email sent to your registered email address
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <motion.button
                onClick={() => onNavigate('ticket')}
                className="w-full py-4 rounded-xl font-semibold text-white shadow-lg text-lg"
                style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                View Boarding Pass
              </motion.button>

              <motion.button
                onClick={() => onNavigate('flight-search')}
                className="w-full py-4 rounded-xl font-semibold border-2 transition-colors"
                style={{ borderColor: '#0B3D91', color: '#0B3D91' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Book Another Flight
              </motion.button>
            </div>
          </motion.div>
        </motion.div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-8 text-center"
        >
          <p className="text-sm text-gray-600">
            Need help? Contact our 24/7 support at{' '}
            <span style={{ color: '#00C2FF' }}>support@skylux.com</span> or call{' '}
            <span style={{ color: '#00C2FF' }}>+1 (800) 123-4567</span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
