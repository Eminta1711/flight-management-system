import { useState } from 'react';
import { LoginPage } from './components/LoginPage';
import { SignupPage } from './components/SignupPage';
import { FlightSearchPage } from './components/FlightSearchPage';
import { FlightResultsPage } from './components/FlightResultsPage';
import { FlightDetailsPage } from './components/FlightDetailsPage';
import { SeatSelectionPage } from './components/SeatSelectionPage';
import { FoodSelectionPage } from './components/FoodSelectionPage';
import { LayoverHotelPage } from './components/LayoverHotelPage';
import { PaymentPage } from './components/PaymentPage';
import { PaymentSuccessPage } from './components/PaymentSuccessPage';
import { TicketPage } from './components/TicketPage';
import { AdminLoginPage } from './components/AdminLoginPage';
import { AdminDashboard } from './components/AdminDashboard';
import { AddFlightForm } from './components/AddFlightForm';
import { EditFlightForm } from './components/EditFlightForm';
import FlightPassengerDetailsPage from './components/FlightPassengerDetailsPage';
import { MyBookingsPage } from './components/MyBookingsPage';
import { SupportPage } from './components/SupportPage';
import { ProfilePage } from './components/ProfilePage';

export type PageType =
  | 'login'
  | 'signup'
  | 'flight-search'
  | 'flight-results'
  | 'flight-details'
  | 'seat-selection'
  | 'seat-selection-flight-2'
  | 'food-selection'
  | 'food-selection-flight-2'
  | 'layover-hotel'
  | 'payment'
  | 'payment-success'
  | 'profile'
  | 'support'
  | 'my-bookings'
  | 'ticket'
  | 'admin-login'
  | 'admin-dashboard'
  | 'add-flight'
  | 'edit-flight'
  | 'flight-passenger-details';

export interface PassengerInfo {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  seat?: string;
  seatClass?: string;
  seatPrice?: number;
  connectingSeat?: string;
  connectingSeatClass?: string;
  connectingSeatPrice?: number;
  flight1Food?: { id: number; name: string; price: number; quantity: number }[];
  flight2Food?: { id: number; name: string; price: number; quantity: number }[];
  hotelId?: number;
  hotelFood?: { id: number; name: string; price: number }[];
  flightFood?: { id: number; name: string; price: number; quantity: number }[];
}

export interface FoodSelection {
  passengerId: number;
  items: { mealId: number; mealName: string; quantity: number; price: number }[];
  total: number;
}

export interface Flight1FoodSelection {
  passengerId: number;
  items: { mealId: number; mealName: string; quantity: number; price: number }[];
  total: number;
}

export interface Flight2FoodSelection {
  passengerId: number;
  items: { mealId: number; mealName: string; quantity: number; price: number }[];
  total: number;
}

export interface HotelSelection {
  hotelId: number;
  hotelName: string;
  pricePerNight: number;
  totalPrice: number;
}

export interface HotelFoodSelection {
  passengerId: number;
  items: { foodId: number; foodName: string; price: number }[];
  total: number;
}

export interface BookingData {
  passengerCount: number;
  passengers: PassengerInfo[];
  flightData: any;
  totalAmount: number;
  foodSelections?: FoodSelection[];
  flight1FoodSelections?: Flight1FoodSelection[];
  flight2FoodSelections?: Flight2FoodSelection[];
  hotelSelection?: HotelSelection;
  hotelFoodSelections?: HotelFoodSelection[];
  bookingReference?: string;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('login');
  const [editFlightData, setEditFlightData] = useState<any>(null);
  const [selectedFlightData, setSelectedFlightData] = useState<any>(null);
  const [searchRoute, setSearchRoute] = useState<{ from?: string; to?: string }>({});

  const [selectedAdminFlightId, setSelectedAdminFlightId] = useState<number | null>(null);

  const [bookingData, setBookingData] = useState<BookingData>({
    passengerCount: 1,
    passengers: [],
    flightData: null,
    totalAmount: 0,
  });

