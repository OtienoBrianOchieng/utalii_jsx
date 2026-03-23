import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookingsAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import toast from 'react-hot-toast';
import { FaUser, FaCalendar, FaPhone, FaEnvelope, FaComment } from 'react-icons/fa';

const BookingForm = ({ type, itemId, itemDetails, onSuccess }) => {
  const { user, requireAuth } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [checkInDate, setCheckInDate] = useState(null);
  const [checkOutDate, setCheckOutDate] = useState(null);
  const [activityDate, setActivityDate] = useState(null);
  const [formData, setFormData] = useState({
    number_of_guests: 2,
    number_of_rooms: 1,
    number_of_tickets: 1,
    special_requests: '',
    guest_names: [''],
    contact_email: user?.email || '',
    contact_phone: user?.phone_number || ''
  });

  const handleGuestNameChange = (index, value) => {
    const newGuestNames = [...formData.guest_names];
    newGuestNames[index] = value;
    setFormData({ ...formData, guest_names: newGuestNames });
  };

  const addGuest = () => {
    setFormData({
      ...formData,
      guest_names: [...formData.guest_names, '']
    });
  };

  const removeGuest = (index) => {
    if (formData.guest_names.length > 1) {
      const newGuestNames = formData.guest_names.filter((_, i) => i !== index);
      setFormData({ ...formData, guest_names: newGuestNames });
    }
  };

  const calculateNights = () => {
    if (checkInDate && checkOutDate) {
      const diffTime = Math.abs(checkOutDate - checkInDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  };

  const calculateTotal = () => {
    if (type === 'hotel' && itemDetails?.price_per_night) {
      const nights = calculateNights();
      return itemDetails.price_per_night * nights * formData.number_of_rooms;
    } else if (type === 'destination' && itemDetails?.price_per_ticket) {
      return itemDetails.price_per_ticket * formData.number_of_tickets;
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check authentication
    if (!requireAuth()) {
      return;
    }

    // Validation
    if (type === 'hotel') {
      if (!checkInDate || !checkOutDate) {
        toast.error('Please select check-in and check-out dates');
        return;
      }
      if (checkInDate >= checkOutDate) {
        toast.error('Check-out date must be after check-in date');
        return;
      }
    } else if (type === 'destination') {
      if (!activityDate) {
        toast.error('Please select activity date');
        return;
      }
    }

    if (formData.guest_names.some(name => !name.trim())) {
      toast.error('Please enter all guest names');
      return;
    }

    setLoading(true);

    try {
      let response;
      const bookingData = {
        ...formData,
        guest_names: formData.guest_names.filter(name => name.trim())
      };

      if (type === 'hotel') {
        response = await bookingsAPI.createHotelBooking({
          ...bookingData,
          hotel_id: itemId,
          room_id: itemDetails.room_id,
          check_in_date: checkInDate.toISOString().split('T')[0],
          check_out_date: checkOutDate.toISOString().split('T')[0],
          total_amount: calculateTotal()
        });
      } else {
        response = await bookingsAPI.createDestinationBooking({
          ...bookingData,
          destination_id: itemId,
          activity_date: activityDate.toISOString().split('T')[0],
          total_amount: calculateTotal()
        });
      }

      toast.success('Booking created successfully!');
      
      if (onSuccess) {
        onSuccess(response.data.booking);
      } else {
        navigate(`/booking-confirmation/${response.data.booking.id}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Guest Names */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <FaUser className="inline mr-2" />
          Guest Names
        </label>
        {formData.guest_names.map((guest, index) => (
          <div key={index} className="flex mb-2">
            <input
              type="text"
              value={guest}
              onChange={(e) => handleGuestNameChange(index, e.target.value)}
              placeholder={`Guest ${index + 1} full name`}
              className="input-field flex-1"
              required
            />
            {formData.guest_names.length > 1 && (
              <button
                type="button"
                onClick={() => removeGuest(index)}
                className="ml-2 text-red-600 hover:text-red-700"
              >
                ×
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={addGuest}
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          + Add another guest
        </button>
      </div>

      {/* Contact Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <FaEnvelope className="inline mr-2" />
            Contact Email
          </label>
          <input
            type="email"
            value={formData.contact_email}
            onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <FaPhone className="inline mr-2" />
            Contact Phone
          </label>
          <input
            type="tel"
            value={formData.contact_phone}
            onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
            className="input-field"
            required
          />
        </div>
      </div>

      {/* Dates */}
      {type === 'hotel' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaCalendar className="inline mr-2" />
              Check-in Date
            </label>
            <DatePicker
              selected={checkInDate}
              onChange={setCheckInDate}
              minDate={new Date()}
              className="input-field"
              placeholderText="Select check-in date"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaCalendar className="inline mr-2" />
              Check-out Date
            </label>
            <DatePicker
              selected={checkOutDate}
              onChange={setCheckOutDate}
              minDate={checkInDate || new Date()}
              className="input-field"
              placeholderText="Select check-out date"
              required
            />
          </div>
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <FaCalendar className="inline mr-2" />
            Activity Date
          </label>
          <DatePicker
            selected={activityDate}
            onChange={setActivityDate}
            minDate={new Date()}
            className="input-field"
            placeholderText="Select activity date"
            required
          />
        </div>
      )}

      {/* Quantity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {type === 'hotel' ? (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of Rooms
              </label>
              <input
                type="number"
                min="1"
                max="5"
                value={formData.number_of_rooms}
                onChange={(e) => setFormData({ ...formData, number_of_rooms: parseInt(e.target.value) })}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of Guests
              </label>
              <input
                type="number"
                min="1"
                max={itemDetails?.max_occupancy * formData.number_of_rooms || 10}
                value={formData.number_of_guests}
                onChange={(e) => setFormData({ ...formData, number_of_guests: parseInt(e.target.value) })}
                className="input-field"
                required
              />
            </div>
          </>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Number of Tickets
            </label>
            <input
              type="number"
              min="1"
              max="20"
              value={formData.number_of_tickets}
              onChange={(e) => setFormData({ ...formData, number_of_tickets: parseInt(e.target.value) })}
              className="input-field"
              required
            />
          </div>
        )}
      </div>

      {/* Special Requests */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          <FaComment className="inline mr-2" />
          Special Requests (Optional)
        </label>
        <textarea
          value={formData.special_requests}
          onChange={(e) => setFormData({ ...formData, special_requests: e.target.value })}
          rows="3"
          className="input-field"
          placeholder="Any special requirements or requests..."
        />
      </div>

      {/* Price Summary */}
      {calculateTotal() > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">Price Summary</h4>
          {type === 'hotel' && (
            <>
              <div className="flex justify-between text-sm mb-1">
                <span>${itemDetails?.price_per_night} × {calculateNights()} nights × {formData.number_of_rooms} rooms</span>
                <span>${itemDetails?.price_per_night * calculateNights() * formData.number_of_rooms}</span>
              </div>
            </>
          )}
          {type === 'destination' && (
            <div className="flex justify-between text-sm mb-1">
              <span>${itemDetails?.price_per_ticket} × {formData.number_of_tickets} tickets</span>
              <span>${itemDetails?.price_per_ticket * formData.number_of_tickets}</span>
            </div>
          )}
          <div className="border-t pt-2 mt-2 flex justify-between font-bold">
            <span>Total</span>
            <span className="text-primary-600">${calculateTotal()}</span>
          </div>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full btn-primary py-3 text-lg"
      >
        {loading ? (
          <div className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </div>
        ) : (
          `Confirm Booking $${calculateTotal()}`
        )}
      </button>
    </form>
  );
};

export default BookingForm;