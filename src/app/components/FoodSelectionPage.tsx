import { useState } from 'react';
import { Plane, ArrowLeft, Plus, Minus, ShoppingCart, User, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import type { BookingData, PassengerInfo } from '../App';

import type { PageType } from '../App';
interface FoodSelectionPageProps {
  onNavigate: (page: PageType, data?: any) => void;
  flightData: any;
  bookingData: BookingData;
  updateBookingData: (data: Partial<BookingData>) => void;
  flightLeg: number;
}

interface MealItem {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
}

const meals: MealItem[] = [
  {
    id: 1,
    name: 'Grilled Chicken',
    description: 'Tender grilled chicken with seasonal vegetables and rice',
    price: 18,
    image: 'https://images.unsplash.com/photo-1626201853398-7cba6a8ebd7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJsaW5lJTIwbWVhbCUyMGZvb2QlMjB0cmF5fGVufDF8fHx8MTc3MjcxMDUzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'Main Course',
  },
  {
    id: 2,
    name: 'Beef Tenderloin',
    description: 'Premium beef with mashed potatoes and gravy',
    price: 25,
    image: 'https://images.unsplash.com/photo-1626201853398-7cba6a8ebd7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJsaW5lJTIwbWVhbCUyMGZvb2QlMjB0cmF5fGVufDF8fHx8MTc3MjcxMDUzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'Main Course',
  },
  {
    id: 3,
    name: 'Salmon Fillet',
    description: 'Pan-seared salmon with asparagus and lemon butter',
    price: 22,
    image: 'https://images.unsplash.com/photo-1626201853398-7cba6a8ebd7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJsaW5lJTIwbWVhbCUyMGZvb2QlMjB0cmF5fGVufDF8fHx8MTc3MjcxMDUzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'Main Course',
  },
  {
    id: 4,
    name: 'Vegetarian Pasta',
    description: 'Fresh pasta with tomato sauce and vegetables',
    price: 15,
    image: 'https://images.unsplash.com/photo-1626201853398-7cba6a8ebd7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJsaW5lJTIwbWVhbCUyMGZvb2QlMjB0cmF5fGVufDF8fHx8MTc3MjcxMDUzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'Main Course',
  },
  {
    id: 5,
    name: 'Caesar Salad',
    description: 'Crisp romaine with parmesan and croutons',
    price: 10,
    image: 'https://images.unsplash.com/photo-1626201853398-7cba6a8ebd7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJsaW5lJTIwbWVhbCUyMGZvb2QlMjB0cmF5fGVufDF8fHx8MTc3MjcxMDUzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'Appetizer',
  },
  {
    id: 6,
    name: 'Chocolate Cake',
    description: 'Rich chocolate cake with vanilla ice cream',
    price: 8,
    image: 'https://images.unsplash.com/photo-1626201853398-7cba6a8ebd7f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJsaW5lJTIwbWVhbCUyMGZvb2QlMjB0cmF5fGVufDF8fHx8MTc3MjcxMDUzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    category: 'Dessert',
  },
];

export function FoodSelectionPage({ onNavigate, flightData, bookingData, updateBookingData, flightLeg }: FoodSelectionPageProps) {
  const passengerCount = bookingData.passengerCount || 1;
  const [currentPassengerIndex, setCurrentPassengerIndex] = useState(0);
  const [passengers, setPassengers] = useState<PassengerInfo[]>(bookingData.passengers);
  
  // Cart per passenger: { passengerId: { mealId: quantity } }
  const [passengerCarts, setPassengerCarts] = useState<Record<number, Record<number, number>>>(() => {
    const carts: Record<number, Record<number, number>> = {};
    passengers.forEach(p => {
      carts[p.id] = {};
      if (p.flightFood) {
        p.flightFood.forEach(f => {
          carts[p.id][f.id] = 1;
        });
      }
    });
    return carts;
  });

  const currentPassenger = passengers[currentPassengerIndex];
  const currentCart = passengerCarts[currentPassenger.id] || {};

  const addToCart = (mealId: number) => {
    setPassengerCarts(prev => ({
      ...prev,
      [currentPassenger.id]: {
        ...(prev[currentPassenger.id] || {}),
        [mealId]: ((prev[currentPassenger.id] || {})[mealId] || 0) + 1,
      }
    }));
  };

  const removeFromCart = (mealId: number) => {
    setPassengerCarts(prev => {
      const currentItems = prev[currentPassenger.id] || {};
      const newItems = { ...currentItems };
      if (newItems[mealId] > 1) {
        newItems[mealId]--;
      } else {
        delete newItems[mealId];
      }
      return {
        ...prev,
        [currentPassenger.id]: newItems
      };
    });
  };

  const getPassengerTotalCost = (passengerId: number) => {
    const cart = passengerCarts[passengerId] || {};
    return Object.entries(cart).reduce((total, [mealId, quantity]) => {
      const meal = meals.find(m => m.id === parseInt(mealId));
      return total + (meal ? meal.price * (typeof quantity === 'number' ? quantity : Number(quantity)) : 0);
    }, 0);
  };

  const getAllPassengersTotalCost = () => {
    return passengers.reduce((total, p) => total + getPassengerTotalCost(p.id), 0);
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
    // Save food selections to booking data
    const foodSelections = passengers.map(p => ({
      passengerId: p.id,
      items: Object.entries(passengerCarts[p.id] || {}).map(([mealId, quantity]) => {
        const meal = meals.find(m => m.id === parseInt(mealId));
        return {
          mealId: parseInt(mealId),
          mealName: meal?.name || '',
          quantity,
          price: meal?.price || 0
        };
      }),
      total: getPassengerTotalCost(p.id)
    }));
    
    updateBookingData({
      foodSelections,
      totalAmount: (bookingData?.totalAmount || 0) + getAllPassengersTotalCost()
    });
    
    // Check if flight has standby hotels enabled
    const hasStandbyHotels = bookingData?.flightData?.standby_hotels === 1 || bookingData?.flightData?.standby_hotels === true;
    
    if (hasStandbyHotels) {
      onNavigate('layover-hotel');
    } else {
      // Skip hotel selection and go directly to payment
      onNavigate('payment', { passengers });
    }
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
              onClick={() => onNavigate('seat-selection')}
              className="flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Seats</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Passenger Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            {passengers.map((passenger, index) => (
              <div key={passenger.id} className="flex items-center">
                <motion.button
                  onClick={() => setCurrentPassengerIndex(index)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all ${
                    index === currentPassengerIndex
                      ? 'bg-gradient-to-r from-sky-400 to-primary text-white shadow-lg'
                      : Object.keys(passengerCarts[passenger.id] || {}).length > 0
                      ? 'bg-green-100 text-green-700 border-2 border-green-400'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {Object.keys(passengerCarts[passenger.id] || {}).length > 0 && index !== currentPassengerIndex ? (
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
            Selecting meals for <span className="font-semibold" style={{ color: '#0B3D91' }}>
              {currentPassenger.firstName || `Passenger ${currentPassengerIndex + 1}`} {currentPassenger.lastName || ''}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Meals Grid */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPassengerIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Montserrat', color: '#0B3D91' }}>
                  Select Meals for {currentPassenger.firstName || `Passenger ${currentPassengerIndex + 1}`}
                </h1>
                <p className="text-gray-600 mb-8">Pre-order in-flight dining experience</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {meals.map((meal, index) => (
                    <motion.div
                      key={meal.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                    >
                      <div className="h-48 overflow-hidden bg-gray-200">
                        <ImageWithFallback
                          src={meal.image}
                          alt={meal.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#00C2FF20', color: '#0B3D91' }}>
                              {meal.category}
                            </span>
                            <h3 className="text-xl font-semibold mt-2" style={{ fontFamily: 'Montserrat' }}>
                              {meal.name}
                            </h3>
                          </div>
                          <p className="text-xl font-bold" style={{ color: '#FFB703' }}>
                            ${meal.price}
                          </p>
                        </div>
                        <p className="text-gray-600 text-sm mb-4">{meal.description}</p>
                        
                        {currentCart[meal.id] ? (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <motion.button
                                onClick={() => removeFromCart(meal.id)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                                style={{ backgroundColor: '#0B3D91' }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                              >
                                <Minus className="w-4 h-4" />
                              </motion.button>
                              <span className="font-semibold text-lg">{currentCart[meal.id]}</span>
                              <motion.button
                                onClick={() => addToCart(meal.id)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                                style={{ backgroundColor: '#00C2FF' }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                              >
                                <Plus className="w-4 h-4" />
                              </motion.button>
                            </div>
                            <span className="font-semibold" style={{ color: '#0B3D91' }}>
                              ${meal.price * currentCart[meal.id]}
                            </span>
                          </div>
                        ) : (
                          <motion.button
                            onClick={() => addToCart(meal.id)}
                            className="w-full py-2.5 rounded-xl font-semibold text-white flex items-center justify-center space-x-2"
                            style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <Plus className="w-5 h-5" />
                            <span>Add to Order</span>
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  ))}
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
                      <span>Continue to Hotel Selection</span>
                      <ChevronRight className="w-5 h-5" />
                    </motion.button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl p-6 shadow-lg sticky top-8"
            >
              <div className="flex items-center space-x-2 mb-6">
                <ShoppingCart className="w-6 h-6" style={{ color: '#0B3D91' }} />
                <h2 className="text-xl font-semibold" style={{ fontFamily: 'Montserrat' }}>All Passengers' Orders</h2>
              </div>

              {/* Per Passenger Summary */}
              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                {passengers.map((passenger, pIndex) => {
                  const cart = passengerCarts[passenger.id] || {};
                  const hasItems = Object.keys(cart).length > 0;
                  
                  return (
                    <div
                      key={passenger.id}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        pIndex === currentPassengerIndex
                          ? 'border-sky-400 bg-sky-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2 mb-2">
                        <User className="w-4 h-4" style={{ color: '#0B3D91' }} />
                        <h4 className="font-semibold" style={{ color: '#0B3D91' }}>
                          {passenger.firstName || `Passenger ${pIndex + 1}`}
                        </h4>
                        {hasItems && pIndex !== currentPassengerIndex && (
                          <Check className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                      
                      {hasItems ? (
                        <div className="space-y-2">
                          {Object.entries(cart).map(([mealId, quantity]) => {
                            const meal = meals.find(m => m.id === parseInt(mealId));
                            if (!meal) return null;
                            return (
                              <div key={mealId} className="flex justify-between text-sm">
                                <span className="text-gray-600">{meal.name} x{quantity}</span>
                                <span className="font-medium">${meal.price * quantity}</span>
                              </div>
                            );
                          })}
                          <div className="border-t pt-2 mt-2 flex justify-between">
                            <span className="font-medium">Subtotal</span>
                            <span className="font-semibold" style={{ color: '#0B3D91' }}>
                              ${getPassengerTotalCost(passenger.id)}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400">No items selected</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Grand Total */}
              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="flex justify-between items-center text-lg">
                  <span className="font-semibold">Grand Total</span>
                  <span className="font-bold text-2xl" style={{ color: '#FFB703' }}>
                    ${getAllPassengersTotalCost()}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">For all {passengers.length} passengers</p>
              </div>

              <motion.button
                onClick={handleContinue}
                className="w-full py-3.5 rounded-xl font-semibold text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Continue to Hotel Selection
              </motion.button>

              <button
                onClick={() => {
                  updateBookingData({
                    foodSelections: [],
                    totalAmount: bookingData?.totalAmount || 0
                  });
                  onNavigate('layover-hotel');
                }}
                className="w-full mt-3 py-3.5 rounded-xl font-semibold border-2 transition-colors"
                style={{ borderColor: '#0B3D91', color: '#0B3D91' }}
              >
                Skip Food Selection
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
