import { useState, useEffect } from 'react';
import './AdminDashboard.css';
import { Plane, Users, Calendar, DollarSign, Edit, Trash2, Plus, LogOut, Eye, X, ChevronDown, ChevronUp, Utensils, Hotel, MapPin, Image } from 'lucide-react';
import AdminHotelPanel from './AdminHotelPanel';
import AdminHotelFoodPanel from './AdminHotelFoodPanel';
import AdminFlightFoodPanel from './AdminFlightFoodPanel';
import { motion, AnimatePresence } from 'motion/react';
import axios from 'axios';
import { type PageType } from '../App';

interface AdminDashboardProps {
  onNavigate: (page: PageType, data?: any) => void;
}

type AdminPanelType = 'dashboard' | 'hotels' | 'hotelFood' | 'flightFood';


// ...existing imports and types...



interface Flight {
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

interface FoodOrder {
  id: number;
  food_id: number;
  food_name: string;
  category: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface HotelBooking {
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

interface Passenger {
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
  // Connecting flight seat fields
  connecting_seat_number: string | null;
  connecting_seat_class: string | null;
  connecting_seat_price: number | null;
  // Additional flight info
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

interface Booking {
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

interface AdminHotel {
  address: any;
  city: any;
  id: number;
  name: string;
  rating: number;
  price_per_night: number;
  image_url: string | null;
  facilities: string | null;
  airports?: { airport_id: number; airport_code: string; airport_name: string; city: string }[];
  // Removed food_orders property, not present in API
}

interface AirportHotelMapping {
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

interface HotelFoodItem {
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

interface FlightFoodItem {
  id: number;
  name: string;
  description: string | null;
  category: string;
  price: number;
  image_url: string | null;
  is_vegetarian: boolean;
  is_available: boolean;
}

interface Airport {
  id: number;
  code: string;
  name: string;
  city: string;
  country: string;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  // Compacted state declarations
  const [flightIdSearch, setFlightIdSearch] = useState(''), [flightDropdown, setFlightDropdown] = useState<Flight[]>([]), [showDropdown, setShowDropdown] = useState(false), [selectedFlightId, setSelectedFlightId] = useState<number | null>(null), [filteredPassengers, setFilteredPassengers] = useState<Passenger[]>([]), [filteredFoodOrders, setFilteredFoodOrders] = useState<FoodOrder[]>([]), [filteredHotels, setFilteredHotels] = useState<AdminHotel[]>([]), [foodSummary, setFoodSummary] = useState<{ food_name: string, total_ordered: number }[]>([]), [activeTab, setActiveTab] = useState<'flights' | 'passengers' | 'bookings' | 'hotels' | 'food'>('flights'), [flights, setFlights] = useState<Flight[]>([]), [passengers, setPassengers] = useState<Passenger[]>([]), [bookings, setBookings] = useState<Booking[]>([]), [loading, setLoading] = useState(true), [editingPassenger, setEditingPassenger] = useState<Passenger | null>(null), [editingBooking, setEditingBooking] = useState<Booking | null>(null), [hotels, setHotels] = useState<AdminHotel[]>([]), [airportHotelMappings, setAirportHotelMappings] = useState<AirportHotelMapping[]>([]), [hotelFoodItems, setHotelFoodItems] = useState<HotelFoodItem[]>([]), [flightFoodItems, setFlightFoodItems] = useState<FlightFoodItem[]>([]), [allAirports, setAllAirports] = useState<Airport[]>([]), [editingHotel, setEditingHotel] = useState<AdminHotel | null>(null), [editingHotelFood, setEditingHotelFood] = useState<HotelFoodItem | null>(null), [editingFlightFood, setEditingFlightFood] = useState<FlightFoodItem | null>(null), [showAddHotelModal, setShowAddHotelModal] = useState(false), [showAddHotelFoodModal, setShowAddHotelFoodModal] = useState(false), [showAddFlightFoodModal, setShowAddFlightFoodModal] = useState(false), [showAssignHotelModal, setShowAssignHotelModal] = useState(false), [newHotel, setNewHotel] = useState({ name: '', rating: 4, price_per_night: 100, image_url: '', facilities: '', airport_id: 0 }), [newHotelFood, setNewHotelFood] = useState({ hotel_id: 0, name: '', description: '', category: 'Breakfast' as const, price: 0, image_url: '', is_vegetarian: false }), [newFlightFood, setNewFlightFood] = useState({ name: '', description: '', category: 'Main Course', price: 0, image_url: '', is_vegetarian: false }), [assignHotel, setAssignHotel] = useState({ airport_id: 0, hotel_id: 0 }), [foodTabView, setFoodTabView] = useState<'flight' | 'hotel'>('flight');

  // Compacted handlers
  const handleFlightSearch = () => {
    if (!flightIdSearch) return setSelectedFlightId(null);
    // Try to match by flight number first, then by numeric id
    const byNumber = flights.find(f => f.flight_number === flightIdSearch);
    if (byNumber) return setSelectedFlightId(byNumber.id);
    const asId = Number(flightIdSearch);
    if (!Number.isNaN(asId)) {
      const byId = flights.find(f => f.id === asId);
      if (byId) return setSelectedFlightId(byId.id);
    }
    // No exact match — clear selection
    setSelectedFlightId(null);
  };
  useEffect(() => {
    if (!selectedFlightId) return setFilteredPassengers([]), setFilteredFoodOrders([]), setFilteredHotels([]), setFoodSummary([]);
    // passengers
    axios.get(`${import.meta.env.VITE_API_URL}/api/passengers?flight_id=${selectedFlightId}`).then(res => {
      const data = res.data;
      setFilteredPassengers(Array.isArray(data) ? data : (data?.value || data?.passengers || []));
    }).catch(() => setFilteredPassengers([]));
    // food orders (compact)
    axios.get(`${import.meta.env.VITE_API_URL}/api/food-orders?flight_id=${selectedFlightId}`).then(res => {
      const data = res.data;
      setFilteredFoodOrders(Array.isArray(data) ? data : (data?.value || data?.food_orders || []));
    }).catch(() => setFilteredFoodOrders([]));

    // Fetch hotels list and hotel-summary together, then merge counts to avoid race conditions
    const hotelsReq = axios.get(`${import.meta.env.VITE_API_URL}/api/hotels?flight_id=${selectedFlightId}`);
    const hotelSummaryReq = axios.get(`${import.meta.env.VITE_API_URL}/api/flights/${selectedFlightId}/hotel-summary`);
    Promise.all([hotelsReq, hotelSummaryReq]).then(([hotelsRes, hotelSummaryRes]) => {
      const hotelsData = hotelsRes.data;
      const hotelsArr = Array.isArray(hotelsData) ? hotelsData : (hotelsData?.value || hotelsData?.hotels || []);
      const summaryData = hotelSummaryRes.data;
      const summaryArr = Array.isArray(summaryData) ? summaryData : (summaryData?.value || summaryData?.summary || []);
      const hotelCounts: { [key: number]: number } = {};
      summaryArr.forEach((h: any) => { hotelCounts[h.hotel_id] = Number(h.passenger_count || 0); });
      const merged = hotelsArr.map((h: any) => ({ ...h, passenger_count: hotelCounts[h.id] || 0 }));
      setFilteredHotels(merged);
    }).catch(() => setFilteredHotels([]));

    // Use the flights route which aggregates passenger_food_orders for admin food summary
    axios.get(`${import.meta.env.VITE_API_URL}/api/flights/${selectedFlightId}/food-summary`).then(res => {
      const data = res.data;
      const arr = Array.isArray(data) ? data : (data?.value || data?.summary || []);
      // Normalize field name to `total_ordered` expected by UI
      setFoodSummary(arr.map((it: any) => ({ food_name: it.food_name || it.name, total_ordered: Number(it.total_quantity || it.total_ordered || 0) })));
    }).catch(() => setFoodSummary([]));
  }, [selectedFlightId]);
  useEffect(() => { setLoading(true); Promise.all([
    axios.get('${import.meta.env.VITE_API_URL}/api/flights'),
    axios.get('${import.meta.env.VITE_API_URL}/api/bookings/admin/passengers'),
    axios.get('${import.meta.env.VITE_API_URL}/api/bookings/admin/bookings'),
    axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels/hotels'),
    axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels'),
    axios.get('${import.meta.env.VITE_API_URL}/api/hotel-food')
  ]).then(([f, p, b, h, ah, hf]) => {
    setFlights(Array.isArray(f.data) ? f.data : f.data.flights || []);
    setPassengers(Array.isArray(p.data) ? p.data : p.data.passengers || []);
    setBookings(Array.isArray(b.data) ? b.data : b.data.bookings || []);
    setHotels(Array.isArray(h.data) ? h.data : h.data.hotels || []);
    setAirportHotelMappings(Array.isArray(ah.data) ? ah.data : ah.data.mappings || []);
    setHotelFoodItems(Array.isArray(hf.data) ? hf.data : hf.data.food || []);
    setFlightFoodItems([]);
  }).catch(console.error).finally(() => setLoading(false)); }, []);
  useEffect(() => {
    if (!flightIdSearch) return setFlightDropdown([]), setShowDropdown(false);
    const filtered = flights.filter(f => f.flight_number.toLowerCase().includes(flightIdSearch.toLowerCase()) || f.airline_name.toLowerCase().includes(flightIdSearch.toLowerCase())).sort((a, b) => a.flight_number.localeCompare(b.flight_number));
    setFlightDropdown(filtered); setShowDropdown(filtered.length > 0);
  }, [flightIdSearch, flights]);
  useEffect(() => { axios.get('${import.meta.env.VITE_API_URL}/api/airports?query=a').then(res => setAllAirports(res.data)).catch(console.error); }, []);

  // ...existing code...
  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [
          flightsRes,
          passengersRes,
          bookingsRes,
          hotelsRes,
          airportHotelsRes,
          hotelFoodRes
        ] = await Promise.all([
          axios.get('${import.meta.env.VITE_API_URL}/api/flights'),
          axios.get('${import.meta.env.VITE_API_URL}/api/bookings/admin/passengers'),
          axios.get('${import.meta.env.VITE_API_URL}/api/bookings/admin/bookings'),
          axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels/hotels'),
          axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels'),
          axios.get('${import.meta.env.VITE_API_URL}/api/hotel-food')
        ]);
        setFlights(Array.isArray(flightsRes.data) ? flightsRes.data : flightsRes.data.flights || []);
        setPassengers(Array.isArray(passengersRes.data) ? passengersRes.data : passengersRes.data.passengers || []);
        setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : bookingsRes.data.bookings || []);
        setHotels(Array.isArray(hotelsRes.data) ? hotelsRes.data : hotelsRes.data.hotels || []);
        setAirportHotelMappings(Array.isArray(airportHotelsRes.data) ? airportHotelsRes.data : airportHotelsRes.data.mappings || []);
        setHotelFoodItems(Array.isArray(hotelFoodRes.data) ? hotelFoodRes.data : hotelFoodRes.data.food || []);
        setFlightFoodItems([]); // No flight food fetch, empty array
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Autocomplete dropdown for flight search
  useEffect(() => {
    if (!flightIdSearch) {
      setFlightDropdown([]);
      setShowDropdown(false);
      return;
    }
    // Filter and sort flights for dropdown
    const filtered = flights
      .filter(f =>
        f.flight_number.toLowerCase().includes(flightIdSearch.toLowerCase()) ||
        f.airline_name.toLowerCase().includes(flightIdSearch.toLowerCase())
      )
      .sort((a, b) => a.flight_number.localeCompare(b.flight_number));
    setFlightDropdown(filtered);
    setShowDropdown(filtered.length > 0);
  }, [flightIdSearch, flights]);

  // Fetch airports for dropdowns
  useEffect(() => {
    const fetchAirports = async () => {
      try {
        const res = await axios.get('${import.meta.env.VITE_API_URL}/api/airports?query=a');
        setAllAirports(res.data);
      } catch (err) {
        console.error('Error fetching airports:', err);
      }
    };
    fetchAirports();
  }, []);

  // Calculate stats
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.grand_total || 0), 0);

  // Derived lists: when searching, bring matching flights to top; when viewing passengers, optionally filter by searched flight
  const displayedFlights = (() => {
    if (!flightIdSearch) return flights;
    const q = flightIdSearch.toLowerCase();
    const matched = flights.filter(f => f.flight_number.toLowerCase().includes(q) || f.airline_name.toLowerCase().includes(q));
    const others = flights.filter(f => !matched.includes(f));
    return [...matched, ...others];
  })();

  const displayedPassengers = (() => {
    // If a specific flight was selected use the filteredPassengers (from API) for exact data
    if (selectedFlightId) return passengers.filter(p => p.flight_id === selectedFlightId);
    // Otherwise, if typing a search, show passengers for flights that match the query
    if (flightIdSearch) {
      const q = flightIdSearch.toLowerCase();
      const matchedIds = flights.filter(f => f.flight_number.toLowerCase().includes(q) || f.airline_name.toLowerCase().includes(q)).map(f => f.id);
      if (matchedIds.length > 0) return passengers.filter(p => matchedIds.includes(p.flight_id));
    }
    return passengers;
  })();

  // Delete flight
  const handleDeleteFlight = async (id: number) => {
    if (!confirm('Are you sure you want to delete this flight?')) return;
    try {
      const res = await axios.delete(`${import.meta.env.VITE_API_URL}/api/flights/${id}`);
      if (res.data.success) {
        setFlights(flights.filter(f => f.id !== id));
        alert('Flight deleted successfully!');
      }
    } catch (err) {
      console.error('Error deleting flight:', err);
      alert('Error deleting flight');
    }
  };

  // Delete passenger
  const handleDeletePassenger = async (id: number) => {
    if (!confirm('Are you sure you want to delete this passenger? This will also update the booking.')) return;
    try {
      const res = await axios.delete(`${import.meta.env.VITE_API_URL}/api/bookings/admin/passengers/${id}`);
      if (res.data.success) {
        setPassengers(passengers.filter(p => p.id !== id));
        // Refresh bookings to get updated data
        const bookingsRes = await axios.get('${import.meta.env.VITE_API_URL}/api/bookings/admin/bookings');
        setBookings(bookingsRes.data);
        alert('Passenger deleted successfully!');
      }
    } catch (err) {
      console.error('Error deleting passenger:', err);
      alert('Error deleting passenger');
    }
  };

  // Delete booking
  const handleDeleteBooking = async (id: number) => {
    if (!confirm('Are you sure you want to delete this booking? All associated passengers will also be deleted.')) return;
    try {
      const res = await axios.delete(`${import.meta.env.VITE_API_URL}/api/bookings/admin/bookings/${id}`);
      if (res.data.success) {
        setBookings(bookings.filter(b => b.id !== id));
        // Refresh passengers
        const passengersRes = await axios.get('${import.meta.env.VITE_API_URL}/api/bookings/admin/passengers');
        setPassengers(passengersRes.data);
        alert('Booking deleted successfully!');
      }
    } catch (err) {
      console.error('Error deleting booking:', err);
      alert('Error deleting booking');
    }
  };

  // ============================================
  // HOTEL CRUD OPERATIONS
  // ============================================
  // Upload helper for images
  const uploadImage = async (file: File) => {
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await axios.post('${import.meta.env.VITE_API_URL}/api/uploads/image', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      // Ensure returned URL is absolute so the frontend can load the image
      return res.data?.url ? `${import.meta.env.VITE_API_URL}${res.data.url}` : '';
    } catch (err) {
      console.error('Image upload failed', err);
      alert('Image upload failed');
      return '';
    }
  };

  // Convert relative upload paths to absolute backend URL so images load correctly
  const getImageSrc = (url?: string | null) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `${import.meta.env.VITE_API_URL}${url}`;
  };
  
  const handleAddHotel = async () => {
    if (!newHotel.name || !newHotel.rating || !newHotel.price_per_night) {
      alert('Please fill in all required fields');
      return;
    }
    try {
      // Normalize facilities to a JSON array (API expects JSON) — accept comma-separated input
      const payload = {
        ...newHotel,
        facilities: Array.isArray(newHotel.facilities)
          ? newHotel.facilities
          : (newHotel.facilities ? (newHotel.facilities as unknown as string).split(',').map(s => s.trim()).filter(Boolean) : null)
      };

      await axios.post('${import.meta.env.VITE_API_URL}/api/airport-hotels', payload);
      // Refresh data
      const [hotelsRes, mappingsRes] = await Promise.all([
        axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels/hotels'),
        axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels')
      ]);
      setHotels(hotelsRes.data);
      setAirportHotelMappings(mappingsRes.data);
      setShowAddHotelModal(false);
      setNewHotel({ name: '', rating: 4, price_per_night: 100, image_url: '', facilities: '', airport_id: 0 });
      alert('Hotel added successfully!');
    } catch (err) {
      console.error('Error adding hotel:', err);
      alert('Error adding hotel');
    }
  };

  const handleUpdateHotel = async () => {
    if (!editingHotel) return;
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/airport-hotels/hotel/${editingHotel.id}`, editingHotel);
      const hotelsRes = await axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels/hotels');
      setHotels(hotelsRes.data);
      setEditingHotel(null);
      alert('Hotel updated successfully!');
    } catch (err) {
      console.error('Error updating hotel:', err);
      alert('Error updating hotel');
    }
  };

  const handleDeleteHotel = async (id: number) => {
    if (!confirm('Are you sure? This will remove all airport assignments for this hotel.')) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/airport-hotels/hotel/${id}`);
      setHotels(hotels.filter(h => h.id !== id));
      const mappingsRes = await axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels');
      setAirportHotelMappings(mappingsRes.data);
      alert('Hotel deleted successfully!');
    } catch (err) {
      console.error('Error deleting hotel:', err);
      alert('Error deleting hotel');
    }
  };

