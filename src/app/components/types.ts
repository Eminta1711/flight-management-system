export interface Flight {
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

export interface FoodOrder {
  id: number;
  food_id: number;
  food_name: string;
  category: string;
  quantity: number;
  unit_price?: number;
  total_price?: number;
}

export interface HotelBooking {
  id: number;
  hotel_id: number;
  hotel_name: string;
  rating: number;
  room_type: string;
  nights: number;
  price_per_night: number;
  total_price: number;
  food_orders: FoodOrder[];
}

export interface Passenger {
  id: number;
  booking_id: number;
  flight_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  seat_class: string;
  seat_number: string;
  seat_price: number;
  connecting_seat_number: string | null;
  connecting_seat_class: string | null;
  connecting_seat_price: number | null;
  standby_airport: string | null;
  connecting_flight_number: string | null;
  created_at: string;
  booking_reference: string;
  booking_status: string;
  flight_number: string;
  start_airport: string;
  end_airport: string;
  departure_date: string;
  food_total: number;
  hotel_total: number;
  hotel_food_total: number;
  total_amount: number;
  payment_status: string;
  food_orders: FoodOrder[];
  hotels: HotelBooking[];
}

export interface Booking {
  id: number;
  booking_reference: string;
  flight_id: number;
  user_email: string;
  passenger_count: number;
  status: string;
  created_at: string;
  flight_number: string;
  start_airport: string;
  end_airport: string;
  departure_date: string;
  departure_time: string;
  total_seats_price: number;
  total_food_price: number;
  total_hotel_price: number;
  total_hotel_food_price: number;
  subtotal: number;
  tax_amount: number;
  grand_total: number;
  payment_status: string;
  payment_method: string;
  passengers: Passenger[];
}

export interface AdminHotel {
  id: number;
  name: string;
  rating: number;
  price_per_night: number;
  image_url: string | null;
  facilities: string | null;
  airports?: { airport_id: number; airport_code: string; airport_name: string; city: string }[];
}

export interface AirportHotelMapping {
  id: number;
  airport_id: number;
  hotel_id: number;
  airport_code: string;
  airport_name: string;
  city: string;
  hotel_name: string;
  rating: number;
  price_per_night: number;
  image_url: string | null;
  facilities: string | null;
}

export interface HotelFoodItem {
  id: number;
  hotel_id: number;
  hotel_name?: string;
  name: string;
  description: string | null;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks' | 'Beverages';
  price: number;
  image_url: string | null;
  is_vegetarian: boolean;
  is_available: boolean;
}

export interface FlightFoodItem {
  id: number;
  name: string;
  description: string | null;
  category: string;
  price: number;
  image_url: string | null;
  is_vegetarian: boolean;
  is_available: boolean;
}

export interface Airport {
  id: number;
  code: string;
  name: string;
  city: string;
  country: string;
}

export type FoodSummaryItem = { food_name: string; total_ordered: number };
