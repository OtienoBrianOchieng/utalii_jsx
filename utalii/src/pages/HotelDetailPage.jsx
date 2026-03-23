import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { hotelsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingForm from '../components/BookingForm';
import ReviewForm from '../components/ReviewForm';
import MapView from '../components/MapView';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import { 
  FaStar, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaEnvelope, 
  FaGlobe,
  FaWifi,
  FaSwimmer,
  FaUtensils,
  FaParking,
  FaDumbbell,
  FaSpa,
  FaConciergeBell,
  FaUmbrellaBeach,
  FaBriefcase,
  FaChild,
  FaCocktail,
  FaArrowLeft, 
  FaBed, 
  FaUsers,
  FaRulerCombined,
  FaSnowflake,
  FaTv,
  FaShuttleVan,
  FaWineBottle,      // ✅ For minibar
  FaShieldAlt,       // ✅ For safe
  FaDoorOpen,        // ✅ For balcony
  FaMugHot           // ✅ For coffee maker
} from 'react-icons/fa';
import { GiKenya } from 'react-icons/gi';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import toast from 'react-hot-toast';

const HotelDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  useEffect(() => {
    fetchHotel();
  }, [id]);

  const fetchHotel = async () => {
    try {
      const response = await hotelsAPI.getOne(id);
      setHotel(response.data);
      setSelectedImage(response.data.images?.[0]?.url || null);
    } catch (error) {
      console.error('Error fetching hotel:', error);
      toast.error('Failed to load hotel details');
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    if (!checkIn || !checkOut) {
      toast.error('Please select check-in and check-out dates');
      return;
    }

    try {
      const response = await hotelsAPI.checkAvailability(id, checkIn, checkOut);
      setAvailableRooms(response.data);
    } catch (error) {
      toast.error('Failed to check availability');
    }
  };

  const getAmenityIcon = (amenityName) => {
    const icons = {
      'Free WiFi': <FaWifi className="text-primary-600" />,
      'Swimming Pool': <FaSwimmer className="text-primary-600" />,
      'Restaurant': <FaUtensils className="text-primary-600" />,
      'Bar': <FaCocktail className="text-primary-600" />,
      'Spa': <FaSpa className="text-primary-600" />,
      'Gym': <FaDumbbell className="text-primary-600" />,
      'Free Parking': <FaParking className="text-primary-600" />,
      'Airport Shuttle': <FaShuttleVan className="text-primary-600" />,
      'Room Service': <FaConciergeBell className="text-primary-600" />,
      'Beach Access': <FaUmbrellaBeach className="text-primary-600" />,
      'Business Center': <FaBriefcase className="text-primary-600" />,
      'Kids Club': <FaChild className="text-primary-600" />
    };
    return icons[amenityName] || <FaConciergeBell className="text-primary-600" />;
  };

  // Helper function to get room amenity icon - ALL ICONS VERIFIED TO EXIST
  const getRoomAmenityIcon = (amenity, available) => {
    if (!available) return null;
    
    const icons = {
      wifi: <FaWifi className="text-primary-600" title="Free WiFi" />,
      ac: <FaSnowflake className="text-primary-600" title="Air Conditioning" />,
      tv: <FaTv className="text-primary-600" title="TV" />,
      minibar: <FaWineBottle className="text-primary-600" title="Minibar" />,
      safe: <FaShieldAlt className="text-primary-600" title="In-room Safe" />,
      balcony: <FaDoorOpen className="text-primary-600" title="Balcony" />,
      coffee: <FaMugHot className="text-primary-600" title="Coffee Maker" />
    };
    return icons[amenity] || null;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Hotel Not Found</h2>
          <p className="text-gray-600 mb-4">The hotel you're looking for doesn't exist.</p>
          <Link to="/destinations" className="btn-primary">
            Browse Destinations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Hero Section with Image Gallery */}
      <section className="relative h-[500px] bg-gray-900">
        <Swiper
          navigation
          pagination={{ clickable: true }}
          modules={[Navigation, Pagination]}
          className="h-full"
        >
          {hotel.images?.map((image) => (
            <SwiperSlide key={image.id}>
              <div className="relative h-full">
                <img
                  src={image.url}
                  alt={hotel.name}
                  className="w-full h-full object-cover"
                />
                {image.caption && (
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-4">
                    <p className="text-sm">{image.caption}</p>
                  </div>
                )}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-8">
          <div className="container-custom">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              {hotel.name}
            </h1>
            <div className="flex items-center text-white space-x-4">
              <span className="badge bg-primary-600 text-white">{hotel.price_range}</span>
              {hotel.rating > 0 && (
                <div className="flex items-center">
                  <FaStar className="text-yellow-400 mr-1" />
                  <span>{hotel.rating.toFixed(1)} ({hotel.reviews?.length || 0} reviews)</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <section className="border-b sticky top-16 bg-white z-40">
        <div className="container-custom">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('rooms')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'rooms'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Rooms ({hotel.rooms?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('dining')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dining'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Dining
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'reviews'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Reviews ({hotel.reviews?.length || 0})
            </button>
          </nav>
        </div>
      </section>

      {/* Content */}
      <section className="py-8">
        <div className="container-custom">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Description */}
                <div className="bg-white p-6 rounded-lg shadow-sm">
                  <h2 className="text-2xl font-semibold mb-4">About {hotel.name}</h2>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {hotel.description}
                  </p>
                </div>

                {/* Amenities */}
                {hotel.amenities?.length > 0 && (
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h2 className="text-2xl font-semibold mb-4">Hotel Amenities</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {hotel.amenities.map((amenity, index) => (
                        <div key={index} className="flex items-center space-x-3 text-gray-700">
                          <span className="text-primary-600 text-xl">
                            {getAmenityIcon(amenity.name)}
                          </span>
                          <span>{amenity.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Contact Info */}
                <div className="bg-white p-6 rounded-lg shadow-sm">
                  <h3 className="font-semibold text-lg mb-4">Contact Information</h3>
                  <div className="space-y-3">
                    {hotel.address && (
                      <div className="flex items-start">
                        <FaMapMarkerAlt className="text-primary-600 mt-1 mr-3 flex-shrink-0" />
                        <div>
                          <span className="text-sm text-gray-500 block">Address</span>
                          <span className="font-medium">{hotel.address}</span>
                        </div>
                      </div>
                    )}
                    
                    {hotel.phone && (
                      <div className="flex items-start">
                        <FaPhone className="text-primary-600 mt-1 mr-3 flex-shrink-0" />
                        <div>
                          <span className="text-sm text-gray-500 block">Phone</span>
                          <a href={`tel:${hotel.phone}`} className="font-medium hover:text-primary-600">
                            {hotel.phone}
                          </a>
                        </div>
                      </div>
                    )}

                    {hotel.email && (
                      <div className="flex items-start">
                        <FaEnvelope className="text-primary-600 mt-1 mr-3 flex-shrink-0" />
                        <div>
                          <span className="text-sm text-gray-500 block">Email</span>
                          <a href={`mailto:${hotel.email}`} className="font-medium hover:text-primary-600">
                            {hotel.email}
                          </a>
                        </div>
                      </div>
                    )}

                    {hotel.website && (
                      <div className="flex items-start">
                        <FaGlobe className="text-primary-600 mt-1 mr-3 flex-shrink-0" />
                        <div>
                          <span className="text-sm text-gray-500 block">Website</span>
                          <a
                            href={hotel.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-600 hover:underline font-medium"
                          >
                            Visit Website
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Check-in/out Info */}
                <div className="bg-white p-6 rounded-lg shadow-sm">
                  <h3 className="font-semibold text-lg mb-4">Check-in / Check-out</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-500 block">Check-in</span>
                      <span className="font-medium text-lg">{hotel.check_in_time || '2:00 PM'}</span>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500 block">Check-out</span>
                      <span className="font-medium text-lg">{hotel.check_out_time || '11:00 AM'}</span>
                    </div>
                  </div>
                </div>

                {/* Map */}
                {hotel.latitude && hotel.longitude && (
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="font-semibold text-lg mb-3">Location</h3>
                    <div className="h-48 rounded-lg overflow-hidden">
                      <MapView
                        destinations={[{
                          id: hotel.id,
                          name: hotel.name,
                          latitude: hotel.latitude,
                          longitude: hotel.longitude
                        }]}
                        center={[hotel.latitude, hotel.longitude]}
                        zoom={15}
                        height="100%"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'rooms' && (
            <div className="space-y-6">
              {/* Availability Checker */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h2 className="text-2xl font-semibold mb-4">Check Availability</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Check-in Date
                    </label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Check-out Date
                    </label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      min={checkIn || new Date().toISOString().split('T')[0]}
                      className="input-field"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={checkAvailability}
                      className="btn-primary w-full"
                    >
                      Check Availability
                    </button>
                  </div>
                </div>
              </div>

              {/* Rooms List */}
              <div className="space-y-4">
                {(availableRooms.length > 0 ? availableRooms : hotel.rooms)?.map((room) => (
                  <div key={room.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="flex flex-col md:flex-row">
                      {/* Room Image */}
                      <div className="md:w-64 h-48 md:h-auto">
                        {room.primary_image ? (
                          <img
                            src={room.primary_image.url}
                            alt={room.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <FaBed className="text-gray-400 text-4xl" />
                          </div>
                        )}
                      </div>

                      {/* Room Details */}
                      <div className="flex-1 p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-semibold mb-1">{room.name}</h3>
                            <p className="text-sm text-gray-500">{room.room_type}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-primary-600">
                              {room.currency} {room.price_per_night.toLocaleString()}
                            </div>
                            <p className="text-sm text-gray-500">per night</p>
                          </div>
                        </div>

                        <p className="text-gray-600 mb-4">{room.description}</p>

                        {/* Room Features */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <FaUsers className="text-primary-600" />
                            <span>Max {room.max_occupancy} guests</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <FaBed className="text-primary-600" />
                            <span>{room.bed_type}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <FaRulerCombined className="text-primary-600" />
                            <span>{room.size_sqm} m²</span>
                          </div>
                        </div>

                        {/* Room Amenities */}
                        <div className="flex flex-wrap gap-3 mb-4">
                          {room.amenities?.wifi && getRoomAmenityIcon('wifi', true)}
                          {room.amenities?.ac && getRoomAmenityIcon('ac', true)}
                          {room.amenities?.tv && getRoomAmenityIcon('tv', true)}
                          {room.amenities?.minibar && getRoomAmenityIcon('minibar', true)}
                          {room.amenities?.safe && getRoomAmenityIcon('safe', true)}
                          {room.amenities?.balcony && getRoomAmenityIcon('balcony', true)}
                          {room.amenities?.coffee && getRoomAmenityIcon('coffee', true)}
                        </div>

                        {/* Availability Status */}
                        {availableRooms.length > 0 && (
                          <div className="mb-4">
                            {room.available ? (
                              <span className="badge badge-success">Available</span>
                            ) : (
                              <span className="badge badge-danger">Not Available</span>
                            )}
                          </div>
                        )}

                        {/* Book Button */}
                        {room.available !== false && (
                          <button
                            onClick={() => {
                              setSelectedRoom(room);
                              setShowBookingForm(true);
                            }}
                            className="btn-primary"
                          >
                            Book Now
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Booking Form Modal */}
              {showBookingForm && selectedRoom && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                  <div className="flex items-center justify-center min-h-screen px-4">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setShowBookingForm(false)} />
                    <div className="relative bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold">Book {selectedRoom.name}</h3>
                        <button
                          onClick={() => setShowBookingForm(false)}
                          className="text-gray-400 hover:text-gray-500"
                        >
                          <FaArrowLeft />
                        </button>
                      </div>
                      <BookingForm
                        type="hotel"
                        itemId={hotel.id}
                        itemDetails={{
                          room_id: selectedRoom.id,
                          price_per_night: selectedRoom.price_per_night,
                          max_occupancy: selectedRoom.max_occupancy
                        }}
                        onSuccess={() => setShowBookingForm(false)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'dining' && (
            <div className="space-y-6">
              {hotel.restaurant_menus?.length > 0 ? (
                hotel.restaurant_menus.map((menu) => (
                  <div key={menu.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="bg-primary-50 p-6">
                      <h3 className="text-2xl font-semibold mb-2">{menu.restaurant_name}</h3>
                      <p className="text-gray-600 mb-2">{menu.description}</p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <span className="badge badge-primary">{menu.cuisine_type}</span>
                        <span className="text-gray-500">🕒 {menu.opening_hours}</span>
                        <span className="text-gray-500">👔 {menu.dress_code}</span>
                        {menu.reservation_required && (
                          <span className="badge badge-warning">Reservation Required</span>
                        )}
                      </div>
                    </div>

                    <div className="p-6">
                      {menu.menu_categories?.map((category) => (
                        <div key={category.id} className="mb-8 last:mb-0">
                          <h4 className="text-xl font-semibold mb-4">{category.name}</h4>
                          {category.description && (
                            <p className="text-gray-500 text-sm mb-4">{category.description}</p>
                          )}
                          <div className="space-y-4">
                            {category.menu_items?.map((item) => (
                              <div key={item.id} className="flex justify-between items-start border-b pb-4">
                                <div className="flex-1 pr-4">
                                  <div className="flex items-center flex-wrap gap-2">
                                    <span className="font-medium">{item.name}</span>
                                    {item.is_special && (
                                      <span className="badge bg-yellow-100 text-yellow-800">
                                        Chef's Special
                                      </span>
                                    )}
                                    {item.spicy_level > 0 && (
                                      <span className="text-red-500 text-sm">
                                        {'🌶️'.repeat(item.spicy_level)}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                                  {item.dietary_info?.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-2">
                                      {item.dietary_info.map((info, idx) => (
                                        <span key={idx} className="badge bg-green-100 text-green-800">
                                          {info}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                <span className="font-semibold text-lg whitespace-nowrap">
                                  {item.currency} {item.price.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-white rounded-lg">
                  <FaUtensils className="text-6xl text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl text-gray-600 mb-2">Dining information coming soon</h3>
                  <p className="text-gray-500">Check back later for restaurant menus</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Review Form */}
              <div className="lg:col-span-1">
                <ReviewForm
                  type="hotel"
                  itemId={id}
                  onSubmit={async (reviewData) => {
                    try {
                      await hotelsAPI.addReview(id, reviewData);
                      toast.success('Review submitted successfully!');
                      fetchHotel();
                    } catch (error) {
                      toast.error(error.response?.data?.error || 'Failed to submit review');
                    }
                  }}
                />
              </div>

              {/* Reviews List */}
              <div className="lg:col-span-2">
                <h2 className="text-2xl font-semibold mb-6">Guest Reviews</h2>
                {hotel.reviews?.length > 0 ? (
                  <div className="space-y-4">
                    {hotel.reviews.map(review => (
                      <div key={review.id} className="bg-white p-6 rounded-lg shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-medium text-lg">{review.user_name}</span>
                          <span className="text-sm text-gray-500">{review.stay_date}</span>
                        </div>

                        {/* Overall Rating */}
                        <div className="flex items-center mb-4">
                          <div className="flex items-center mr-4">
                            {[...Array(5)].map((_, i) => (
                              <FaStar
                                key={i}
                                className={`${
                                  i < Math.floor(review.rating) ? 'text-yellow-400' : 'text-gray-300'
                                } w-5 h-5`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">Overall: {review.rating}/5</span>
                        </div>

                        {/* Category Ratings */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <span className="text-xs text-gray-500 block">Cleanliness</span>
                            <span className="font-medium">{review.room_cleanliness}/5</span>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500 block">Service</span>
                            <span className="font-medium">{review.service_rating}/5</span>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500 block">Value</span>
                            <span className="font-medium">{review.value_rating}/5</span>
                          </div>
                          <div>
                            <span className="text-xs text-gray-500 block">Location</span>
                            <span className="font-medium">{review.location_rating}/5</span>
                          </div>
                        </div>

                        <p className="text-gray-700 mb-3">{review.comment}</p>
                        <p className="text-xs text-gray-400">
                          Reviewed on {new Date(review.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-lg">
                    <p className="text-gray-500">No reviews yet. Be the first to share your experience!</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HotelDetailPage;