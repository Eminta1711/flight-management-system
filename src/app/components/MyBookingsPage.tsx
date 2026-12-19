import React, { useEffect, useState } from 'react';
import axios from 'axios';
import type { PageType } from '../App';

interface MyBookingsPageProps {
  onNavigate: (page: PageType, data?: any) => void;
}

interface BookingItem {
  id: number;
  booking_reference: string;
  flight_number: string;
  departure_date: string;
  start_airport: string;
  end_airport: string;
  passenger_count: number;
  grand_total?: number;
  status?: string;
}

export function MyBookingsPage({ onNavigate }: MyBookingsPageProps) {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await axios.get('${import.meta.env.VITE_API_URL}/api/bookings');
        setBookings(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to load bookings', err);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const itemsToShow = showAll ? bookings : bookings.slice(0, 7);

  return (
    <div className="min-h-screen bg-soft-grey">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <button onClick={() => onNavigate('flight-search')} className="text-gray-700 hover:text-primary">Back</button>
            </div>
            <div className="flex items-center">
              <h2 className="text-lg font-semibold">My Bookings</h2>
            </div>
            <div />
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        {loading ? (
          <div>Loading...</div>
        ) : bookings.length === 0 ? (
          <div className="text-gray-600">No bookings found.</div>
        ) : (
          <div className="space-y-4">
            {itemsToShow.map(b => (
              <div key={b.id} className="bg-white rounded-xl p-4 shadow">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-gray-500">Reference</div>
                    <div className="font-semibold text-lg">{b.booking_reference}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Total</div>
                    <div className="font-semibold">${Number(b.grand_total || 0).toFixed(2)}</div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-4 text-sm text-gray-700">
                  <div>
                    <div className="font-medium">Flight</div>
                    <div>{b.flight_number} — {b.start_airport} → {b.end_airport}</div>
                  </div>
                  <div>
                    <div className="font-medium">Departure</div>
                    <div>{b.departure_date}</div>
                  </div>
                  <div>
                    <div className="font-medium">Passengers</div>
                    <div>{b.passenger_count}</div>
                  </div>
                  <div>
                    <div className="font-medium">Status</div>
                    <div>{b.status || 'Unknown'}</div>
                  </div>
                </div>
              </div>
            ))}

            {!showAll && bookings.length > 7 && (
              <div className="text-center">
                <button onClick={() => setShowAll(true)} className="px-6 py-2 rounded-full bg-white shadow">View more</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
