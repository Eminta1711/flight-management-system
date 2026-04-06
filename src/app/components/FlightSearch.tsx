import React from 'react';
import { Plane } from 'lucide-react';
import type { Flight } from './types.ts';

type Props = {
  flightIdSearch: string;
  setFlightIdSearch: React.Dispatch<React.SetStateAction<string>>;
  handleFlightSearch: () => void;
  flightDropdown: Flight[];
  showDropdown: boolean;
  setShowDropdown: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedFlightId: React.Dispatch<React.SetStateAction<number | null>>;
  setFlightDropdown?: React.Dispatch<React.SetStateAction<Flight[]>>;
};

export default function FlightSearch({ flightIdSearch, setFlightIdSearch, handleFlightSearch, flightDropdown, showDropdown, setShowDropdown, setSelectedFlightId }: Props) {
  return (
    <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row items-center gap-4 w-full max-w-2xl relative">
      <input
        type="text"
        value={flightIdSearch}
        onChange={e => setFlightIdSearch(e.target.value)}
        placeholder="Search Flight Number or Airline"
        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
        onFocus={() => setShowDropdown(flightDropdown.length > 0)}
        autoComplete="off"
      />
      <button
        type="button"
        onClick={handleFlightSearch}
        className="px-6 py-2 rounded-lg font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 transition"
      >
        Search Flight
      </button>
      {showDropdown && (
        <ul className="absolute top-full left-0 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
          {flightDropdown.map(f => (
            <li key={f.id} className="px-0 py-0">
              <button
                type="button"
                className="w-full text-left px-4 py-2 cursor-pointer hover:bg-blue-100"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setFlightIdSearch(f.flight_number);
                  setSelectedFlightId(f.id);
                  setShowDropdown(false);
                }}
              >
                {f.flight_number} - {f.airline_name} ({f.start_airport} → {f.end_airport})
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
