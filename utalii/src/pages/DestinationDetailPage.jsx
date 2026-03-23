import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { destinationsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ReviewForm from '../components/ReviewForm';
import HotelCard from '../components/HotelCard';
import MapView from '../components/MapView';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import { FaStar, FaMapMarkerAlt, FaClock, FaDollarSign, FaGlobe, FaVideo } from 'react-icons/fa';
import { GiKenya } from 'react-icons/gi';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import toast from 'react-hot-toast';

const DestinationDetailPage = () => {
  const { id } = useParams();
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDestination();
  }, [id]);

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

  const handleReviewSubmit = async (reviewData) => {
    try {
      await destinationsAPI.addReview(id, reviewData);
      toast.success('Review submitted successfully!');
      fetchDestination(); // Refresh to show new review
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit review');
    }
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
      <section className="relative h-[500px] bg-gray-900">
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
              onClick={() => setActiveTab('hotels')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'hotels'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Hotels ({destination.hotels?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Description */}
                <div className="bg-white p-6 rounded-lg shadow-sm">
                  <h2 className="text-2xl font-semibold mb-4">About {destination.name}</h2>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {destination.description}
                  </p>
                </div>

                {/* Videos */}
                {destination.videos?.length > 0 && (
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h2 className="text-2xl font-semibold mb-4">Videos</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {destination.videos.map(video => (
                        <a
                          key={video.id}
                          href={`https://youtube.com/watch?v=${video.youtube_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative block rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow"
                        >
                          <img
                            src={video.thumbnail}
                            alt={video.title}
                            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <FaVideo className="text-white text-4xl" />
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black to-transparent">
                            <p className="text-white text-sm font-medium">{video.title}</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Info Cards */}
                <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
                  <h3 className="font-semibold text-lg">Essential Information</h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-start">
                      <FaClock className="text-primary-600 mt-1 mr-3 flex-shrink-0" />
                      <div>
                        <span className="text-sm text-gray-500 block">Best Time to Visit</span>
                        <span className="font-medium">{destination.best_time_to_visit}</span>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <FaDollarSign className="text-primary-600 mt-1 mr-3 flex-shrink-0" />
                      <div>
                        <span className="text-sm text-gray-500 block">Entry Fee</span>
                        <span className="font-medium">{destination.entry_fee}</span>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <FaClock className="text-primary-600 mt-1 mr-3 flex-shrink-0" />
                      <div>
                        <span className="text-sm text-gray-500 block">Opening Hours</span>
                        <span className="font-medium">{destination.opening_hours}</span>
                      </div>
                    </div>

                    {destination.website && (
                      <div className="flex items-start">
                        <FaGlobe className="text-primary-600 mt-1 mr-3 flex-shrink-0" />
                        <div>
                          <span className="text-sm text-gray-500 block">Website</span>
                          <a
                            href={destination.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-600 hover:underline font-medium"
                          >
                            Visit Official Site
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Map */}
                <div className="bg-white p-6 rounded-lg shadow-sm">
                  <h3 className="font-semibold text-lg mb-3">Location</h3>
                  <div className="h-64 rounded-lg overflow-hidden">
                    <MapView
                      destinations={[destination]}
                      center={[destination.latitude, destination.longitude]}
                      zoom={10}
                      height="100%"
                    />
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

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Review Form */}
              <div className="lg:col-span-1">
                <ReviewForm
                  type="destination"
                  itemId={id}
                  onSubmit={handleReviewSubmit}
                />
              </div>

              {/* Reviews List */}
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
                            <FaStar
                              key={i}
                              className={`${
                                i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                              } w-4 h-4`}
                            />
                          ))}
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(review.created_at).toLocaleDateString()}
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

export default DestinationDetailPage;