  const handleNavigate = (page: PageType, data?: any) => {
    if (page === 'edit-flight' && data) {
      setEditFlightData(data);
    }

    if (page === 'flight-results' && data?.passengerCount) {
      setBookingData(prev => ({ ...prev, passengerCount: data.passengerCount }));
    }
    if (page === 'flight-results' && (data?.from || data?.to)) {
      setSearchRoute({ from: data?.from, to: data?.to });
    }

    if (page === 'flight-details' && data?.flight) {
      setSelectedFlightData(data.flight);
      if (data.passengerCount) {
        setBookingData(prev => ({
          ...prev,
          passengerCount: data.passengerCount,
          flightData: data.flight,
        }));
      }
    }

    if (page === 'flight-details' && data && !data.flight) {
      setSelectedFlightData(data);
      setBookingData(prev => ({ ...prev, flightData: data }));
    }

    if ((page === 'seat-selection' || page === 'seat-selection-flight-2') && data?.passengers) {
      setBookingData(prev => ({ ...prev, passengers: data.passengers }));
    }

    if ((page === 'food-selection' || page === 'food-selection-flight-2') && data?.passengers) {
      setBookingData(prev => ({ ...prev, passengers: data.passengers }));
    }

    if (page === 'layover-hotel' && data?.passengers) {
      setBookingData(prev => ({ ...prev, passengers: data.passengers }));
    }

    if (page === 'payment' && data?.passengers) {
      setBookingData(prev => ({ ...prev, passengers: data.passengers }));
    }

    if (page === 'flight-passenger-details' && data?.flightId) {
      setSelectedAdminFlightId(data.flightId);
    }

    setCurrentPage(page);
  };

  const updateBookingData = (data: Partial<BookingData>) => {
    setBookingData(prev => ({ ...prev, ...data }));
  };

  return (
    <>
      {currentPage === 'login' && <LoginPage onNavigate={handleNavigate} />}
      {currentPage === 'signup' && <SignupPage onNavigate={handleNavigate} />}
      {currentPage === 'flight-search' && <FlightSearchPage onNavigate={handleNavigate} />}
      {currentPage === 'flight-results' && (
        <FlightResultsPage onNavigate={handleNavigate} passengerCount={bookingData.passengerCount} from={searchRoute.from} to={searchRoute.to} />
      )}
      {currentPage === 'flight-details' && (
        <FlightDetailsPage
          onNavigate={handleNavigate}
          flightData={selectedFlightData}
          passengerCount={bookingData.passengerCount}
        />
      )}
      {currentPage === 'seat-selection' && (
        <SeatSelectionPage
          onNavigate={handleNavigate}
          flightData={selectedFlightData}
          bookingData={bookingData}
          updateBookingData={updateBookingData}
          flightLeg={1}
        />
      )}
      {currentPage === 'seat-selection-flight-2' && (
        <SeatSelectionPage
          onNavigate={handleNavigate}
          flightData={selectedFlightData}
          bookingData={bookingData}
          updateBookingData={updateBookingData}
          flightLeg={2}
        />
      )}
      {currentPage === 'food-selection' && (
        <FoodSelectionPage
          onNavigate={handleNavigate}
          flightData={selectedFlightData}
          bookingData={bookingData}
          updateBookingData={updateBookingData}
          flightLeg={1}
        />
      )}
      {currentPage === 'food-selection-flight-2' && (
        <FoodSelectionPage
          onNavigate={handleNavigate}
          flightData={selectedFlightData}
          bookingData={bookingData}
          updateBookingData={updateBookingData}
          flightLeg={2}
        />
      )}
      {currentPage === 'layover-hotel' && (
        <LayoverHotelPage onNavigate={handleNavigate} bookingData={bookingData} updateBookingData={updateBookingData} />
      )}
      {currentPage === 'payment' && (
        <PaymentPage onNavigate={handleNavigate} flightData={selectedFlightData} bookingData={bookingData} seatData={null} />
      )}
      {currentPage === 'payment-success' && (
        <PaymentSuccessPage onNavigate={handleNavigate} flightData={selectedFlightData} bookingData={bookingData} />
      )}
      {currentPage === 'my-bookings' && (
        <MyBookingsPage onNavigate={handleNavigate} />
      )}
      {currentPage === 'profile' && (
        <ProfilePage onNavigate={handleNavigate} />
      )}
      {currentPage === 'support' && (
        <SupportPage onNavigate={handleNavigate} />
      )}
      {currentPage === 'ticket' && (
        <TicketPage onNavigate={handleNavigate} flightData={selectedFlightData} seatData={null} bookingData={bookingData} />
      )}
      {currentPage === 'admin-login' && <AdminLoginPage onNavigate={handleNavigate} />}
      {currentPage === 'admin-dashboard' && <AdminDashboard onNavigate={handleNavigate} />}

      {currentPage === 'flight-passenger-details' && selectedAdminFlightId && (
        <FlightPassengerDetailsPage flightId={selectedAdminFlightId} />
      )}

      {currentPage === 'add-flight' && <AddFlightForm onNavigate={handleNavigate} />}
      {currentPage === 'edit-flight' && <EditFlightForm onNavigate={handleNavigate} flightData={editFlightData} />}
    </>
  );
}