  const handleAssignHotelToAirport = async () => {
    if (!assignHotel.airport_id || !assignHotel.hotel_id) {
      alert('Please select both airport and hotel');
      return;
    }
    try {
      await axios.post('${import.meta.env.VITE_API_URL}/api/airport-hotels/assign', assignHotel);
      const mappingsRes = await axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels');
      setAirportHotelMappings(mappingsRes.data);
      setShowAssignHotelModal(false);
      setAssignHotel({ airport_id: 0, hotel_id: 0 });
      alert('Hotel assigned to airport successfully!');
    } catch (err: any) {
      console.error('Error assigning hotel:', err);
      alert(err.response?.data?.error || 'Error assigning hotel');
    }
  };

  const handleUnassignHotel = async (airport_id: number, hotel_id: number) => {
    if (!confirm('Remove this hotel from airport?')) return;
    try {
      await axios.delete('${import.meta.env.VITE_API_URL}/api/airport-hotels/unassign', { 
        data: { airport_id, hotel_id } 
      });
      const mappingsRes = await axios.get('${import.meta.env.VITE_API_URL}/api/airport-hotels');
      setAirportHotelMappings(mappingsRes.data);
      alert('Hotel removed from airport!');
    } catch (err) {
      console.error('Error unassigning hotel:', err);
      alert('Error removing hotel from airport');
    }
  };

