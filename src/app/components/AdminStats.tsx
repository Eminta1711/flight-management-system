import React from 'react';
import { motion } from 'motion/react';
import { Plane, Users, Calendar, DollarSign } from 'lucide-react';

type Props = {
  flightsCount: number;
  passengersCount: number;
  bookingsCount: number;
  totalRevenue: number;
};

export default function AdminStats({ flightsCount, passengersCount, bookingsCount, totalRevenue }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 shadow-lg flex flex-col items-center justify-center min-h-[120px]">
        <div className="flex flex-col items-center w-full">
          <p className="text-sm text-gray-600 mb-1">Total Flights</p>
          <p className="text-3xl font-bold truncate w-full text-center" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
            {flightsCount}
          </p>
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center mt-2" style={{ backgroundColor: '#0B3D9120' }}>
          <Plane className="w-6 h-6" style={{ color: '#0B3D91' }} />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl p-6 shadow-lg flex flex-col items-center justify-center min-h-[120px]">
        <div className="flex flex-col items-center w-full">
          <p className="text-sm text-gray-600 mb-1">Total Passengers</p>
          <p className="text-3xl font-bold truncate w-full text-center" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
            {passengersCount}
          </p>
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center mt-2" style={{ backgroundColor: '#0B3D9120' }}>
          <Users className="w-6 h-6" style={{ color: '#0B3D91' }} />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl p-6 shadow-lg flex flex-col items-center justify-center min-h-[120px]">
        <div className="flex flex-col items-center w-full">
          <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
          <p className="text-3xl font-bold truncate w-full text-center" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
            {bookingsCount}
          </p>
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center mt-2" style={{ backgroundColor: '#0B3D9120' }}>
          <Calendar className="w-6 h-6" style={{ color: '#0B3D91' }} />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-2xl p-6 shadow-lg flex flex-col items-center justify-center min-h-[120px]">
        <div className="flex flex-col items-center w-full">
          <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
          <p className="text-3xl font-bold truncate w-full text-center" style={{ fontFamily: 'Montserrat', color: '#0B3D91', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            ${totalRevenue.toLocaleString()}
          </p>
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center mt-2" style={{ backgroundColor: '#0B3D9120' }}>
          <DollarSign className="w-6 h-6" style={{ color: '#0B3D91' }} />
        </div>
      </motion.div>
    </div>
  );
}
