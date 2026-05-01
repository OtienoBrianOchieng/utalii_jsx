import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { destinationsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ReviewForm from '../components/ReviewForm';
import HotelCard from '../components/HotelCard';
import MapView from '../components/MapView';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import { 
  FaStar, FaMapMarkerAlt, FaClock, FaDollarSign, FaGlobe, FaVideo, 
  FaChevronRight, FaInfoCircle, FaBus, FaPhone, FaEnvelope, 
  FaWhatsapp, FaFacebook, FaInstagram, FaTwitter, FaTimes,
  FaUsers, FaArrowRight, FaSearch, FaFilter, FaBuilding, 
  FaCalculator, FaTag, FaPercent, FaGift, FaCalendarAlt,
  FaMoneyBillWave, FaChartLine, FaRoute, FaMapPin, FaCrosshairs
} from 'react-icons/fa';
import { GiKenya } from 'react-icons/gi';
import { MdAccessTime, MdAttachMoney, MdLocationOn, MdVerified } from 'react-icons/md';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const DestinationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, requireAuth } = useAuth();
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Tour Companies State
  const [tourCompanies, setTourCompanies] = useState([]);
  const [originalCompanies, setOriginalCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [budgetFilter, setBudgetFilter] = useState('');
  const [filters, setFilters] = useState({
    service_type: '',
    price_range: '',
    min_rating: '',
    has_discount: false
  });
  const [bookingData, setBookingData] = useState({
    tour_name: '',
    tour_date: '',
    number_of_people: 1,
    special_requests: '',
    contact_name: '',
    contact_email: '',
    contact_phone: ''
  });
  
  // Map and Distance Calculator State
  const [startLocation, setStartLocation] = useState('');
  const [endLocation, setEndLocation] = useState('');
  const [distanceKm, setDistanceKm] = useState(0);
  const [calculatingDistance, setCalculatingDistance] = useState(false);
  const [startSuggestions, setStartSuggestions] = useState([]);
  const [endSuggestions, setEndSuggestions] = useState([]);
  const [showStartSuggestions, setShowStartSuggestions] = useState(false);
  const [showEndSuggestions, setShowEndSuggestions] = useState(false);
  const [mapCenter, setMapCenter] = useState([-1.2864, 36.8172]);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [showRouteMap, setShowRouteMap] = useState(false);
  
  // Calculator state
  const [calculatorInputs, setCalculatorInputs] = useState({
    numberOfPeople: 1,
    numberOfDays: 1
  });
  const [calculatedPrice, setCalculatedPrice] = useState(0);
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const [priceBreakdown, setPriceBreakdown] = useState({
    basePrice: 0,
    perPersonPrice: 0,
    distancePrice: 0,
    discountAmount: 0,
    discountPercentage: 0,
    finalPrice: 0
  });

  const serviceTypes = ['Safari', 'Beach', 'Cultural', 'Adventure', 'Mountain', 'City Tour', 'Wildlife', 'Hiking'];
  const priceRanges = ['Budget', 'Mid-range', 'Luxury'];

  // Kenyan cities for autocomplete
  const kenyanCities = [
    'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika', 'Malindi', 'Kitale',
    'Kakamega', 'Kisii', 'Meru', 'Nyeri', 'Machakos', 'Kitui', 'Garissa', 'Wajir',
    'Mandera', 'Marsabit', 'Turkana', 'West Pokot', 'Samburu', 'Trans Nzoia', 'Uasin Gishu',
    'Elgeyo-Marakwet', 'Nandi', 'Baringo', 'Laikipia', 'Narok', 'Kajiado', 'Kericho',
    'Bomet', 'Siaya', 'Busia', 'Homa Bay', 'Migori', 'Nyamira', 'Vihiga', 'Bungoma',
    'Maasai Mara', 'Amboseli', 'Tsavo East', 'Tsavo West', 'Lake Nakuru', 'Naivasha',
    'Aberdare', 'Mount Kenya', 'Lamu', 'Diani Beach', 'Watamu', 'Kilifi'
  ];

  useEffect(() => {
    fetchDestination();
  }, [id]);

  useEffect(() => {
    if (activeTab === 'tour-companies') {
      fetchTourCompanies();
    }
  }, [activeTab]);

  useEffect(() => {
    applyBudgetFilter();
  }, [budgetFilter, originalCompanies]);

  useEffect(() => {
    if (selectedCompany) {
      calculatePrice();
    }
  }, [calculatorInputs, selectedCompany, distanceKm]);

  const fetchDestination = async () => {
    try {
      const response = await destinationsAPI.getOne(id);
      setDestination(response.data);
      setSelectedImage(response.data.images?.[0]?.url || null);
    } catch (error) {
      console.error('Error fetching destination:', error);
      toast.error('Failed to load destination details');
    } finally {
      setLoading(false);
    }
  };

  const fetchTourCompanies = async () => {
    setLoadingCompanies(true);
    try {
      const params = new URLSearchParams();
      if (filters.service_type) params.append('service_type', filters.service_type);
      if (filters.price_range) params.append('price_range', filters.price_range);
      if (filters.min_rating) params.append('min_rating', filters.min_rating);
      if (searchTerm) params.append('search', searchTerm);
      
      let url = `/tour-companies/?${params.toString()}`;
      const response = await axios.get(`${API_BASE_URL}${url}`);
      
      let companies = response.data;
      if (filters.has_discount) {
        companies = companies.filter(c => c.active_discounts && c.active_discounts.length > 0);
      }
      
      setTourCompanies(companies);
      setOriginalCompanies(companies);
    } catch (error) {
      console.error('Error fetching tour companies:', error);
      toast.error('Failed to load tour companies');
    } finally {
      setLoadingCompanies(false);
    }
  };

  const applyBudgetFilter = () => {
    if (!budgetFilter || budgetFilter === '') {
      setTourCompanies(originalCompanies);
      return;
    }
    
    const budget = parseInt(budgetFilter);
    const filtered = originalCompanies.filter(company => {
      return company.min_price <= budget;
    });
    setTourCompanies(filtered);
  };

  // Geocoding and Distance Calculation Functions
  const searchLocation = async (query, setSuggestions) => {
    if (!query || query.length < 2) {
      setSuggestions([]);
      return;
    }
    
    const filtered = kenyanCities.filter(city => 
      city.toLowerCase().includes(query.toLowerCase())
    );
    setSuggestions(filtered.slice(0, 5));
  };

  const handleStartLocationChange = (value) => {
    setStartLocation(value);
    searchLocation(value, setStartSuggestions);
    setShowStartSuggestions(true);
  };

  const handleEndLocationChange = (value) => {
    setEndLocation(value);
    searchLocation(value, setEndSuggestions);
    setShowEndSuggestions(true);
  };

  const selectStartLocation = (location) => {
    setStartLocation(location);
    setShowStartSuggestions(false);
    calculateDistanceBetweenLocations(location, endLocation);
  };

  const selectEndLocation = (location) => {
    setEndLocation(location);
    setShowEndSuggestions(false);
    calculateDistanceBetweenLocations(startLocation, location);
  };

  const calculateDistanceBetweenLocations = async (start, end) => {
    if (!start || !end) return;
    
    setCalculatingDistance(true);
    try {
      // Using OpenStreetMap Nominatim for geocoding
      const geocodeUrl = (location) => `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location + ', Kenya')}&format=json&limit=1`;
      
      const [startRes, endRes] = await Promise.all([
        axios.get(geocodeUrl(start)),
        axios.get(geocodeUrl(end))
      ]);
      
      if (startRes.data.length > 0 && endRes.data.length > 0) {
        const startCoords = { lat: parseFloat(startRes.data[0].lat), lon: parseFloat(startRes.data[0].lon) };
        const endCoords = { lat: parseFloat(endRes.data[0].lat), lon: parseFloat(endRes.data[0].lon) };
        
        // Calculate distance using Haversine formula
        const R = 6371; // Earth's radius in km
        const dLat = (endCoords.lat - startCoords.lat) * Math.PI / 180;
        const dLon = (endCoords.lon - startCoords.lon) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(startCoords.lat * Math.PI / 180) * Math.cos(endCoords.lat * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        setDistanceKm(Math.round(distance));
        setMapCenter([(startCoords.lat + endCoords.lat) / 2, (startCoords.lon + endCoords.lon) / 2]);
        setRouteCoordinates([[startCoords.lat, startCoords.lon], [endCoords.lat, endCoords.lon]]);
        setShowRouteMap(true);
        
        toast.success(`Distance calculated: ${Math.round(distance)} km`);
      }
    } catch (error) {
      console.error('Error calculating distance:', error);
      toast.error('Could not calculate distance. Please try again.');
    } finally {
      setCalculatingDistance(false);
    }
  };

  const calculatePrice = () => {
    if (!selectedCompany) return;
    
    const basePricePerPerson = selectedCompany.min_price || 100;
    const currency = selectedCompany.currency || 'KES';
    
    // Base calculation
    let total = basePricePerPerson * calculatorInputs.numberOfPeople;
    let perPersonPrice = basePricePerPerson;
    let distancePrice = 0;
    
    // Distance-based pricing
    if (distanceKm > 0) {
      distancePrice = distanceKm * 30; // $30 per km estimation
      total += distancePrice;
    }
    
    // Daily rate adjustment
    if (calculatorInputs.numberOfDays > 1) {
      const dailyRate = basePricePerPerson * 0.8; // 20% discount for multi-day
      total = (dailyRate * calculatorInputs.numberOfPeople * calculatorInputs.numberOfDays) + distancePrice;
    }
    
    // Check for active discounts
    let discountAmount = 0;
    let discountPercentage = 0;
    let finalPrice = total;
    let bestDiscount = null;
    
    if (selectedCompany.active_discounts && selectedCompany.active_discounts.length > 0) {
      for (const discount of selectedCompany.active_discounts) {
        if (discount.is_valid !== false) {
          let discountedTotal = total;
          let currentDiscountAmount = 0;
          
          if (discount.discount_type === 'percentage') {
            currentDiscountAmount = total * (discount.percentage_off / 100);
            if (discount.max_discount_amount && currentDiscountAmount > discount.max_discount_amount) {
              currentDiscountAmount = discount.max_discount_amount;
            }
            discountedTotal = total - currentDiscountAmount;
          } else if (discount.discount_type === 'fixed_amount') {
            currentDiscountAmount = discount.fixed_amount_off;
            if (discount.max_discount_amount && currentDiscountAmount > discount.max_discount_amount) {
              currentDiscountAmount = discount.max_discount_amount;
            }
            discountedTotal = total - currentDiscountAmount;
          } else if (discount.discount_type === 'early_bird') {
            currentDiscountAmount = total * (discount.percentage_off / 100);
            discountedTotal = total - currentDiscountAmount;
          } else if (discount.discount_type === 'group') {
            if (calculatorInputs.numberOfPeople >= (discount.min_number_of_people || 5)) {
              currentDiscountAmount = total * (discount.percentage_off / 100);
              discountedTotal = total - currentDiscountAmount;
            }
          }
          
          if (discountedTotal < finalPrice) {
            finalPrice = discountedTotal;
            discountAmount = currentDiscountAmount;
            discountPercentage = discount.percentage_off || 0;
            bestDiscount = discount;
          }
        }
      }
    }
    
    setAppliedDiscount(bestDiscount);
    setCalculatedPrice(finalPrice);
    setPriceBreakdown({
      basePrice: total,
      perPersonPrice: perPersonPrice,
      distancePrice: distancePrice,
      discountAmount: discountAmount,
      discountPercentage: discountPercentage,
      finalPrice: finalPrice
    });
  };

  const handleReviewSubmit = async (reviewData) => {
    try {
      await destinationsAPI.addReview(id, reviewData);
      toast.success('Review submitted successfully!');
      fetchDestination();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit review');
    }
  };

  const handleBookNow = (company) => {
    if (!requireAuth()) return;
    setSelectedCompany(company);
    setBookingData({
      ...bookingData,
      tour_name: company.name,
      contact_name: user?.full_name || '',
      contact_email: user?.email || '',
      contact_phone: user?.phone_number || ''
    });
    setShowBookingModal(true);
  };

  const handleViewDetails = (company) => {
    setSelectedCompany(company);
    setCalculatorInputs({
      numberOfPeople: 1,
      numberOfDays: 1
    });
    setStartLocation('');
    setEndLocation('');
    setDistanceKm(0);
    setShowRouteMap(false);
    setAppliedDiscount(null);
    setShowDetailsModal(true);
  };

  const handleBookingSubmit = async () => {
    if (!bookingData.tour_date) {
      toast.error('Please select a tour date');
      return;
    }
    
    setSubmitting(true);
    try {
      await axios.post(`${API_BASE_URL}/tour-companies/book`, {
        company_id: selectedCompany.id,
        tour_name: bookingData.tour_name,
        tour_date: bookingData.tour_date,
        number_of_people: bookingData.number_of_people,
        price_per_person: selectedCompany.min_price || 100,
        special_requests: bookingData.special_requests,
        contact_name: bookingData.contact_name,
        contact_email: bookingData.contact_email,
        contact_phone: bookingData.contact_phone,
        guest_names: [bookingData.contact_name],
        distance_km: distanceKm,
        start_location: startLocation,
        end_location: endLocation,
        duration_days: calculatorInputs.numberOfDays
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      toast.success('Booking request submitted successfully!');
      setShowBookingModal(false);
      navigate('/my-bookings');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit booking');
    } finally {
      setSubmitting(false);
    }
  };

  const getRatingStars = (rating) => {
    return (
      <div className="flex items-center">
        <FaStar className="text-yellow-400 text-sm" />
        <span className="ml-1 text-sm font-semibold">{rating || 'New'}</span>
        <span className="text-xs text-gray-500 ml-1">/5</span>
      </div>
    );
  };

  const getDiscountBadge = (company) => {
    if (company.active_discounts && company.active_discounts.length > 0) {
      const discount = company.active_discounts[0];
      if (discount.discount_type === 'percentage') {
        return <span className="flex items-center gap-1 bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs"><FaPercent size={10} /> {discount.percentage_off}% OFF</span>;
      } else if (discount.discount_type === 'fixed_amount') {
        return <span className="flex items-center gap-1 bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs"><FaTag size={10} /> {discount.currency} {discount.fixed_amount_off} OFF</span>;
      } else if (discount.discount_type === 'early_bird') {
        return <span className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs"><FaGift size={10} /> Early Bird</span>;
      } else if (discount.discount_type === 'group') {
        return <span className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs"><FaUsers size={10} /> Group Discount</span>;
      }
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Destination Not Found</h2>
          <p className="text-gray-600 mb-4">The destination you're looking for doesn't exist.</p>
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
      <section className="relative h-[450px] bg-gray-900">
        <Swiper
          navigation
          pagination={{ clickable: true }}
          modules={[Navigation, Pagination]}
          className="h-full"
        >
          {destination.images?.map((image) => (
            <SwiperSlide key={image.id}>
              <div className="relative h-full">
                <img
                  src={image.url}
                  alt={destination.name}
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
              {destination.name}
            </h1>
            <div className="flex items-center text-white space-x-4">
              <span className="badge badge-primary">{destination.category}</span>
              <span className="badge bg-white bg-opacity-20 text-white">{destination.region}</span>
              {destination.average_rating && (
                <div className="flex items-center">
                  <FaStar className="text-yellow-400 mr-1" />
                  <span>{destination.average_rating} ({destination.reviews?.length || 0} reviews)</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <section className="border-b sticky top-16 bg-white z-40">
        <div className="container-custom">
          <nav className="flex space-x-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('hotels')}
              className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === 'hotels'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Hotels ({destination.hotels?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('tour-companies')}
              className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === 'tour-companies'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Tour Companies
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === 'reviews'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Reviews ({destination.reviews?.length || 0})
            </button>
          </nav>
        </div>
      </section>

      {/* Content */}
      <section className="py-8">
        <div className="container-custom">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* LEFT SIDE - MAP */}
              <div className="lg:sticky lg:top-24 self-start">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
                  <div className="bg-gradient-to-r from-primary-600 to-primary-500 px-4 py-3">
                    <h3 className="font-semibold text-white flex items-center gap-2">
                      <MdLocationOn className="text-xl" />
                      Location Map
                    </h3>
                    <p className="text-xs text-white/80 mt-0.5">Interactive map showing exact location</p>
                  </div>
                  <div className="h-[500px] lg:h-[600px] w-full">
                    <MapView
                      destinations={[destination]}
                      center={[destination.latitude, destination.longitude]}
                      zoom={13}
                      height="100%"
                    />
                  </div>
                  <div className="bg-gray-50 px-4 py-3 border-t">
                    <p className="text-xs text-gray-500 flex items-center gap-2">
                      <FaMapMarkerAlt className="text-primary-500" />
                      Coordinates: {destination.latitude.toFixed(6)}, {destination.longitude.toFixed(6)}
                    </p>
                    <button 
                      onClick={() => window.open(`https://www.google.com/maps/dir//${destination.latitude},${destination.longitude}`, '_blank')}
                      className="mt-2 text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
                    >
                      Get Directions <FaChevronRight size={10} />
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDE - Description, Videos & Essential Info */}
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-1 h-6 bg-primary-500 rounded-full"></div>
                    <h2 className="text-2xl font-semibold text-gray-900">About {destination.name}</h2>
                  </div>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {destination.description}
                  </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <h3 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
                    <FaInfoCircle className="text-primary-500" />
                    Essential Information
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <MdAccessTime className="text-primary-500 text-xl mt-0.5" />
                      <div>
                        <p className="text-xs text-gray-500">Best Time to Visit</p>
                        <p className="font-medium text-gray-800 text-sm">{destination.best_time_to_visit}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <MdAttachMoney className="text-primary-500 text-xl mt-0.5" />
                      <div>
                        <p className="text-xs text-gray-500">Entry Fee</p>
                        <p className="font-medium text-gray-800 text-sm">{destination.entry_fee}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <FaClock className="text-primary-500 text-xl mt-0.5" />
                      <div>
                        <p className="text-xs text-gray-500">Opening Hours</p>
                        <p className="font-medium text-gray-800 text-sm">{destination.opening_hours}</p>
                      </div>
                    </div>

                    {destination.website && (
                      <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <FaGlobe className="text-primary-500 text-xl mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Official Website</p>
                          <a
                            href={destination.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-primary-600 hover:underline text-sm"
                          >
                            Visit Site
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {destination.videos?.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <h3 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
                      <FaVideo className="text-primary-500" />
                      Featured Videos ({destination.videos.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {destination.videos.map(video => (
                        <a
                          key={video.id}
                          href={`https://youtube.com/watch?v=${video.youtube_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative block rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
                        >
                          <img
                            src={video.thumbnail}
                            alt={video.title}
                            className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                              <FaVideo className="text-white text-lg" />
                            </div>
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black to-transparent">
                            <p className="text-white text-xs font-medium truncate">{video.title}</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-gradient-to-r from-primary-50 to-yellow-50 rounded-xl p-5 border border-primary-100">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <GiKenya className="text-primary-600 text-lg" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">Travel Tip</h4>
                      <p className="text-xs text-gray-600 mt-1">
                        {destination.category === 'National Park' 
                          ? 'Book safari tours in advance during peak season (July-October). Bring binoculars and a good camera!'
                          : destination.category === 'Beach'
                          ? 'Don\'t forget sunscreen and a hat. Best time for swimming is during low tide.'
                          : destination.category === 'Mountain'
                          ? 'Acclimatize properly before climbing. Hire a local guide for safety.'
                          : 'Visit early morning or late afternoon to avoid crowds and get the best photos.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'hotels' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold">Hotels in {destination.name}</h2>
              {destination.hotels?.length > 0 ? (
                <div className="space-y-4">
                  {destination.hotels.map(hotel => (
                    <HotelCard key={hotel.id} hotel={hotel} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white rounded-lg">
                  <GiKenya className="text-6xl text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl text-gray-600 mb-2">No hotels available yet</h3>
                  <p className="text-gray-500">Check back soon for accommodation options</p>
                </div>
              )}
            </div>
          )}

          {/* Tour Companies - List Layout */}
          {activeTab === 'tour-companies' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Tour Operators in Kenya</h2>
                  <p className="text-gray-600 mt-1">Browse and book with verified tour companies</p>
                </div>
                <button
                  onClick={() => setShowFilters(true)}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FaFilter size={18} />
                  <span>Filter</span>
                </button>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search tour operators by name or service type..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={fetchTourCompanies}
                    className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Search
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <FaMoneyBillWave className="text-primary-500" />
                    <span className="text-sm font-medium">Filter by budget (per person):</span>
                  </div>
                  <input
                    type="number"
                    placeholder="Enter max budget"
                    className="w-48 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    value={budgetFilter}
                    onChange={(e) => setBudgetFilter(e.target.value)}
                  />
                  {budgetFilter && (
                    <button onClick={() => setBudgetFilter('')} className="text-red-500 text-sm">Clear</button>
                  )}
                </div>
              </div>

              {(filters.service_type || filters.price_range || filters.min_rating || filters.has_discount) && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {filters.service_type && (
                    <div className="flex items-center gap-2 bg-primary-50 text-primary-700 px-3 py-1.5 rounded-full text-sm">
                      <span>{filters.service_type}</span>
                      <button onClick={() => setFilters({...filters, service_type: ''})} className="hover:bg-primary-100 rounded-full p-0.5"><FaTimes size={12} /></button>
                    </div>
                  )}
                  {filters.price_range && (
                    <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-sm">
                      <span>{filters.price_range}</span>
                      <button onClick={() => setFilters({...filters, price_range: ''})} className="hover:bg-green-100 rounded-full p-0.5"><FaTimes size={12} /></button>
                    </div>
                  )}
                  {filters.min_rating && (
                    <div className="flex items-center gap-2 bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-full text-sm">
                      <span>{filters.min_rating}+ Stars</span>
                      <button onClick={() => setFilters({...filters, min_rating: ''})} className="hover:bg-yellow-100 rounded-full p-0.5"><FaTimes size={12} /></button>
                    </div>
                  )}
                  {filters.has_discount && (
                    <div className="flex items-center gap-2 bg-red-50 text-red-700 px-3 py-1.5 rounded-full text-sm">
                      <span>Has Discount</span>
                      <button onClick={() => setFilters({...filters, has_discount: false})} className="hover:bg-red-100 rounded-full p-0.5"><FaTimes size={12} /></button>
                    </div>
                  )}
                  <button onClick={() => {
                    setFilters({ service_type: '', price_range: '', min_rating: '', has_discount: false });
                    setSearchTerm('');
                    setBudgetFilter('');
                  }} className="text-red-600 hover:text-red-800 text-sm px-3 py-1.5 transition-colors">Clear all</button>
                </div>
              )}

              <div className="mb-6">
                <span className="font-semibold">{tourCompanies.length}</span> tour operator{tourCompanies.length !== 1 ? 's' : ''} found
              </div>

              {loadingCompanies ? (
                <div className="flex justify-center py-12"><LoadingSpinner size="xl" /></div>
              ) : tourCompanies.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl">
                  <FaBus className="text-5xl text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No tour operators found</h3>
                  <p className="text-gray-500">Try adjusting your search or filters</p>
                  <button onClick={() => {
                    setFilters({ service_type: '', price_range: '', min_rating: '', has_discount: false });
                    setSearchTerm('');
                    setBudgetFilter('');
                    fetchTourCompanies();
                  }} className="mt-4 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">Clear Filters</button>
                </div>
              ) : (
                <div className="grid gap-4">
                  {tourCompanies.map((company) => (
                    <div
                      key={company.id}
                      className="bg-white rounded-xl shadow hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                      onClick={() => handleViewDetails(company)}
                    >
                      <div className="p-6">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <h3 className="text-xl font-bold text-gray-900">{company.name}</h3>
                              {company.is_verified && (
                                <span className="flex items-center gap-1 bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-medium">
                                  <MdVerified size={12} /> Verified
                                </span>
                              )}
                              {getDiscountBadge(company)}
                            </div>
                            <p className="text-gray-600 mb-3">{company.service_type || 'Tour Operator'}</p>
                            
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                              <div className="flex items-center">
                                <FaUsers className="h-4 w-4 mr-1.5 text-primary-500" />
                                <span>{company.group_size_min || 1}-{company.group_size_max || 50} pax</span>
                              </div>
                              <div className="flex items-center">
                                <MdAttachMoney className="h-4 w-4 mr-1.5 text-green-500" />
                                <span>{company.min_price} - {company.max_price} {company.currency}</span>
                              </div>
                              <div className="flex items-center">
                                <FaStar className="h-4 w-4 mr-1.5 text-yellow-500" />
                                <span>{company.rating || 'New'} / 5</span>
                              </div>
                            </div>
                            
                            {company.description && (
                              <p className="text-gray-600 line-clamp-2 mb-4">
                                {company.description}
                              </p>
                            )}
                          </div>
                          
                          <div className="flex flex-col items-end gap-2 ml-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              company.price_range === 'Luxury' ? 'bg-amber-100 text-amber-700' :
                              company.price_range === 'Mid-range' ? 'bg-blue-100 text-blue-700' :
                              'bg-emerald-100 text-emerald-700'
                            }`}>
                              {company.price_range || 'Budget'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex justify-between items-center">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBookNow(company);
                              }}
                              className="text-primary-600 hover:text-primary-800 font-medium"
                            >
                              Book This Tour →
                            </button>
                            <div className="flex gap-2">
                              {company.facebook && <a href={company.facebook} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-gray-400 hover:text-blue-600 transition"><FaFacebook size={14} /></a>}
                              {company.instagram && <a href={company.instagram} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-gray-400 hover:text-pink-600 transition"><FaInstagram size={14} /></a>}
                              {company.twitter && <a href={company.twitter} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-gray-400 hover:text-blue-400 transition"><FaTwitter size={14} /></a>}
                              {company.whatsapp && <a href={company.whatsapp} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-gray-400 hover:text-green-500 transition"><FaWhatsapp size={14} /></a>}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <ReviewForm type="destination" itemId={id} onSubmit={handleReviewSubmit} />
              </div>
              <div className="lg:col-span-2">
                <h2 className="text-2xl font-semibold mb-6">Guest Reviews</h2>
                {destination.reviews?.length > 0 ? (
                  <div className="space-y-4">
                    {destination.reviews.map(review => (
                      <div key={review.id} className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{review.user_name}</span>
                          <span className="text-sm text-gray-500">{review.visit_date}</span>
                        </div>
                        <div className="flex items-center mb-2">
                          {[...Array(5)].map((_, i) => (
                            <FaStar key={i} className={i < review.rating ? 'text-yellow-400' : 'text-gray-300'} size={14} />
                          ))}
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                        <p className="text-xs text-gray-400 mt-2">{new Date(review.created_at).toLocaleDateString()}</p>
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

      {/* Booking Modal */}
      {showBookingModal && selectedCompany && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-xl font-semibold">Book with {selectedCompany.name}</h3>
              <button onClick={() => setShowBookingModal(false)} className="text-gray-500 hover:text-gray-700">
                <FaTimes />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tour Date *</label>
                <input
                  type="date"
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={bookingData.tour_date}
                  onChange={(e) => setBookingData({...bookingData, tour_date: e.target.value})}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Number of People *</label>
                <input
                  type="number"
                  min="1"
                  max={selectedCompany.group_size_max || 50}
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={bookingData.number_of_people}
                  onChange={(e) => setBookingData({...bookingData, number_of_people: parseInt(e.target.value)})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Location</label>
                <input
                  type="text"
                  placeholder="Where will you start from?"
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                <input
                  type="text"
                  placeholder="Where are you going?"
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={endLocation}
                  onChange={(e) => setEndLocation(e.target.value)}
                />
              </div>

              {distanceKm > 0 && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-blue-800">Distance: {distanceKm} km</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name *</label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={bookingData.contact_name}
                  onChange={(e) => setBookingData({...bookingData, contact_name: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={bookingData.contact_email}
                  onChange={(e) => setBookingData({...bookingData, contact_email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <input
                  type="tel"
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={bookingData.contact_phone}
                  onChange={(e) => setBookingData({...bookingData, contact_phone: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
                <textarea
                  rows="3"
                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={bookingData.special_requests}
                  onChange={(e) => setBookingData({...bookingData, special_requests: e.target.value})}
                  placeholder="Dietary requirements, pickup location, etc."
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Price Estimate</h4>
                <p className="text-sm text-gray-600">
                  Price per person: {selectedCompany.currency} {selectedCompany.min_price || 100}
                </p>
                {distanceKm > 0 && (
                  <p className="text-sm text-gray-600">Distance charge: {selectedCompany.currency} {distanceKm * 30}</p>
                )}
                <p className="text-sm text-gray-600 font-medium mt-1">
                  Total estimate: {selectedCompany.currency} {((selectedCompany.min_price || 100) * bookingData.number_of_people) + (distanceKm * 30)}
                </p>
                <p className="text-xs text-gray-500 mt-2">* Final price will be confirmed by the tour company</p>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t flex justify-end space-x-3">
              <button onClick={() => setShowBookingModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-100">Cancel</button>
              <button onClick={handleBookingSubmit} disabled={submitting} className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                {submitting ? <LoadingSpinner size="sm" /> : 'Submit Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Company Details Modal - Slide from right with Map Integration */}
      {showDetailsModal && selectedCompany && (
        <div className="fixed mt-20 inset-0 z-50">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowDetailsModal(false)}></div>
          
          <div className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 bg-white shadow-2xl overflow-y-auto animate-slide-in-right">
            <div className="sticky top-0 bg-white border-b z-10 px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                  {selectedCompany.logo ? (
                    <img src={selectedCompany.logo} alt={selectedCompany.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <FaBus className="text-primary-600" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{selectedCompany.name}</h2>
                  {selectedCompany.is_verified && (
                    <span className="text-xs text-green-600 flex items-center gap-1"><MdVerified size={12} /> Verified Operator</span>
                  )}
                </div>
              </div>
              <button onClick={() => setShowDetailsModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition">
                <FaTimes size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Company Description */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">About</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{selectedCompany.description}</p>
              </div>

              {/* Active Discounts Banner */}
              {selectedCompany.active_discounts && selectedCompany.active_discounts.length > 0 && (
                <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FaGift className="text-red-500" />
                    <h3 className="font-semibold text-gray-900">Active Discounts Available!</h3>
                  </div>
                  <div className="space-y-2">
                    {selectedCompany.active_discounts.map((discount, idx) => (
                      <div key={idx} className="text-sm">
                        <span className="font-medium">{discount.name}</span>: 
                        {discount.discount_type === 'percentage' && ` ${discount.percentage_off}% OFF`}
                        {discount.discount_type === 'fixed_amount' && ` ${discount.currency} ${discount.fixed_amount_off} OFF`}
                        {discount.discount_type === 'early_bird' && ' Early Bird Special'}
                        {discount.discount_type === 'group' && ` Group Discount (${discount.min_number_of_people}+ people)`}
                        {discount.description && <p className="text-xs text-gray-500 mt-1">{discount.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Contact Information */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Contact Information</h3>
                <div className="grid grid-cols-2 gap-3">
                  {selectedCompany.phone && (
                    <div className="flex items-center gap-2 text-sm"><FaPhone className="text-gray-400" /> {selectedCompany.phone}</div>
                  )}
                  {selectedCompany.email && (
                    <div className="flex items-center gap-2 text-sm"><FaEnvelope className="text-gray-400" /> {selectedCompany.email}</div>
                  )}
                  {selectedCompany.website && (
                    <div className="flex items-center gap-2 text-sm"><FaGlobe className="text-gray-400" /> <a href={selectedCompany.website} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Website</a></div>
                  )}
                  {selectedCompany.whatsapp && (
                    <div className="flex items-center gap-2 text-sm"><FaWhatsapp className="text-green-500" /> <a href={selectedCompany.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
                  )}
                </div>
              </div>

              {/* Service Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500">Service Type</p><p className="font-medium text-sm">{selectedCompany.service_type || 'N/A'}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500">Price Range</p><p className="font-medium text-sm">{selectedCompany.price_range}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500">Group Size</p><p className="font-medium text-sm">{selectedCompany.group_size_min || 1}-{selectedCompany.group_size_max || 50} people</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500">Languages</p><p className="font-medium text-sm">{selectedCompany.languages || 'English'}</p></div>
              </div>

              {/* Price Calculator Section with Map Integration */}
              <div className="border-t pt-4">
                <div className="flex items-center gap-2 mb-4">
                  <FaCalculator className="text-primary-500" />
                  <h3 className="font-semibold text-gray-900">Price Calculator</h3>
                </div>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Number of People</label>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setCalculatorInputs({...calculatorInputs, numberOfPeople: Math.max(1, calculatorInputs.numberOfPeople - 1)})} className="w-8 h-8 bg-gray-100 rounded-lg hover:bg-gray-200">-</button>
                        <input type="number" className="w-16 text-center border rounded-lg py-1" value={calculatorInputs.numberOfPeople} onChange={(e) => setCalculatorInputs({...calculatorInputs, numberOfPeople: parseInt(e.target.value) || 1})} />
                        <button onClick={() => setCalculatorInputs({...calculatorInputs, numberOfPeople: calculatorInputs.numberOfPeople + 1})} className="w-8 h-8 bg-gray-100 rounded-lg hover:bg-gray-200">+</button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Number of Days</label>
                      <input type="number" className="w-full border rounded-lg px-3 py-1" value={calculatorInputs.numberOfDays} onChange={(e) => setCalculatorInputs({...calculatorInputs, numberOfDays: parseInt(e.target.value) || 1})} />
                    </div>
                  </div>

                  {/* Distance Calculator with Map */}
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <FaRoute className="text-primary-500" />
                      Estimate Budget
                    </h4>
                    
                    <div className="space-y-3">
                      <div className="relative">
                        <label className="block text-sm text-gray-600 mb-1">Start Location</label>
                        <div className="relative">
                          <FaMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                          <input
                            type="text"
                            placeholder="Enter starting point..."
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={startLocation}
                            onChange={(e) => handleStartLocationChange(e.target.value)}
                            onFocus={() => setShowStartSuggestions(true)}
                          />
                        </div>
                        {showStartSuggestions && startSuggestions.length > 0 && (
                          <div className="absolute z-10 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                            {startSuggestions.map((city, idx) => (
                              <div key={idx} className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm" onClick={() => selectStartLocation(city)}>
                                <FaMapPin className="inline mr-2 text-gray-400" size={12} /> {city}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="relative">
                        <label className="block text-sm text-gray-600 mb-1">End Destination</label>
                        <div className="relative">
                          <FaCrosshairs className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                          <input
                            type="text"
                            placeholder="Enter destination..."
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                            value={endLocation}
                            onChange={(e) => handleEndLocationChange(e.target.value)}
                            onFocus={() => setShowEndSuggestions(true)}
                          />
                        </div>
                        {showEndSuggestions && endSuggestions.length > 0 && (
                          <div className="absolute z-10 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                            {endSuggestions.map((city, idx) => (
                              <div key={idx} className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm" onClick={() => selectEndLocation(city)}>
                                <FaMapPin className="inline mr-2 text-gray-400" size={12} /> {city}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {calculatingDistance && (
                        <div className="flex items-center justify-center py-2">
                          <LoadingSpinner size="sm" />
                          <span className="ml-2 text-sm text-gray-500">Calculating distance...</span>
                        </div>
                      )}

                      {distanceKm > 0 && (
                        <div className="bg-green-50 p-3 rounded-lg">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium text-green-800">Distance:</span>
                            <span className="text-lg font-bold text-green-800">{distanceKm} km</span>
                          </div>
                          <p className="text-xs text-green-600 mt-1">Estimated travel time: {Math.round(distanceKm / 80)} hours</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Price Breakdown */}
{/* Price Breakdown */}
<div className="bg-gray-50 rounded-lg p-4">
  <h4 className="font-semibold text-gray-800 mb-2">Price Breakdown</h4>
  <div className="space-y-2 text-sm">
    <div className="flex justify-between items-center pb-2 border-b border-gray-200">
      <span className="text-gray-600">Base Price ({calculatorInputs.numberOfPeople} pax):</span>
      <span className="font-medium text-gray-800">{selectedCompany.currency} {priceBreakdown.basePrice.toLocaleString()}</span>
    </div>
    
    {distanceKm > 0 && (
      <div className="flex justify-between items-center">
        <span className="text-gray-600">Distance ({distanceKm} km):</span>
        <span className="font-medium text-gray-800">+ {selectedCompany.currency} {priceBreakdown.distancePrice.toLocaleString()}</span>
      </div>
    )}
    
    {/* Subtotal before discount */}
    <div className="flex justify-between items-center pt-2">
      <span className="text-gray-700 font-medium">Subtotal:</span>
      <span className="font-semibold text-gray-800">{selectedCompany.currency} {(priceBreakdown.basePrice + priceBreakdown.distancePrice).toLocaleString()}</span>
    </div>
    
    {/* Discount Section - Shows original vs discounted */}
    {appliedDiscount && (
      <>
        <div className="bg-green-50 rounded-lg p-3 mt-2">
          <div className="flex justify-between items-center text-green-700">
            <span className="font-medium">Discount Applied:</span>
            <span className="font-semibold">- {selectedCompany.currency} {priceBreakdown.discountAmount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center text-green-600 text-xs mt-1">
            <span>{appliedDiscount.name}</span>
            <span>({priceBreakdown.discountPercentage}% OFF)</span>
          </div>
          {appliedDiscount.discount_code && (
            <div className="text-green-600 text-xs mt-1">
              Code: <span className="font-mono">{appliedDiscount.discount_code}</span>
            </div>
          )}
        </div>
        
        {/* Price comparison before/after discount */}
        <div className="flex justify-between items-center pt-2">
          <span className="text-gray-500 line-through">Original Price:</span>
          <span className="text-gray-500 line-through">{selectedCompany.currency} {(priceBreakdown.basePrice + priceBreakdown.distancePrice).toLocaleString()}</span>
        </div>
      </>
    )}
    
    {/* Final Price with highlight */}
    <div className="border-t-2 border-primary-200 pt-3 mt-2">
      <div className="flex justify-between items-center">
        <span className="text-gray-800 font-bold text-base">Total Price:</span>
        <div className="text-right">
          {appliedDiscount && (
            <div className="text-xs text-green-600 mb-1">You save {selectedCompany.currency} {priceBreakdown.discountAmount.toLocaleString()}!</div>
          )}
          <span className="text-2xl font-bold text-primary-600">
            {selectedCompany.currency} {priceBreakdown.finalPrice.toLocaleString()}
          </span>
        </div>
      </div>
      {!appliedDiscount && priceBreakdown.discountPercentage === 0 && (
        <p className="text-xs text-gray-500 mt-2 text-right">
          * No discount applied. Check for available discount codes!
        </p>
      )}
    </div>
  </div>
</div>
                </div>
              </div>

              {/* Social Media */}
              {(selectedCompany.facebook || selectedCompany.instagram || selectedCompany.twitter) && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Follow Us</h3>
                  <div className="flex gap-3">
                    {selectedCompany.facebook && <a href={selectedCompany.facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center hover:bg-blue-100"><FaFacebook size={20} /></a>}
                    {selectedCompany.instagram && <a href={selectedCompany.instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-pink-50 text-pink-600 rounded-full flex items-center justify-center hover:bg-pink-100"><FaInstagram size={20} /></a>}
                    {selectedCompany.twitter && <a href={selectedCompany.twitter} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-sky-50 text-sky-500 rounded-full flex items-center justify-center hover:bg-sky-100"><FaTwitter size={20} /></a>}
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t">
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  handleBookNow(selectedCompany);
                }}
                className="w-full py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
              >
                Book This Tour - {selectedCompany.currency} {priceBreakdown.finalPrice.toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-hidden">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Filter Tour Operators</h2>
              <button onClick={() => setShowFilters(false)} className="p-2 hover:bg-gray-100 rounded-full"><FaTimes size={20} /></button>
            </div>
            <div className="p-6 space-y-6 overflow-y-auto max-h-[60vh]">
              <div>
                <h3 className="font-semibold mb-3">Service Type</h3>
                <div className="flex flex-wrap gap-2">
                  {serviceTypes.map(type => (
                    <button key={type} onClick={() => setFilters({...filters, service_type: filters.service_type === type ? '' : type})} className={`px-3 py-2 rounded-lg text-sm transition-colors ${filters.service_type === type ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{type}</button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Price Range</h3>
                <div className="flex flex-wrap gap-2">
                  {priceRanges.map(range => (
                    <button key={range} onClick={() => setFilters({...filters, price_range: filters.price_range === range ? '' : range})} className={`px-3 py-2 rounded-lg text-sm transition-colors ${filters.price_range === range ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{range}</button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Minimum Rating</h3>
                <div className="flex flex-wrap gap-2">
                  {[4, 3, 2].map(rating => (
                    <button key={rating} onClick={() => setFilters({...filters, min_rating: filters.min_rating === rating.toString() ? '' : rating.toString()})} className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors ${filters.min_rating === rating.toString() ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                      <FaStar size={14} /> {rating}+ Stars
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Discounts</h3>
                <button onClick={() => setFilters({...filters, has_discount: !filters.has_discount})} className={`px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${filters.has_discount ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                  <FaPercent size={14} /> Show only companies with discounts
                </button>
              </div>
            </div>
            <div className="border-t p-6 bg-gray-50 flex gap-3">
              <button onClick={() => {
                setFilters({ service_type: '', price_range: '', min_rating: '', has_discount: false });
                setSearchTerm('');
                setBudgetFilter('');
                setShowFilters(false);
              }} className="flex-1 px-4 py-3 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition border border-gray-300">Clear All</button>
              <button onClick={() => { fetchTourCompanies(); setShowFilters(false); }} className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition">Apply Filters</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DestinationDetailPage;