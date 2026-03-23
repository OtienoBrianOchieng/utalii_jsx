import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { bookingsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  FaCheckCircle, FaHotel, FaMapMarkerAlt, FaCalendar, 
  FaUser, FaPhone, FaEnvelope, FaPrint, FaShare, 
  FaArrowLeft, FaClock, FaDollarSign
} from 'react-icons/fa';
import { GiKenya } from 'react-icons/gi';
import toast from 'react-hot-toast';

const BookingConfirmationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, requireAuth } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!requireAuth()) {
      navigate('/');
      return;
    }
    fetchBooking();
  }, [id]);

  const fetchBooking = async () => {
    try {
      const response = await bookingsAPI.getBooking(id);
      setBooking(response.data);
    } catch (error) {
      console.error('Error fetching booking:', error);
      toast.error('Failed to load booking details');
      navigate('/bookings');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Booking Confirmation - ${booking.booking_reference}`,
          text: `Your ${booking.booking_type} booking with Kenya Explorer`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <section className="bg-green-600 text-white py-12 print:bg-white print:text-black">
        <div className="container-custom">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <FaCheckCircle className="text-2xl" />
                <span className="text-lg font-medium">Booking Confirmed</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Thank You for Your Booking!
              </h1>
              <p className="text-xl opacity-90">
                Your booking reference: <span className="font-mono font-bold">{booking.booking_reference}</span>
              </p>
            </div>
            <div className="hidden md:block print:hidden">
              <button
                onClick={handlePrint}
                className="bg-white text-green-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition mr-2"
              >
                <FaPrint className="inline mr-2" />
                Print
              </button>
              <button
                onClick={handleShare}
                className="bg-white text-green-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition"
              >
                <FaShare className="inline mr-2" />
                Share
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Action Buttons */}
      <div className="md:hidden bg-white border-b p-4 print:hidden">
        <div className="flex space-x-2">
          <button
            onClick={handlePrint}
            className="flex-1 btn-secondary flex items-center justify-center"
          >
            <FaPrint className="mr-2" />
            Print
          </button>
          <button
            onClick={handleShare}
            className="flex-1 btn-secondary flex items-center justify-center"
          >
            <FaShare className="mr-2" />
            Share
          </button>
        </div>
      </div>

      {/* Main Content */}
      <section className="py-8">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Booking Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Status Card */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Booking Status</h2>
                <div className="flex items-center space-x-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    booking.status === 'confirmed' ? 'bg-green-100' :
                    booking.status === 'pending' ? 'bg-yellow-100' :
                    booking.status === 'cancelled' ? 'bg-red-100' :
                    'bg-blue-100'
                  }`}>
                    {booking.status === 'confirmed' && <FaCheckCircle className="text-green-600 text-3xl" />}
                    {booking.status === 'pending' && <FaClock className="text-yellow-600 text-3xl" />}
                    {booking.status === 'cancelled' && <FaTimesCircle className="text-red-600 text-3xl" />}
                    {booking.status === 'completed' && <FaCheckCircle className="text-blue-600 text-3xl" />}
                  </div>
                  <div>
                    <div className="text-lg font-semibold capitalize">{booking.status}</div>
                    <p className="text-sm text-gray-500">
                      {booking.status === 'confirmed' && 'Your booking has been confirmed. A confirmation email has been sent.'}
                      {booking.status === 'pending' && 'Your booking is pending confirmation. We\'ll notify you once confirmed.'}
                      {booking.status === 'cancelled' && 'This booking has been cancelled.'}
                      {booking.status === 'completed' && 'This booking has been completed. Thank you for choosing Kenya Explorer!'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Item Details */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-4">
                  {booking.booking_type === 'hotel' ? 'Hotel Details' : 'Activity Details'}
                </h2>
                
                {booking.booking_type === 'hotel' ? (
                  <div className="space-y-4">
                    <div className="flex items-start space-x-4">
                      <FaHotel className="text-primary-600 text-2xl mt-1" />
                      <div>
                        <span className="text-sm text-gray-500 block">Hotel Name</span>
                        <span className="text-lg font-medium">{booking.hotel?.name}</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-start space-x-3">
                        <FaCalendar className="text-primary-600 mt-1" />
                        <div>
                          <span className="text-sm text-gray-500 block">Check-in</span>
                          <span className="font-medium">
                            {new Date(booking.check_in_date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3">
                        <FaCalendar className="text-primary-600 mt-1" />
                        <div>
                          <span className="text-sm text-gray-500 block">Check-out</span>
                          <span className="font-medium">
                            {new Date(booking.check_out_date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {booking.room && (
                      <div>
                        <span className="text-sm text-gray-500 block">Room Type</span>
                        <span className="font-medium">{booking.room.name}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-start space-x-4">
                      <FaMapMarkerAlt className="text-primary-600 text-2xl mt-1" />
                      <div>
                        <span className="text-sm text-gray-500 block">Destination</span>
                        <span className="text-lg font-medium">{booking.destination?.name}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <FaCalendar className="text-primary-600 mt-1" />
                      <div>
                        <span className="text-sm text-gray-500 block">Activity Date</span>
                        <span className="font-medium">
                          {new Date(booking.activity_date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Guest Details */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Guest Details</h2>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-500 block">Guest Names</span>
                      <div className="space-y-1">
                        {booking.guest_names?.map((name, index) => (
                          <div key={index} className="flex items-center">
                            <FaUser className="text-primary-600 mr-2 text-sm" />
                            <span>{name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-sm text-gray-500 block">Number of Guests</span>
                      <span className="font-medium">
                        {booking.number_of_guests || booking.number_of_tickets || 1}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start space-x-3">
                      <FaEnvelope className="text-primary-600 mt-1" />
                      <div>
                        <span className="text-sm text-gray-500 block">Contact Email</span>
                        <span className="font-medium">{booking.contact_email}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <FaPhone className="text-primary-600 mt-1" />
                      <div>
                        <span className="text-sm text-gray-500 block">Contact Phone</span>
                        <span className="font-medium">{booking.contact_phone}</span>
                      </div>
                    </div>
                  </div>

                  {booking.special_requests && (
                    <div>
                      <span className="text-sm text-gray-500 block">Special Requests</span>
                      <p className="mt-1 p-3 bg-gray-50 rounded-lg">{booking.special_requests}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Payment Summary */}
            <div className="space-y-6">
              {/* Payment Summary */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Payment Summary</h2>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">{booking.currency} {booking.total_amount.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Taxes & Fees</span>
                    <span className="font-medium">Included</span>
                  </div>
                  
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold">Total</span>
                      <span className="text-2xl font-bold text-primary-600">
                        {booking.currency} {booking.total_amount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Important Information */}
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-3">Important Information</h3>
                <ul className="space-y-2 text-sm text-blue-700">
                  <li>• Check-in time is from {booking.booking_type === 'hotel' ? '2:00 PM' : '8:00 AM'}</li>
                  <li>• Check-out time is by {booking.booking_type === 'hotel' ? '11:00 AM' : '6:00 PM'}</li>
                  <li>• Please bring a valid ID and your booking confirmation</li>
                  <li>• Cancellation policy applies as per terms and conditions</li>
                  <li>• For assistance, contact our 24/7 support team</li>
                </ul>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <Link
                  to="/bookings"
                  className="w-full btn-secondary flex items-center justify-center"
                >
                  <FaArrowLeft className="mr-2" />
                  Back to My Bookings
                </Link>
                
                <Link
                  to="/destinations"
                  className="w-full btn-primary flex items-center justify-center"
                >
                  <GiKenya className="mr-2" />
                  Explore More Destinations
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BookingConfirmationPage;