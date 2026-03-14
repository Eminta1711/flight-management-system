import { useState } from 'react';
import { Plane, ArrowLeft, Star, Wifi, Coffee, UtensilsCrossed, MapPin, Users, CheckCircle2, XCircle, User, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { BookingData, PassengerInfo } from '../App';
import type { PageType } from '../App';

interface LayoverHotelPageProps {
  onNavigate: (page: PageType, data?: any) => void;
  bookingData?: BookingData;
  updateBookingData?: (data: Partial<BookingData>) => void;
}

interface Hotel {
  id: number;
  name: string;
  rating: number;
  price: number;
  image: string;
  facilities: string[];
  distance: string;
}

interface HotelFood {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
}

const hotels: Hotel[] = [
  {
    id: 1,
    name: 'Heathrow Luxury Suites',
    rating: 4.8,
    price: 180,
    image: 'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMGJlZHJvb20lMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzI2OTk2ODV8MA&ixlib=rb-4.1.0&q=80&w=1080',
    facilities: ['Free WiFi', 'Breakfast', 'Gym', 'Pool'],
    distance: '2 km from airport',
  },
  {
    id: 2,
    name: 'Airport Plaza Hotel',
    rating: 4.5,
    price: 120,
    image: 'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMGJlZHJvb20lMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzI2OTk2ODV8MA&ixlib=rb-4.1.0&q=80&w=1080',
    facilities: ['Free WiFi', 'Restaurant', 'Parking'],
    distance: '1 km from airport',
  },
  {
    id: 3,
    name: 'London Gateway Inn',
    rating: 4.2,
    price: 95,
    image: 'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMGJlZHJvb20lMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzI2OTk2ODV8MA&ixlib=rb-4.1.0&q=80&w=1080',
    facilities: ['Free WiFi', 'Breakfast'],
    distance: '3 km from airport',
  },
  {
    id: 4,
    name: 'Premier Comfort Hotel',
    rating: 4.6,
    price: 150,
    image: 'https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMGJlZHJvb20lMjBpbnRlcmlvcnxlbnwxfHx8fDE3NzI2OTk2ODV8MA&ixlib=rb-4.1.0&q=80&w=1080',
    facilities: ['Free WiFi', 'Breakfast', 'Restaurant', 'Spa'],
    distance: '2.5 km from airport',
  },
];

const hotelFoodMenu: HotelFood[] = [
  {
    id: 1,
    name: 'Continental Breakfast',
    description: 'Fresh pastries, fruits, coffee, and orange juice',
    price: 18,
    image: 'https://images.unsplash.com/photo-1592091222708-a75198f7e581?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb3VybWV0JTIwaG90ZWwlMjBicmVha2Zhc3QlMjBwbGF0ZXxlbnwxfHx8fDE3NzI4MTIwMDZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Breakfast',
  },
  {
    id: 2,
    name: 'Grilled Salmon',
    description: 'Fresh Atlantic salmon with roasted vegetables',
    price: 32,
    image: 'https://images.unsplash.com/photo-1691175595199-1334f00f8848?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob3RlbCUyMGx1bmNoJTIwc2FsbW9uJTIwZGlzaHxlbnwxfHx8fDE3NzI4MTIwMDZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Lunch',
  },
  {
    id: 3,
    name: 'Prime Ribeye Steak',
    description: 'Premium aged beef with garlic butter and fries',
    price: 45,
    image: 'https://images.unsplash.com/photo-1758157835975-1cb4947750df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcmVtaXVtJTIwc3RlYWslMjBkaW5uZXIlMjByZXN0YXVyYW50fGVufDF8fHx8MTc3MjgxMjAwN3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Dinner',
  },
  {
    id: 4,
    name: 'Mediterranean Salad',
    description: 'Fresh greens, feta cheese, olives, and vinaigrette',
    price: 16,
    image: 'https://images.unsplash.com/photo-1605034298551-baacf17591d1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHNhbGFkJTIwYm93bCUyMGhlYWx0aHl8ZW58MXx8fHwxNzcyODA2ODM5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Lunch',
  },
  {
    id: 5,
    name: 'Pasta Carbonara',
    description: 'Classic Italian pasta with bacon and parmesan',
    price: 24,
    image: 'https://images.unsplash.com/photo-1764586119076-61711e8ed25a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXN0YSUyMGNhcmJvbmFyYSUyMHJlc3RhdXJhbnQlMjBkaXNofGVufDF8fHx8MTc3Mjc3NjQ4NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Dinner',
  },
  {
    id: 6,
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with vanilla ice cream',
    price: 12,
    image: 'https://images.unsplash.com/photo-1736840334919-aac2d5af73e4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaG9jb2xhdGUlMjBkZXNzZXJ0JTIwY2FrZXxlbnwxfHx8fDE3NzI3MDk2NTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    category: 'Dessert',
  },
];

export function LayoverHotelPage({ onNavigate, bookingData, updateBookingData }: LayoverHotelPageProps) {
  const [selectedTab, setSelectedTab] = useState<'hotels' | 'hotelFood'>('hotels');
  const [selectedHotel, setSelectedHotel] = useState<number | null>(null);
  const [currentPassengerIndex, setCurrentPassengerIndex] = useState(0);
  const [skipHotelFood, setSkipHotelFood] = useState(false);
  
  // Get passengers from booking data
  const passengers: PassengerInfo[] = bookingData?.passengers?.length ? bookingData.passengers : [
    { id: 1, firstName: 'Passenger', lastName: '1', email: '', phone: '' }
  ];
  
  const [selectedFoodItems, setSelectedFoodItems] = useState<{ [passengerId: number]: number[] }>({});

  const currentPassenger = passengers[currentPassengerIndex];

  const handleFoodSelection = (passengerId: number, foodId: number) => {
    setSelectedFoodItems((prev) => {
      const passengerSelections = prev[passengerId] || [];
      const isSelected = passengerSelections.includes(foodId);
      
      if (isSelected) {
        return {
          ...prev,
          [passengerId]: passengerSelections.filter((id) => id !== foodId),
        };
      } else {
        return {
          ...prev,
          [passengerId]: [...passengerSelections, foodId],
        };
      }
    });
    setSkipHotelFood(false);
  };

  const calculatePassengerFoodTotal = (passengerId: number) => {
    const foodIds = selectedFoodItems[passengerId] || [];
    return foodIds.reduce((total, foodId) => {
      const food = hotelFoodMenu.find((f) => f.id === foodId);
      return total + (food ? food.price : 0);
    }, 0);
  };

  const calculateFoodTotal = () => {
    return passengers.reduce((total, p) => total + calculatePassengerFoodTotal(p.id), 0);
  };

  const calculateGrandTotal = () => {
    let total = 0;
    if (selectedHotel) {
      const hotel = hotels.find((h) => h.id === selectedHotel);
      if (hotel) total += hotel.price * passengers.length; // Hotel per passenger
    }
    if (!skipHotelFood) {
      total += calculateFoodTotal();
    }
    return total;
  };

  const handleSkipHotelFood = () => {
    setSkipHotelFood(true);
    setSelectedFoodItems({});
  };

  const handleNextPassenger = () => {
    if (currentPassengerIndex < passengers.length - 1) {
      setCurrentPassengerIndex(prev => prev + 1);
    }
  };

  const handlePreviousPassenger = () => {
    if (currentPassengerIndex > 0) {
      setCurrentPassengerIndex(prev => prev - 1);
    }
  };

  const handleContinue = () => {
    // Save hotel and food selections to booking data
    const hotel = selectedHotel ? hotels.find(h => h.id === selectedHotel) : null;
    
    const hotelFoodSelections = skipHotelFood ? [] : passengers.map(p => ({
      passengerId: p.id,
      items: (selectedFoodItems[p.id] || []).map(foodId => {
        const food = hotelFoodMenu.find(f => f.id === foodId);
        return {
          foodId,
          foodName: food?.name || '',
          price: food?.price || 0
        };
      }),
      total: calculatePassengerFoodTotal(p.id)
    }));
    
    if (updateBookingData) {
      updateBookingData({
        hotelSelection: hotel ? {
          hotelId: hotel.id,
          hotelName: hotel.name,
          pricePerNight: hotel.price,
          totalPrice: hotel.price * passengers.length
        } : undefined,
        hotelFoodSelections,
        totalAmount: (bookingData?.totalAmount || 0) + calculateGrandTotal()
      });
    }
    
    onNavigate('payment');
  };

  const isLastPassenger = currentPassengerIndex === passengers.length - 1;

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
                SkyLux Airlines
              </span>
            </div>
            <button
              onClick={() => onNavigate('food-selection')}
              className="flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Food Selection</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
            Layover Accommodation
          </h1>
          <p className="text-gray-600 mb-8">Book a comfortable stay during your layover</p>

          {/* Tabs */}
          <div className="flex space-x-4 mb-8">
            <button
              onClick={() => setSelectedTab('hotels')}
              className="px-6 py-3 rounded-xl font-semibold transition-all"
              style={{
                background: selectedTab === 'hotels' ? 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' : 'transparent',
                color: selectedTab === 'hotels' ? '#ffffff' : '#0B3D91',
                border: selectedTab === 'hotels' ? 'none' : '2px solid #0B3D91',
              }}
            >
              Hotel Details
            </button>
            {selectedHotel && (
              <button
                onClick={() => setSelectedTab('hotelFood')}
                className="px-6 py-3 rounded-xl font-semibold transition-all"
                style={{
                  background: selectedTab === 'hotelFood' ? 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' : 'transparent',
                  color: selectedTab === 'hotelFood' ? '#ffffff' : '#0B3D91',
                  border: selectedTab === 'hotelFood' ? 'none' : '2px solid #0B3D91',
                }}
              >
                Hotel Food Menu
              </button>
            )}
          </div>

          {selectedTab === 'hotels' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {hotels.map((hotel, index) => (
                <motion.div
                  key={hotel.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                >
                  <div className="h-56 overflow-hidden bg-gray-200">
                    <ImageWithFallback
                      src={hotel.image}
                      alt={hotel.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'Montserrat' }}>
                          {hotel.name}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 fill-current" style={{ color: '#FFB703' }} />
                            <span className="ml-1 font-semibold">{hotel.rating}</span>
                          </div>
                          <span className="text-gray-400">•</span>
                          <div className="flex items-center text-sm text-gray-600">
                            <MapPin className="w-4 h-4 mr-1" />
                            {hotel.distance}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Per Night</p>
                        <p className="text-2xl font-bold" style={{ color: '#FFB703' }}>
                          ${hotel.price}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {hotel.facilities.map((facility) => (
                        <span
                          key={facility}
                          className="px-3 py-1 rounded-full text-sm flex items-center space-x-1"
                          style={{ backgroundColor: '#00C2FF20', color: '#0B3D91' }}
                        >
                          {facility === 'Free WiFi' && <Wifi className="w-3 h-3" />}
                          {facility === 'Breakfast' && <Coffee className="w-3 h-3" />}
                          {facility === 'Restaurant' && <UtensilsCrossed className="w-3 h-3" />}
                          <span>{facility}</span>
                        </span>
                      ))}
                    </div>

                    <motion.button
                      onClick={() => setSelectedHotel(hotel.id)}
                      className="w-full py-2.5 rounded-xl font-semibold transition-all"
                      style={{
                        background: selectedHotel === hotel.id ? 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' : 'transparent',
                        color: selectedHotel === hotel.id ? '#ffffff' : '#0B3D91',
                        border: selectedHotel === hotel.id ? 'none' : '2px solid #0B3D91',
                      }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {selectedHotel === hotel.id ? 'Selected' : 'Select Hotel'}
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Passenger Progress Steps */}
              <div className="mb-6">
                <div className="flex items-center justify-center space-x-2 mb-4">
                  {passengers.map((passenger, index) => (
                    <div key={passenger.id} className="flex items-center">
                      <motion.button
                        onClick={() => setCurrentPassengerIndex(index)}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all ${
                          index === currentPassengerIndex
                            ? 'bg-gradient-to-r from-sky-400 to-primary text-white shadow-lg'
                            : (selectedFoodItems[passenger.id] || []).length > 0
                            ? 'bg-green-100 text-green-700 border-2 border-green-400'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {(selectedFoodItems[passenger.id] || []).length > 0 && index !== currentPassengerIndex ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <User className="w-4 h-4" />
                        )}
                        <span className="font-medium">
                          {passenger.firstName || `Passenger ${index + 1}`}
                        </span>
                      </motion.button>
                      {index < passengers.length - 1 && (
                        <ChevronRight className="w-5 h-5 text-gray-400 mx-1" />
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-center text-gray-600">
                  Selecting hotel food for <span className="font-semibold" style={{ color: '#0B3D91' }}>
                    {currentPassenger.firstName || `Passenger ${currentPassengerIndex + 1}`} {currentPassenger.lastName || ''}
                  </span>
                </p>
              </div>

              {/* Skip Hotel Food Option */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-6 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: skipHotelFood ? '#FFB70320' : '#00C2FF20' }}
                    >
                      {skipHotelFood ? (
                        <CheckCircle2 className="w-6 h-6" style={{ color: '#FFB703' }} />
                      ) : (
                        <XCircle className="w-6 h-6" style={{ color: '#00C2FF' }} />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold" style={{ fontFamily: 'Montserrat' }}>
                        {skipHotelFood ? 'Hotel Food Skipped' : 'Add Hotel Food to Your Booking'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {skipHotelFood
                          ? 'You can continue without hotel food selections'
                          : 'Select meals for your passengers or skip this step'}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    onClick={handleSkipHotelFood}
                    className="px-6 py-2.5 rounded-xl font-semibold transition-all"
                    style={{
                      background: skipHotelFood ? 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' : 'transparent',
                      color: skipHotelFood ? '#ffffff' : '#0B3D91',
                      border: skipHotelFood ? 'none' : '2px solid #0B3D91',
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {skipHotelFood ? 'Add Food Back' : 'Skip Hotel Food'}
                  </motion.button>
                </div>
              </motion.div>

              {/* Food Selection for Current Passenger */}
              {!skipHotelFood && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPassengerIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white rounded-2xl p-6 shadow-lg"
                  >
                    <div className="flex items-center space-x-3 mb-6">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: '#00C2FF20' }}
                      >
                        <User className="w-5 h-5" style={{ color: '#0B3D91' }} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold" style={{ fontFamily: 'Montserrat' }}>
                          {currentPassenger.firstName || `Passenger ${currentPassengerIndex + 1}`} {currentPassenger.lastName || ''}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {(selectedFoodItems[currentPassenger.id] || []).length} items selected • ${calculatePassengerFoodTotal(currentPassenger.id)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {hotelFoodMenu.map((food) => {
                        const isSelected = (selectedFoodItems[currentPassenger.id] || []).includes(food.id);
                        return (
                          <motion.div
                            key={food.id}
                            className="rounded-xl overflow-hidden border-2 transition-all cursor-pointer"
                            style={{
                              borderColor: isSelected ? '#FFB703' : '#e5e7eb',
                              backgroundColor: isSelected ? '#FFB70310' : '#ffffff',
                            }}
                            whileHover={{ scale: 1.02 }}
                            onClick={() => handleFoodSelection(currentPassenger.id, food.id)}
                          >
                            <div className="h-40 bg-gray-200 overflow-hidden relative">
                              <ImageWithFallback
                                src={food.image}
                                alt={food.name}
                                className="w-full h-full object-cover"
                              />
                              {isSelected && (
                                <div
                                  className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-lg"
                                  style={{ backgroundColor: '#FFB703' }}
                                >
                                  <CheckCircle2 className="w-5 h-5 text-white" />
                                </div>
                              )}
                            </div>
                            <div className="p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <h4 className="font-semibold text-sm mb-1">{food.name}</h4>
                                  <p className="text-xs text-gray-600 mb-2">{food.description}</p>
                                  <span
                                    className="text-xs px-2 py-1 rounded-full"
                                    style={{ backgroundColor: '#00C2FF20', color: '#0B3D91' }}
                                  >
                                    {food.category}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center justify-between mt-3">
                                <span className="text-lg font-bold" style={{ color: '#FFB703' }}>
                                  ${food.price}
                                </span>
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleFoodSelection(currentPassenger.id, food.id)}
                                  className="w-5 h-5 rounded"
                                  style={{ accentColor: '#FFB703' }}
                                  onClick={(e) => e.stopPropagation()}
                                />
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-between mt-8">
                      <motion.button
                        onClick={handlePreviousPassenger}
                        className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all ${
                          currentPassengerIndex === 0
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-white text-primary border-2 border-primary hover:bg-primary hover:text-white'
                        }`}
                        disabled={currentPassengerIndex === 0}
                        whileHover={currentPassengerIndex > 0 ? { scale: 1.02 } : {}}
                        whileTap={currentPassengerIndex > 0 ? { scale: 0.98 } : {}}
                      >
                        <ChevronLeft className="w-5 h-5" />
                        <span>Previous Passenger</span>
                      </motion.button>

                      {!isLastPassenger ? (
                        <motion.button
                          onClick={handleNextPassenger}
                          className="flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold text-white shadow-lg"
                          style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span>Next Passenger</span>
                          <ChevronRight className="w-5 h-5" />
                        </motion.button>
                      ) : (
                        <motion.button
                          onClick={handleContinue}
                          className="flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold text-white shadow-lg"
                          style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span>Continue to Payment</span>
                          <ChevronRight className="w-5 h-5" />
                        </motion.button>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}

              {/* All Passengers Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-6 shadow-lg"
              >
                <h3 className="text-lg font-semibold mb-4" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                  All Passengers' Hotel Food
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {passengers.map((passenger, pIndex) => {
                    const foodIds = selectedFoodItems[passenger.id] || [];
                    const hasItems = foodIds.length > 0;
                    
                    return (
                      <div
                        key={passenger.id}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          pIndex === currentPassengerIndex
                            ? 'border-sky-400 bg-sky-50'
                            : 'border-gray-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4" style={{ color: '#0B3D91' }} />
                            <span className="font-semibold" style={{ color: '#0B3D91' }}>
                              {passenger.firstName || `Passenger ${pIndex + 1}`}
                            </span>
                            {hasItems && pIndex !== currentPassengerIndex && (
                              <Check className="w-4 h-4 text-green-500" />
                            )}
                          </div>
                          <span className="font-semibold" style={{ color: '#FFB703' }}>
                            ${calculatePassengerFoodTotal(passenger.id)}
                          </span>
                        </div>
                        {hasItems && (
                          <div className="mt-2 text-sm text-gray-600">
                            {foodIds.map((foodId, idx) => {
                              const food = hotelFoodMenu.find(f => f.id === foodId);
                              return food ? (
                                <span key={foodId}>
                                  {food.name}{idx < foodIds.length - 1 ? ', ' : ''}
                                </span>
                              ) : null;
                            })}
                          </div>
                        )}
                        {!hasItems && !skipHotelFood && (
                          <p className="mt-1 text-sm text-gray-400">No items selected</p>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="border-t mt-4 pt-4 flex justify-between items-center">
                  <span className="font-semibold">Food Total</span>
                  <span className="text-xl font-bold" style={{ color: '#FFB703' }}>
                    {skipHotelFood ? 'Skipped' : `$${calculateFoodTotal()}`}
                  </span>
                </div>
              </motion.div>
            </div>
          )}

          {/* Billing Summary */}
          {selectedHotel && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 shadow-lg mt-8"
            >
              <h3 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                Booking Summary
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-gray-700">Hotel (1 night × {passengers.length} passengers)</span>
                  <span className="font-semibold">
                    ${(hotels.find((h) => h.id === selectedHotel)?.price || 0) * passengers.length}
                  </span>
                </div>
                {!skipHotelFood && calculateFoodTotal() > 0 && (
                  <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                    <span className="text-gray-700">Hotel Food (all passengers)</span>
                    <span className="font-semibold">${calculateFoodTotal()}</span>
                  </div>
                )}
                {skipHotelFood && (
                  <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                    <span className="text-gray-700">Hotel Food</span>
                    <span className="text-sm" style={{ color: '#00C2FF' }}>Skipped</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2">
                  <span className="text-lg font-bold" style={{ fontFamily: 'Montserrat' }}>Total</span>
                  <span className="text-2xl font-bold" style={{ color: '#FFB703' }}>
                    ${calculateGrandTotal()}
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Continue Button */}
          <motion.button
            onClick={handleContinue}
            disabled={!selectedHotel}
            className="w-full mt-8 py-4 rounded-xl font-semibold text-white shadow-lg text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
            whileHover={{ scale: selectedHotel ? 1.02 : 1 }}
            whileTap={{ scale: selectedHotel ? 0.98 : 1 }}
          >
            Continue to Payment
          </motion.button>

          <button
            onClick={() => {
              if (updateBookingData) {
                updateBookingData({
                  hotelSelection: undefined,
                  hotelFoodSelections: []
                });
              }
              onNavigate('payment');
            }}
            className="w-full mt-4 py-4 rounded-xl font-semibold border-2 transition-colors"
            style={{ borderColor: '#0B3D91', color: '#0B3D91' }}
          >
            Skip Hotel Booking
          </button>
        </motion.div>
      </div>
    </div>
  );
}