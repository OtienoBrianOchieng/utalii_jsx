import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { FaHotel, FaMapMarkerAlt, FaCalendar, FaUser, FaClock, FaCheckCircle, FaTimesCircle, FaSpinner } from 'react-icons/fa';
import { GiKenya } from 'react-icons/gi';
import toast from 'react-hot-toast';

const MyBookingsPage = () => {
  const { user, requireAuth } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, confirmed, cancelled, completed

  useEffect(() => {
    if (!requireAuth()) {
      return;
    }
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await bookingsAPI.getUserBookings();
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await bookingsAPI.cancelBooking(bookingId);
      toast.success('Booking cancelled successfully');
      fetchBookings(); // Refresh list
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { icon: FaSpinner, text: 'Pending', className: 'badge-warning' },
      confirmed: { icon: FaCheckCircle, text: 'Confirmed', className: 'badge-success' },
      cancelled: { icon: FaTimesCircle, text: 'Cancelled', className: 'badge-danger' },
      completed: { icon: FaCheckCircle, text: 'Completed', className: 'badge-primary' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`badge ${config.className} flex items-center space-x-1`}>
        <Icon className="mr-1" />
        <span>{config.text}</span>
      </span>
    );
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <section className="bg-primary-600 text-white py-12">
        <div className="container-custom">
          <h1 className="text-4xl font-bold mb-4">My Bookings</h1>
          <p className="text-xl opacity-90">Manage your hotel and activity bookings</p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="border-b bg-white sticky top-16 z-40">
        <div className="container-custom">
          <div className="flex overflow-x-auto space-x-4 py-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Bookings ({bookings.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                filter === 'pending'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('confirmed')}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                filter === 'confirmed'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Confirmed
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                filter === 'completed'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Completed
            </button>
            <button
              onClick={() => setFilter('cancelled')}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                filter === 'cancelled'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Cancelled
            </button>
          </div>
        </div>
      </section>

      {/* Bookings List */}
      <section className="py-8">
        <div className="container-custom">
          {filteredBookings.length > 0 ? (
            <div className="space-y-4">
              {filteredBookings.map((booking) => (
                <div key={booking.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="p-6">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                      <div>
                        <span className="text-sm text-gray-500">Booking Reference</span>
                        <h3 className="text-lg font-semibold font-mono">{booking.booking_reference}</h3>
                      </div>
                      <div className="flex items-center space-x-3 mt-2 md:mt-0">
                        {getStatusBadge(booking.status)}
                        <span className="text-sm text-gray-500">
                          {new Date(booking.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Booking Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      {/* Type */}
                      <div className="flex items-start space-x-3">
                        {booking.booking_type === 'hotel' ? (
                          <FaHotel className="text-primary-600 text-xl mt-1" />
                        ) : (
                          <FaMapMarkerAlt className="text-primary-600 text-xl mt-1" />
                        )}
                        <div>
                          <span className="text-sm text-gray-500 block">Type</span>
                          <span className="font-medium capitalize">{booking.booking_type}</span>
                        </div>
                      </div>

                      {/* Item Name */}
                      <div className="flex items-start space-x-3">
                        <GiKenya className="text-primary-600 text-xl mt-1" />
                        <div>
                          <span className="text-sm text-gray-500 block">
                            {booking.booking_type === 'hotel' ? 'Hotel' : 'Destination'}
                          </span>
                          <span className="font-medium">
                            {booking.booking_type === 'hotel' 
                              ? booking.hotel?.name 
                              : booking.destination?.name}
                          </span>
                        </div>
                      </div>

                      {/* Dates */}
                      <div className="flex items-start space-x-3">
                        <FaCalendar className="text-primary-600 text-xl mt-1" />
                        <div>
                          <span className="text-sm text-gray-500 block">Dates</span>
                          <span className="font-medium">
                            {booking.booking_type === 'hotel' ? (
                              <>
                                {new Date(booking.check_in_date).toLocaleDateString()} - {new Date(booking.check_out_date).toLocaleDateString()}
                              </>
                            ) : (
                              new Date(booking.activity_date).toLocaleDateString()
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Guests */}
                      <div className="flex items-start space-x-3">
                        <FaUser className="text-primary-600 text-xl mt-1" />
                        <div>
                          <span className="text-sm text-gray-500 block">Guests</span>
                          <span className="font-medium">
                            {booking.number_of_guests || booking.number_of_tickets || 1}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Total Amount */}
                    <div className="border-t pt-4 flex flex-col md:flex-row justify-between items-start md:items-center">
                      <div>
                        <span className="text-sm text-gray-500">Total Amount</span>
                        <div className="text-2xl font-bold text-primary-600">
                          {booking.currency} {booking.total_amount.toLocaleString()}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex space-x-3 mt-4 md:mt-0">
                        <Link
                          to={`/booking-confirmation/${booking.id}`}
                          className="btn-secondary"
                        >
                          View Details
                        </Link>
                        {booking.status === 'pending' && (
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            className="btn-outline border-red-600 text-red-600 hover:bg-red-50"
                          >
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-lg">
              <div className="text-6xl mb-4">📅</div>
              <h3 className="text-2xl font-semibold text-gray-700 mb-2">No Bookings Found</h3>
              <p className="text-gray-500 mb-6">
                {filter === 'all' 
                  ? "You haven't made any bookings yet." 
                  : `No ${filter} bookings found.`}
              </p>
              <Link to="/destinations" className="btn-primary">
                Explore Destinations
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default MyBookingsPage;