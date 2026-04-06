import React from 'react';
import type { Passenger, AdminHotel, FoodOrder, FoodSummaryItem } from './types.ts';

type Props = {
  filteredPassengers: Passenger[];
  filteredHotels: AdminHotel[];
  filteredFoodOrders: FoodOrder[];
  foodSummary: FoodSummaryItem[];
};

export default function FlightDetailsPanels({ filteredPassengers, filteredHotels, filteredFoodOrders, foodSummary }: Props) {
  return (
    <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 overflow-x-auto dashboard-info-scroll" style={{ minHeight: '350px' }}>
      <div>
        <h3 className="text-md font-semibold mb-2">Passengers</h3>
        <ul className="bg-white rounded shadow p-2">
          {filteredPassengers.length > 0 ? filteredPassengers.map(p => (
            <li key={p.id} className="flex justify-between items-center py-1 border-b last:border-b-0">
              <span>{p.first_name} {p.last_name}</span>
              <span className="text-xs text-gray-500">{p.seat_number} ({p.seat_class})</span>
            </li>
          )) : <li>No passengers found</li>}
        </ul>
      </div>

      <div>
        <h3 className="text-md font-semibold mb-2">Hotels</h3>
        <ul className="bg-white rounded shadow p-2">
          {filteredHotels.length > 0 ? filteredHotels.map(h => (
            <li key={h.id} className="flex justify-between items-center py-1 border-b last:border-b-0">
              <span>{h.name}</span>
              <span className="text-xs text-gray-500">{h.rating}⭐</span>
            </li>
          )) : <li>No hotels found</li>}
        </ul>

        <h4 className="font-bold mt-4 mb-2">Hotel Food Orders</h4>
        <ul className="bg-white rounded shadow p-2">
          {filteredFoodOrders.length > 0 ? (
            filteredFoodOrders
              .filter(f => f.category && f.category.toLowerCase().includes('hotel'))
              .map(f => (
                <li key={f.id}>{f.food_name} x{f.quantity}</li>
              ))
          ) : <li>No hotel food orders found</li>}
        </ul>
      </div>

      <div>
        <h3 className="text-md font-semibold mb-2">Flight Food Panel</h3>
        <ul className="bg-white rounded shadow p-2">
          {foodSummary.length > 0 ? foodSummary.map(f => (
            <li key={f.food_name} className="flex justify-between items-center py-1 border-b last:border-b-0">
              <span>{f.food_name}</span>
              <span className="font-bold text-blue-700">{f.total_ordered}</span>
            </li>
          )) : <li>No flight food orders found</li>}
        </ul>
      </div>
    </div>
  );
}