  // ============================================
  // HOTEL FOOD CRUD OPERATIONS
  // ============================================
  
  const handleAddHotelFood = async () => {
    if (!newHotelFood.hotel_id || !newHotelFood.name || !newHotelFood.price) {
      alert('Please fill in hotel, name, and price');
      return;
    }
    try {
      await axios.post('${import.meta.env.VITE_API_URL}/api/hotel-food', newHotelFood);
      const res = await axios.get('${import.meta.env.VITE_API_URL}/api/hotel-food');
      setHotelFoodItems(res.data);
      setShowAddHotelFoodModal(false);
      setNewHotelFood({ hotel_id: 0, name: '', description: '', category: 'Breakfast', price: 0, image_url: '', is_vegetarian: false });
      alert('Hotel food item added!');
    } catch (err) {
      console.error('Error adding hotel food:', err);
      alert('Error adding hotel food');
    }
  };

  const handleUpdateHotelFood = async () => {
    if (!editingHotelFood) return;
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/hotel-food/${editingHotelFood.id}`, editingHotelFood);
      const res = await axios.get('${import.meta.env.VITE_API_URL}/api/hotel-food');
      setHotelFoodItems(res.data);
      setEditingHotelFood(null);
      alert('Hotel food updated!');
    } catch (err) {
      console.error('Error updating hotel food:', err);
      alert('Error updating hotel food');
    }
  };

  const handleDeleteHotelFood = async (id: number) => {
    if (!confirm('Delete this food item?')) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/hotel-food/${id}`);
      setHotelFoodItems(hotelFoodItems.filter(f => f.id !== id));
      alert('Food item deleted!');
    } catch (err) {
      console.error('Error deleting hotel food:', err);
      alert('Error deleting hotel food');
    }
  };

  // ============================================
  // FLIGHT FOOD CRUD OPERATIONS
  // ============================================
  
  const handleAddFlightFood = async () => {
    if (!newFlightFood.name || !newFlightFood.price) {
      alert('Please fill in name and price');
      return;
    }
    try {
      await axios.post('${import.meta.env.VITE_API_URL}/api/hotel-food/flight-food', newFlightFood);
      const res = await axios.get('${import.meta.env.VITE_API_URL}/api/hotel-food/flight-food');
      setFlightFoodItems(res.data);
      setShowAddFlightFoodModal(false);
      setNewFlightFood({ name: '', description: '', category: 'Main Course', price: 0, image_url: '', is_vegetarian: false });
      alert('Flight food item added!');
    } catch (err) {
      console.error('Error adding flight food:', err);
      alert('Error adding flight food');
    }
  };

  const handleUpdateFlightFood = async () => {
    if (!editingFlightFood) return;
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/hotel-food/flight-food/${editingFlightFood.id}`, editingFlightFood);
      const res = await axios.get('${import.meta.env.VITE_API_URL}/api/hotel-food/flight-food');
      setFlightFoodItems(res.data);
      setEditingFlightFood(null);
      alert('Flight food updated!');
    } catch (err) {
      console.error('Error updating flight food:', err);
      alert('Error updating flight food');
    }
  };

  const handleDeleteFlightFood = async (id: number) => {
    if (!confirm('Delete this food item?')) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/hotel-food/flight-food/${id}`);
      setFlightFoodItems(flightFoodItems.filter(f => f.id !== id));
      alert('Food item deleted!');
    } catch (err) {
      console.error('Error deleting flight food:', err);
      alert('Error deleting flight food');
    }
  };

  // Edit flight
  const handleEditFlight = (flight: Flight) => {
    onNavigate('edit-flight', flight);
  };

  // Update passenger
  const handleUpdatePassenger = async () => {
    if (!editingPassenger) return;
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/bookings/admin/passengers/${editingPassenger.id}`, {
        first_name: editingPassenger.first_name,
        last_name: editingPassenger.last_name,
        email: editingPassenger.email,
        phone: editingPassenger.phone,
        seat_class: editingPassenger.seat_class,
        seat_number: editingPassenger.seat_number,
        seat_price: editingPassenger.seat_price,
        connecting_seat_number: editingPassenger.connecting_seat_number,
        connecting_seat_class: editingPassenger.connecting_seat_class,
        connecting_seat_price: editingPassenger.connecting_seat_price
      });
      // Refresh passengers
      const passengersRes = await axios.get('${import.meta.env.VITE_API_URL}/api/bookings/admin/passengers');
      setPassengers(passengersRes.data);
      setEditingPassenger(null);
      alert('Passenger updated successfully!');
    } catch (err) {
      console.error('Error updating passenger:', err);
      alert('Error updating passenger');
    }
  };

  // Update booking status
  const handleUpdateBooking = async () => {
    if (!editingBooking) return;
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/bookings/admin/bookings/${editingBooking.id}`, {
        status: editingBooking.status,
        user_email: editingBooking.user_email
      });
      // Refresh bookings
      const bookingsRes = await axios.get('${import.meta.env.VITE_API_URL}/api/bookings/admin/bookings');
      setBookings(bookingsRes.data);
      setEditingBooking(null);
      alert('Booking updated successfully!');
    } catch (err) {
      console.error('Error updating booking:', err);
      alert('Error updating booking');
    }
  };

  // Format time
  const formatTime = (time: string) => {
    if (!time) return '--:--';
    return time.substring(0, 5);
  };

  // Get total seats
  const getTotalSeats = (flight: Flight) => {
    return flight.economy_seats + flight.business_seats + flight.first_class_seats;
  };

  return (
    <div className="admin-dashboard-root">
      {/* Top Navigation */}
      <nav className="admin-dashboard-nav">
        <div className="admin-dashboard-nav-container">
          <div className="admin-dashboard-nav-row">
            <div className="admin-dashboard-nav-brand">
              <div className="admin-dashboard-logo">
                <Plane className="w-6 h-6 text-white" />
              </div>
              <span className="admin-dashboard-title">
                Admin Dashboard
              </span>
            </div>
            <button
              onClick={() => onNavigate('admin-login')}
              className="admin-dashboard-logout-btn"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards - only show once at top */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg flex flex-col items-center justify-center min-h-[120px]">
            <div className="flex flex-col items-center w-full">
              <p className="text-sm text-gray-600 mb-1">Total Flights</p>
              <p className="text-3xl font-bold truncate w-full text-center" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                {flights.length}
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
                {passengers.length}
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
                {bookings.length}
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
        <div className="mb-8 flex justify-center">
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
              onClick={handleFlightSearch}
              className="px-6 py-2 rounded-lg font-semibold text-white bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 transition"
            >
              Search Flight
            </button>
            {showDropdown && (
              <ul className="absolute top-full left-0 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                {flightDropdown.map(f => (
                  <li
                    key={f.id}
                    className="px-4 py-2 cursor-pointer hover:bg-blue-100"
                    onClick={() => {
                      setFlightIdSearch(f.flight_number);
                      setSelectedFlightId(f.id);
                      setShowDropdown(false);
                    }}
                  >
                    {f.flight_number} - {f.airline_name} ({f.start_airport} → {f.end_airport})
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {/* ADDED FEATURE: Flight-specific data view (styled) */}
        {selectedFlightId && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 dashboard-info-scroll" style={{ minHeight: '320px' }}>
            {/* Passengers Card */}
            <div className="bg-white rounded-2xl shadow p-4 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-blue-700">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Passengers</h4>
                    <div className="text-xs text-gray-500">Booked on this flight</div>
                  </div>
                </div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold">{filteredPassengers.length}</div>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: 220 }}>
                {filteredPassengers.length > 0 ? (
                  <ul className="space-y-2">
                    {filteredPassengers.map(p => (
                      <li key={p.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg shadow-sm">
                        <div>
                          <div className="font-medium text-gray-800">{p.first_name} {p.last_name}</div>
                          <div className="text-xs text-gray-500">{p.email}</div>
                        </div>
                        <div className="text-right">
                          <div className="inline-block text-sm px-3 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold">{p.seat_number || 'N/A'}</div>
                          <div className="text-xs text-gray-400">{p.seat_class}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-center text-gray-400 py-6">No passengers found</div>
                )}
              </div>
            </div>

            {/* Hotels Card */}
            <div className="bg-white rounded-2xl shadow p-4 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center text-amber-700">
                    <Hotel className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Hotels</h4>
                    <div className="text-xs text-gray-500">Assigned standby hotels</div>
                  </div>
                </div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold">{filteredHotels.length}</div>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: 220 }}>
                {filteredHotels.length > 0 ? (
                  <ul className="space-y-2">
                    {filteredHotels.map(h => (
                      <li key={h.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg shadow-sm">
                        <div>
                          <div className="font-medium text-gray-800">{h.name}</div>
                          <div className="text-xs text-gray-500">{h.address || h.city || ''}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-amber-700 font-semibold">{h.rating}⭐</div>
                          <div className="text-xs text-gray-500">{(h as any).passenger_count ?? 0} passengers</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-center text-gray-400 py-6">No hotels found</div>
                )}
              </div>

              {/* Hotel Food Orders (compact) */}
              <div className="mt-4">
                <h5 className="text-sm font-semibold text-gray-700 mb-2">Hotel Food Orders</h5>
                <div className="bg-gray-50 rounded-lg p-3">
                  {filteredFoodOrders.length > 0 ? (
                    <ul className="text-sm space-y-1">
                      {filteredFoodOrders.filter(f => f.category && f.category.toLowerCase().includes('hotel')).map(f => (
                        <li key={f.id} className="flex items-center justify-between">
                          <span className="text-gray-700">{f.food_name}</span>
                          <span className="text-xs text-gray-500">x{f.quantity}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-center text-gray-400">No hotel food orders</div>
                  )}
                </div>
              </div>
            </div>

            {/* Flight Food Panel Card */}
            <div className="bg-white rounded-2xl shadow p-4 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center text-green-700">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Flight Food</h4>
                    <div className="text-xs text-gray-500">Demand summary (DB-driven)</div>
                  </div>
                </div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-green-50 text-green-700 font-semibold">{foodSummary.length}</div>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: 280 }}>
                {foodSummary.length > 0 ? (
                  <ul className="space-y-2">
                    {foodSummary.map((f, i) => (
                      <li key={i} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg shadow-sm">
                        <div className="font-medium text-gray-800">{f.food_name}</div>
                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold">{f.total_ordered}</div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-center text-gray-400 py-6">No flight food orders found</div>
                )}
              </div>
            </div>
          </div>
        )}
        {/* Stats Cards - clean, non-overlapping, revenue value contained */}
        {/* Removed duplicate stats cards section */}

        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('flights')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === 'flights' ? 'admin-dashboard-gradient-btn' : ''}`}
          >
            Flights
          </button>
          <button
            onClick={() => setActiveTab('passengers')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === 'passengers' ? 'admin-dashboard-gradient-btn' : ''}`}
          >
            Passengers
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === 'bookings' ? 'admin-dashboard-gradient-btn' : ''}`}
          >
            Bookings
          </button>
          <button
            onClick={() => setActiveTab('hotels')}
            className="px-6 py-3 rounded-xl font-semibold transition-all flex items-center space-x-2"
            style={{
              background: activeTab === 'hotels' ? 'linear-gradient(135deg, #FFB703 0%, #FF8C00 100%)' : 'transparent',
              color: activeTab === 'hotels' ? '#ffffff' : '#FFB703',
              border: activeTab === 'hotels' ? 'none' : '2px solid #FFB703',
            }}
          >
            <Hotel className="w-5 h-5" />
            <span>Hotels</span>
          </button>
          <button
            onClick={() => setActiveTab('food')}
            className="px-6 py-3 rounded-xl font-semibold transition-all flex items-center space-x-2"
            style={{
              background: activeTab === 'food' ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)' : 'transparent',
              color: activeTab === 'food' ? '#ffffff' : '#10B981',
              border: activeTab === 'food' ? 'none' : '2px solid #10B981',
            }}
          >
            <Utensils className="w-5 h-5" />
            <span>Food</span>
          </button>
        </div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          {/* Add Button */}
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-2xl font-bold" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
              {activeTab === 'flights' && 'Flight Management'}
              {activeTab === 'passengers' && 'Passenger Management'}
              {activeTab === 'bookings' && 'Booking Management'}
              {activeTab === 'hotels' && 'Hotel Management'}
              {activeTab === 'food' && 'Food Management'}
            </h2>
            <div className="flex space-x-3">
            {activeTab === 'flights' && (
              <motion.button
                onClick={() => onNavigate('add-flight')}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Plus className="w-5 h-5" />
                <span>Add Flight</span>
              </motion.button>
            )}
            {activeTab === 'hotels' && (
              <>
                <motion.button
                  onClick={() => setShowAddHotelModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold text-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #FFB703 0%, #FF8C00 100%)' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Hotel</span>
                </motion.button>
                <motion.button
                  onClick={() => setShowAssignHotelModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold text-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #0B3D91 0%, #00C2FF 100%)' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <MapPin className="w-5 h-5" />
                  <span>Assign to Airport</span>
                </motion.button>
              </>
            )}
            {activeTab === 'food' && (
              <motion.button
                onClick={() => foodTabView === 'flight' ? setShowAddFlightFoodModal(true) : setShowAddHotelFoodModal(true)}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Plus className="w-5 h-5" />
                <span>Add {foodTabView === 'flight' ? 'Flight' : 'Hotel'} Food</span>
              </motion.button>
            )}
            </div>
          </div>

          {/* Food Sub-tabs */}
          {activeTab === 'food' && (
            <div className="p-4 border-b border-gray-200 flex space-x-4">
              <button
                onClick={() => setFoodTabView('flight')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  foodTabView === 'flight' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                ✈️ Flight Food ({flightFoodItems.length})
              </button>
              <button
                onClick={() => setFoodTabView('hotel')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  foodTabView === 'hotel' 
                    ? 'bg-amber-100 text-amber-700' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                🏨 Hotel Food ({hotelFoodItems.length})
              </button>
              {/* ADDED FEATURE: Food demand summary panel */}
              {foodTabView === 'flight' && selectedFlightId && (
                <div className="ml-auto bg-green-50 rounded-lg p-4 shadow min-w-[200px]">
                  <h4 className="font-bold mb-2 text-green-700">Food Demand Summary</h4>
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr>
                        <th className="px-2 py-1 text-left">Food Item</th>
                        <th className="px-2 py-1 text-left">Ordered Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {foodSummary.length > 0 ? foodSummary.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-2 py-1">{item.food_name}</td>
                          <td className="px-2 py-1">{item.total_ordered}</td>
                        </tr>
                      )) : (
                        <tr><td colSpan={2} className="px-2 py-1 text-gray-400">No data</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="p-12 text-center">
              <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading...</p>
            </div>
          )}

          {/* Table */}
          {!loading && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  {activeTab === 'flights' && (
                    <>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Flight No</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Route</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Date & Time</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Available Seats</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </>
                  )}
                  {activeTab === 'passengers' && (
                    <>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Email</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Flight</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Seat (Main)</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Connecting Seat</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Food Orders</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Hotel</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Total</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </>
                  )}
                  {activeTab === 'bookings' && (
                    <>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Booking ID</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Passengers</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Route</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Amount</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </>
                  )}
                  {activeTab === 'hotels' && (
                    <>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Hotel Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Image</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Rating</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Price/Night</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Airports</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </>
                  )}
                  {activeTab === 'food' && foodTabView === 'flight' && (
                    <>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Image</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Category</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Price</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Vegetarian</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Available</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </>
                  )}
                  {activeTab === 'food' && foodTabView === 'hotel' && (
                    <>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Image</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Hotel</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Category</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Price</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Vegetarian</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {activeTab === 'flights' &&
                  displayedFlights.map((flight) => {
                    const bookedCount = passengers.filter(p => p.flight_id === flight.id).length;
                    const seatsLeft = Math.max(0, getTotalSeats(flight) - bookedCount);
                    return ([
                      <tr key={`flight-${flight.id}`} onClick={() => setSelectedFlightId(selectedFlightId === flight.id ? null : flight.id)} className="hover:bg-gray-50 transition-colors cursor-pointer">
                        <td className="px-6 py-4 font-semibold" style={{ color: '#0B3D91' }}>{flight.flight_number}</td>
                        <td className="px-6 py-4">{flight.start_airport} → {flight.end_airport}</td>
                        <td className="px-6 py-4">{flight.departure_date} • {formatTime(flight.departure_time)}</td>
                        <td className="px-6 py-4">{seatsLeft} left • {getTotalSeats(flight)} total</td>
                        <td className="px-6 py-4">
                          <span
                            className="px-3 py-1 rounded-full text-sm"
                            style={{
                              backgroundColor: flight.status === 'active' ? '#10B98120' : '#FFB70320',
                              color: flight.status === 'active' ? '#10B981' : '#FFB703',
                            }}
                          >
                            {flight.status === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2">
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleEditFlight(flight); }}
                              className="p-2 rounded-lg hover:bg-blue-50 transition-colors"
                            >
                              <Edit className="w-4 h-4" style={{ color: '#00C2FF' }} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleDeleteFlight(flight.id); }}
                              className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" style={{ color: '#EF4444' }} />
                            </button>
                          </div>
                        </td>
                      </tr>,
                      selectedFlightId === flight.id && (
                        <tr key={`flight-details-${flight.id}`} className="bg-gray-50">
                          <td colSpan={6} className="px-6 py-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-bold text-lg">{flight.flight_number} — {flight.airline_name}</h4>
                                <div className="text-sm text-gray-600">{flight.start_airport} → {flight.end_airport}</div>
                                <div className="mt-2 text-sm">
                                  <div><strong>Total seats:</strong> {getTotalSeats(flight)}</div>
                                  <div><strong>Booked seats:</strong> {filteredPassengers.length}</div>
                                  <div><strong>Seats left:</strong> {Math.max(0, getTotalSeats(flight) - filteredPassengers.length)}</div>
                                </div>
                              </div>
                              <div>
                                <h5 className="font-semibold">Food orders (by item)</h5>
                                <div className="mt-2 text-sm">
                                  {foodSummary && foodSummary.length > 0 ? (
                                    <table className="min-w-full text-sm">
                                      <thead>
                                        <tr>
                                          <th className="text-left">Item</th>
                                          <th className="text-left">Count</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {foodSummary.map((fs, i) => (
                                          <tr key={i}>
                                            <td className="py-1">{fs.food_name}</td>
                                            <td className="py-1">{fs.total_ordered}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  ) : (
                                    <div className="text-gray-400">No food orders yet</div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )
                    ]);
                  })}
                {activeTab === 'passengers' &&
                  displayedPassengers.map((passenger) => (
                    <tr key={passenger.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-semibold">{passenger.first_name} {passenger.last_name}</td>
                      <td className="px-6 py-4 text-gray-600">{passenger.email}</td>
                      <td className="px-6 py-4" style={{ color: '#0B3D91' }}>{passenger.flight_number}</td>
                      <td className="px-6 py-4 font-semibold" style={{ color: '#FFB703' }}>{passenger.seat_number} ({passenger.seat_class})</td>
                      <td className="px-6 py-4">
                        {passenger.connecting_seat_number ? (
                          <div>
                            <span className="font-semibold" style={{ color: '#10B981' }}>
                              {passenger.connecting_seat_number}
                            </span>
                            <span className="text-gray-600 text-sm ml-1">
                              ({passenger.connecting_seat_class})
                            </span>
                            {passenger.connecting_flight_number && (
                              <div className="text-xs text-gray-500">
                                {passenger.connecting_flight_number}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {passenger.food_orders && passenger.food_orders.length > 0 ? (
                          <div className="text-sm">
                            {passenger.food_orders.map((f, i) => (
                              <div key={i}>{f.food_name} x{f.quantity}</div>
                            ))}
                            <div className="font-semibold text-green-600">${passenger.food_total || 0}</div>
                          </div>
                        ) : (
                          <span className="text-gray-400">None</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {passenger.hotels && passenger.hotels.length > 0 ? (
                          <div className="text-sm">
                            {passenger.hotels.map((h, i) => (
                              <div key={i}>{h.hotel_name}</div>
                            ))}
                            <div className="font-semibold text-green-600">${passenger.hotel_total || 0}</div>
                          </div>
                        ) : (
                          <span className="text-gray-400">None</span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-bold" style={{ color: '#10B981' }}>
                        ${passenger.total_amount || (passenger.seat_price + (passenger.food_total || 0) + (passenger.hotel_total || 0))}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => setEditingPassenger(passenger)}
                            className="p-2 rounded-lg hover:bg-blue-50 transition-colors"
                          >
                            <Edit className="w-4 h-4" style={{ color: '#00C2FF' }} />
                          </button>
                          <button 
                            onClick={() => handleDeletePassenger(passenger.id)}
                            className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" style={{ color: '#EF4444' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                {activeTab === 'bookings' &&
                  bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-semibold" style={{ color: '#0B3D91' }}>{booking.booking_reference}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          {booking.passengers?.map((p, i) => (
                            <div key={i}>{p.first_name} {p.last_name}</div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">{booking.start_airport} → {booking.end_airport}</td>
                      <td className="px-6 py-4 font-semibold" style={{ color: '#10B981' }}>${booking.grand_total?.toLocaleString() || 0}</td>
                      <td className="px-6 py-4">
                        <span
                          className="px-3 py-1 rounded-full text-sm"
                          style={{
                            backgroundColor: booking.status === 'Confirmed' ? '#10B98120' : '#FFB70320',
                            color: booking.status === 'Confirmed' ? '#10B981' : '#FFB703',
                          }}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => setEditingBooking(booking)}
                            className="p-2 rounded-lg hover:bg-blue-50 transition-colors"
                          >
                            <Edit className="w-4 h-4" style={{ color: '#00C2FF' }} />
                          </button>
                          <button 
                            onClick={() => handleDeleteBooking(booking.id)}
                            className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" style={{ color: '#EF4444' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                {activeTab === 'flights' && flights.length === 0 && (
                  <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500">No flights found</td></tr>
                )}
                {activeTab === 'passengers' && passengers.length === 0 && (
                  <tr><td colSpan={8} className="px-6 py-12 text-center text-gray-500">No passengers found</td></tr>
                )}
                {activeTab === 'bookings' && bookings.length === 0 && (
                  <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500">No bookings found</td></tr>
                )}
                {/* Hotels Table Rows */}
                {activeTab === 'hotels' &&
                  hotels.map((hotel) => {
                    const hotelAirports = airportHotelMappings.filter(m => m.hotel_id === hotel.id);
                    return (
                      <tr key={hotel.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-semibold" style={{ color: '#FFB703' }}>{hotel.name}</td>
                        <td className="px-6 py-4">
                          {hotel.image_url ? (
                            <img src={getImageSrc(hotel.image_url)} alt={hotel.name} className="w-16 h-12 object-cover rounded-lg" />
                          ) : (
                            <div className="w-16 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                              <Image className="w-5 h-5 text-gray-400" />
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            {'⭐'.repeat(hotel.rating)}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-semibold" style={{ color: '#10B981' }}>${hotel.price_per_night}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {hotelAirports.length > 0 ? hotelAirports.map((a) => (
                              <span key={a.airport_id} 
                                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700 cursor-pointer hover:bg-red-100 hover:text-red-700"
                                onClick={() => handleUnassignHotel(a.airport_id, a.hotel_id)}
                                title="Click to remove"
                              >
                                {a.airport_code} ✕
                              </span>
                            )) : (
                              <span className="text-gray-400 text-sm">Not assigned</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => setEditingHotel(hotel)}
                              className="p-2 rounded-lg hover:bg-amber-50 transition-colors"
                            >
                              <Edit className="w-4 h-4" style={{ color: '#FFB703' }} />
                            </button>
                            <button 
                              onClick={() => handleDeleteHotel(hotel.id)}
                              className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" style={{ color: '#EF4444' }} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                {activeTab === 'hotels' && hotels.length === 0 && (
                  <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500">No hotels found</td></tr>
                )}
                {/* Flight Food Table Rows */}
                {activeTab === 'food' && foodTabView === 'flight' &&
                  flightFoodItems.map((food) => (
                    <tr key={food.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-semibold" style={{ color: '#0B3D91' }}>{food.name}</td>
                      <td className="px-6 py-4">
                        {food.image_url ? (
                          <img src={getImageSrc(food.image_url)} alt={food.name} className="w-16 h-12 object-cover rounded-lg" />
                        ) : (
                          <div className="w-16 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                            <Image className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-700">
                          {food.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold" style={{ color: '#10B981' }}>${food.price}</td>
                      <td className="px-6 py-4">
                        {food.is_vegetarian ? (
                          <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">🌱 Veg</span>
                        ) : (
                          <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600">Non-Veg</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {food.is_available ? (
                          <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">Available</span>
                        ) : (
                          <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-700">Unavailable</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => setEditingFlightFood(food)}
                            className="p-2 rounded-lg hover:bg-blue-50 transition-colors"
                          >
                            <Edit className="w-4 h-4" style={{ color: '#00C2FF' }} />
                          </button>
                          <button 
                            onClick={() => handleDeleteFlightFood(food.id)}
                            className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" style={{ color: '#EF4444' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                {activeTab === 'food' && foodTabView === 'flight' && flightFoodItems.length === 0 && (
                  <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-500">No flight food items found</td></tr>
                )}
                {/* Hotel Food Table Rows */}
                {activeTab === 'food' && foodTabView === 'hotel' &&
                  hotelFoodItems.map((food) => (
                    <tr key={food.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-semibold" style={{ color: '#FFB703' }}>{food.name}</td>
                      <td className="px-6 py-4">
                        {food.image_url ? (
                          <img src={getImageSrc(food.image_url)} alt={food.name} className="w-16 h-12 object-cover rounded-lg" />
                        ) : (
                          <div className="w-16 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                            <Image className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-700">
                          {food.hotel_name}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-700">
                          {food.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold" style={{ color: '#10B981' }}>${food.price}</td>
                      <td className="px-6 py-4">
                        {food.is_vegetarian ? (
                          <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">🌱 Veg</span>
                        ) : (
                          <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600">Non-Veg</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => setEditingHotelFood(food)}
                            className="p-2 rounded-lg hover:bg-amber-50 transition-colors"
                          >
                            <Edit className="w-4 h-4" style={{ color: '#FFB703' }} />
                          </button>
                          <button 
                            onClick={() => handleDeleteHotelFood(food.id)}
                            className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" style={{ color: '#EF4444' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                {activeTab === 'food' && foodTabView === 'hotel' && hotelFoodItems.length === 0 && (
                  <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-500">No hotel food items found</td></tr>
                )}
              </tbody>
            </table>
          </div>
          )}
        </motion.div>
      </div>

      {/* Edit Passenger Modal */}
      <AnimatePresence>
        {editingPassenger && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setEditingPassenger(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold" style={{ color: '#0B3D91' }}>Edit Passenger</h3>
                <button onClick={() => setEditingPassenger(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                    <input
                      type="text"
                      value={editingPassenger.first_name}
                      onChange={(e) => setEditingPassenger({ ...editingPassenger, first_name: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      value={editingPassenger.last_name}
                      onChange={(e) => setEditingPassenger({ ...editingPassenger, last_name: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={editingPassenger.email || ''}
                    onChange={(e) => setEditingPassenger({ ...editingPassenger, email: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={editingPassenger.phone || ''}
                    onChange={(e) => setEditingPassenger({ ...editingPassenger, phone: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Seat Number</label>
                    <input
                      type="text"
                      value={editingPassenger.seat_number || ''}
                      onChange={(e) => setEditingPassenger({ ...editingPassenger, seat_number: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Seat Class</label>
                    <select
                      value={editingPassenger.seat_class}
                      onChange={(e) => setEditingPassenger({ ...editingPassenger, seat_class: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Economy">Economy</option>
                      <option value="Business">Business</option>
                      <option value="First">First Class</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Seat Price</label>
                  <input
                    type="number"
                    value={editingPassenger.seat_price}
                    onChange={(e) => setEditingPassenger({ ...editingPassenger, seat_price: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                {/* Connecting Flight Seat Section */}
                <div className="border-t pt-4 mt-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <span className="w-3 h-3 bg-emerald-500 rounded-full mr-2"></span>
                    Connecting Flight Seat (if applicable)
                  </h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Seat Number</label>
                      <input
                        type="text"
                        value={editingPassenger.connecting_seat_number || ''}
                        onChange={(e) => setEditingPassenger({ ...editingPassenger, connecting_seat_number: e.target.value || null })}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g., 12A"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Seat Class</label>
                      <select
                        value={editingPassenger.connecting_seat_class || ''}
                        onChange={(e) => setEditingPassenger({ ...editingPassenger, connecting_seat_class: e.target.value || null })}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">None</option>
                        <option value="Economy Class">Economy</option>
                        <option value="Business Class">Business</option>
                        <option value="First Class">First Class</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Seat Price</label>
                      <input
                        type="number"
                        value={editingPassenger.connecting_seat_price || ''}
                        onChange={(e) => setEditingPassenger({ ...editingPassenger, connecting_seat_price: e.target.value ? parseFloat(e.target.value) : null })}
                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setEditingPassenger(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdatePassenger}
                  className="flex-1 px-4 py-2 rounded-lg font-medium text-white"
                  style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Booking Modal */}
      <AnimatePresence>
        {editingBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setEditingBooking(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold" style={{ color: '#0B3D91' }}>Edit Booking</h3>
                <button onClick={() => setEditingBooking(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Booking Reference</label>
                  <input
                    type="text"
                    value={editingBooking.booking_reference}
                    disabled
                    className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">User Email</label>
                  <input
                    type="email"
                    value={editingBooking.user_email || ''}
                    onChange={(e) => setEditingBooking({ ...editingBooking, user_email: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={editingBooking.status}
                    onChange={(e) => setEditingBooking({ ...editingBooking, status: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setEditingBooking(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateBooking}
                  className="flex-1 px-4 py-2 rounded-lg font-medium text-white"
                  style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Hotel Modal */}
      <AnimatePresence>
        {showAddHotelModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowAddHotelModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold" style={{ color: '#FFB703' }}>Add New Hotel</h3>
                <button onClick={() => setShowAddHotelModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hotel Name *</label>
                  <input
                    type="text"
                    value={newHotel.name}
                    onChange={(e) => setNewHotel({ ...newHotel, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="Marriott Hotel"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating *</label>
                    <select
                      value={newHotel.rating}
                      onChange={(e) => setNewHotel({ ...newHotel, rating: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      {[1,2,3,4,5].map(r => <option key={r} value={r}>{r} Star{'⭐'.repeat(r)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price/Night *</label>
                    <input
                      type="number"
                      value={newHotel.price_per_night}
                      onChange={(e) => setNewHotel({ ...newHotel, price_per_night: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newHotel.image_url}
                      onChange={(e) => setNewHotel({ ...newHotel, image_url: e.target.value })}
                      className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                      placeholder="https://example.com/hotel.jpg or uploaded file"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImage(f);
                        if (url) setNewHotel({ ...newHotel, image_url: url });
                      }}
                      className="px-2 py-2"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Facilities</label>
                  <input
                    type="text"
                    value={newHotel.facilities}
                    onChange={(e) => setNewHotel({ ...newHotel, facilities: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="WiFi, Pool, Gym, Restaurant"
                  />
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={() => setShowAddHotelModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">Cancel</button>
                <button onClick={handleAddHotel} className="flex-1 px-4 py-2 rounded-lg font-medium text-white" style={{ background: 'linear-gradient(135deg, #FFB703 0%, #FF8C00 100%)' }}>Add Hotel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Hotel Modal */}
      <AnimatePresence>
        {editingHotel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setEditingHotel(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold" style={{ color: '#FFB703' }}>Edit Hotel</h3>
                <button onClick={() => setEditingHotel(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hotel Name</label>
                  <input
                    type="text"
                    value={editingHotel.name}
                    onChange={(e) => setEditingHotel({ ...editingHotel, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                    <select
                      value={editingHotel.rating}
                      onChange={(e) => setEditingHotel({ ...editingHotel, rating: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      {[1,2,3,4,5].map(r => <option key={r} value={r}>{r} Star</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price/Night</label>
                    <input
                      type="number"
                      value={editingHotel.price_per_night}
                      onChange={(e) => setEditingHotel({ ...editingHotel, price_per_night: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={editingHotel.image_url || ''}
                    onChange={(e) => setEditingHotel({ ...editingHotel, image_url: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Facilities</label>
                  <input
                    type="text"
                    value={editingHotel.facilities || ''}
                    onChange={(e) => setEditingHotel({ ...editingHotel, facilities: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={() => setEditingHotel(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">Cancel</button>
                <button onClick={handleUpdateHotel} className="flex-1 px-4 py-2 rounded-lg font-medium text-white" style={{ background: 'linear-gradient(135deg, #FFB703 0%, #FF8C00 100%)' }}>Save Changes</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Assign Hotel to Airport Modal */}
      <AnimatePresence>
        {showAssignHotelModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowAssignHotelModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold" style={{ color: '#0B3D91' }}>Assign Hotel to Airport</h3>
                <button onClick={() => setShowAssignHotelModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Airport</label>
                  <select
                    value={assignHotel.airport_id}
                    onChange={(e) => setAssignHotel({ ...assignHotel, airport_id: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={0}>-- Select Airport --</option>
                    {allAirports.map(a => <option key={a.id} value={a.id}>{a.code} - {a.city}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Hotel</label>
                  <select
                    value={assignHotel.hotel_id}
                    onChange={(e) => setAssignHotel({ ...assignHotel, hotel_id: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={0}>-- Select Hotel --</option>
                    {hotels.map(h => <option key={h.id} value={h.id}>{h.name} ({'⭐'.repeat(h.rating)})</option>)}
                  </select>
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={() => setShowAssignHotelModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">Cancel</button>
                <button onClick={handleAssignHotelToAirport} className="flex-1 px-4 py-2 rounded-lg font-medium text-white" style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}>Assign</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Flight Food Modal */}
      <AnimatePresence>
        {showAddFlightFoodModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowAddFlightFoodModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold" style={{ color: '#10B981' }}>Add Flight Food</h3>
                <button onClick={() => setShowAddFlightFoodModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    value={newFlightFood.name}
                    onChange={(e) => setNewFlightFood({ ...newFlightFood, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Grilled Chicken"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newFlightFood.description}
                    onChange={(e) => setNewFlightFood({ ...newFlightFood, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={newFlightFood.category}
                      onChange={(e) => setNewFlightFood({ ...newFlightFood, category: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="Main Course">Main Course</option>
                      <option value="Appetizer">Appetizer</option>
                      <option value="Dessert">Dessert</option>
                      <option value="Beverages">Beverages</option>
                      <option value="Snacks">Snacks</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                    <input
                      type="number"
                      value={newFlightFood.price}
                      onChange={(e) => setNewFlightFood({ ...newFlightFood, price: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newFlightFood.image_url}
                      onChange={(e) => setNewFlightFood({ ...newFlightFood, image_url: e.target.value })}
                      className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="https://example.com/food.jpg or uploaded file"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImage(f);
                        if (url) setNewFlightFood({ ...newFlightFood, image_url: url });
                      }}
                      className="px-2 py-2"
                    />
                  </div>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="newFlightFoodVeg"
                    checked={newFlightFood.is_vegetarian}
                    onChange={(e) => setNewFlightFood({ ...newFlightFood, is_vegetarian: e.target.checked })}
                    className="w-4 h-4 text-green-500 rounded focus:ring-green-500"
                  />
                  <label htmlFor="newFlightFoodVeg" className="ml-2 text-sm text-gray-700">🌱 Vegetarian</label>
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={() => setShowAddFlightFoodModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">Cancel</button>
                <button onClick={handleAddFlightFood} className="flex-1 px-4 py-2 rounded-lg font-medium text-white" style={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' }}>Add Food</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Flight Food Modal */}
      <AnimatePresence>
        {editingFlightFood && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setEditingFlightFood(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold" style={{ color: '#10B981' }}>Edit Flight Food</h3>
                <button onClick={() => setEditingFlightFood(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={editingFlightFood.name}
                    onChange={(e) => setEditingFlightFood({ ...editingFlightFood, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={editingFlightFood.description || ''}
                    onChange={(e) => setEditingFlightFood({ ...editingFlightFood, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={editingFlightFood.category}
                      onChange={(e) => setEditingFlightFood({ ...editingFlightFood, category: e.target.value as any })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="Main Course">Main Course</option>
                      <option value="Appetizer">Appetizer</option>
                      <option value="Dessert">Dessert</option>
                      <option value="Beverages">Beverages</option>
                      <option value="Snacks">Snacks</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                    <input
                      type="number"
                      value={editingFlightFood.price}
                      onChange={(e) => setEditingFlightFood({ ...editingFlightFood, price: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={editingFlightFood.image_url || ''}
                    onChange={(e) => setEditingFlightFood({ ...editingFlightFood, image_url: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="editFlightFoodVeg"
                      checked={editingFlightFood.is_vegetarian}
                      onChange={(e) => setEditingFlightFood({ ...editingFlightFood, is_vegetarian: e.target.checked })}
                      className="w-4 h-4 text-green-500 rounded focus:ring-green-500"
                    />
                    <label htmlFor="editFlightFoodVeg" className="ml-2 text-sm text-gray-700">🌱 Vegetarian</label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="editFlightFoodAvail"
                      checked={editingFlightFood.is_available}
                      onChange={(e) => setEditingFlightFood({ ...editingFlightFood, is_available: e.target.checked })}
                      className="w-4 h-4 text-blue-500 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="editFlightFoodAvail" className="ml-2 text-sm text-gray-700">Available</label>
                  </div>
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={() => setEditingFlightFood(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">Cancel</button>
                <button onClick={handleUpdateFlightFood} className="flex-1 px-4 py-2 rounded-lg font-medium text-white" style={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' }}>Save Changes</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Hotel Food Modal */}
      <AnimatePresence>
        {showAddHotelFoodModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowAddHotelFoodModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold" style={{ color: '#FFB703' }}>Add Hotel Food</h3>
                <button onClick={() => setShowAddHotelFoodModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Hotel *</label>
                  <select
                    value={newHotelFood.hotel_id}
                    onChange={(e) => setNewHotelFood({ ...newHotelFood, hotel_id: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value={0}>-- Select Hotel --</option>
                    {hotels.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    value={newHotelFood.name}
                    onChange={(e) => setNewHotelFood({ ...newHotelFood, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="Continental Breakfast"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newHotelFood.description}
                    onChange={(e) => setNewHotelFood({ ...newHotelFood, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                    <select
                      value={newHotelFood.category}
                      onChange={(e) => setNewHotelFood({ ...newHotelFood, category: e.target.value as any })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="Breakfast">Breakfast</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Dinner">Dinner</option>
                      <option value="Snacks">Snacks</option>
                      <option value="Beverages">Beverages</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                    <input
                      type="number"
                      value={newHotelFood.price}
                      onChange={(e) => setNewHotelFood({ ...newHotelFood, price: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newHotelFood.image_url}
                      onChange={(e) => setNewHotelFood({ ...newHotelFood, image_url: e.target.value })}
                      className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                      placeholder="https://example.com/food.jpg or uploaded file"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImage(f);
                        if (url) setNewHotelFood({ ...newHotelFood, image_url: url });
                      }}
                      className="px-2 py-2"
                    />
                  </div>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="newHotelFoodVeg"
                    checked={newHotelFood.is_vegetarian}
                    onChange={(e) => setNewHotelFood({ ...newHotelFood, is_vegetarian: e.target.checked })}
                    className="w-4 h-4 text-green-500 rounded focus:ring-green-500"
                  />
                  <label htmlFor="newHotelFoodVeg" className="ml-2 text-sm text-gray-700">🌱 Vegetarian</label>
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={() => setShowAddHotelFoodModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">Cancel</button>
                <button onClick={handleAddHotelFood} className="flex-1 px-4 py-2 rounded-lg font-medium text-white" style={{ background: 'linear-gradient(135deg, #FFB703 0%, #FF8C00 100%)' }}>Add Food</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Hotel Food Modal */}
      <AnimatePresence>
        {editingHotelFood && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setEditingHotelFood(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold" style={{ color: '#FFB703' }}>Edit Hotel Food</h3>
                <button onClick={() => setEditingHotelFood(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hotel</label>
                  <select
                    value={editingHotelFood.hotel_id}
                    onChange={(e) => setEditingHotelFood({ ...editingHotelFood, hotel_id: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {hotels.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={editingHotelFood.name}
                    onChange={(e) => setEditingHotelFood({ ...editingHotelFood, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={editingHotelFood.description || ''}
                    onChange={(e) => setEditingHotelFood({ ...editingHotelFood, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={editingHotelFood.category}
                      onChange={(e) => setEditingHotelFood({ ...editingHotelFood, category: e.target.value as any })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="Breakfast">Breakfast</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Dinner">Dinner</option>
                      <option value="Snacks">Snacks</option>
                      <option value="Beverages">Beverages</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                    <input
                      type="number"
                      value={editingHotelFood.price}
                      onChange={(e) => setEditingHotelFood({ ...editingHotelFood, price: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={editingHotelFood.image_url || ''}
                    onChange={(e) => setEditingHotelFood({ ...editingHotelFood, image_url: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="editHotelFoodVeg"
                      checked={editingHotelFood.is_vegetarian}
                      onChange={(e) => setEditingHotelFood({ ...editingHotelFood, is_vegetarian: e.target.checked })}
                      className="w-4 h-4 text-green-500 rounded focus:ring-green-500"
                    />
                    <label htmlFor="editHotelFoodVeg" className="ml-2 text-sm text-gray-700">🌱 Vegetarian</label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="editHotelFoodAvail"
                      checked={editingHotelFood.is_available}
                      onChange={(e) => setEditingHotelFood({ ...editingHotelFood, is_available: e.target.checked })}
                      className="w-4 h-4 text-blue-500 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="editHotelFoodAvail" className="ml-2 text-sm text-gray-700">Available</label>
                  </div>
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={() => setEditingHotelFood(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">Cancel</button>
                <button onClick={handleUpdateHotelFood} className="flex-1 px-4 py-2 rounded-lg font-medium text-white" style={{ background: 'linear-gradient(135deg, #FFB703 0%, #FF8C00 100%)' }}>Save Changes</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
