import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaWifi, FaSwimmer, FaUtensils, FaParking } from 'react-icons/fa';

const HotelCard = ({ hotel }) => {
  const getAmenityIcon = (amenityName) => {
    const icons = {
      'Free WiFi': <FaWifi className="text-primary-500" />,
      'Swimming Pool': <FaSwimmer className="text-primary-500" />,
      'Restaurant': <FaUtensils className="text-primary-500" />,
      'Free Parking': <FaParking className="text-primary-500" />
    };
    return icons[amenityName] || null;
  };

  const getPriceRangeColor = (range) => {
    const colors = {
      'Budget': 'text-green-600',
      'Mid-range': 'text-blue-600',
      'Luxury': 'text-purple-600'
    };
    return colors[range] || 'text-gray-600';
  };

  return (
    <Link to={`/hotels/${hotel.id}`} className="block">
      <div className="card group">
        <div className="flex flex-col md:flex-row">
          {/* Image */}
          <div className="md:w-48 h-48 md:h-auto overflow-hidden">
            {hotel.primary_image ? (
              <img
                src={hotel.primary_image.url}
                alt={hotel.name}
                className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400">No image</span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition">
                {hotel.name}
              </h3>
              <span className={`font-medium ${getPriceRangeColor(hotel.price_range)}`}>
                {hotel.price_range}
              </span>
            </div>

            {/* Rating */}
            {hotel.rating > 0 && (
              <div className="flex items-center mb-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={`${
                        i < Math.floor(hotel.rating) ? 'text-yellow-400' : 'text-gray-300'
                      } w-4 h-4`}
                    />
                  ))}
                </div>
                <span className="ml-2 text-sm text-gray-600">{hotel.rating.toFixed(1)}</span>
              </div>
            )}

            {/* Address */}
            <div className="flex items-center text-sm text-gray-500 mb-3">
              <FaMapMarkerAlt className="mr-1 text-primary-500 flex-shrink-0" />
              <span className="truncate">{hotel.address}</span>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
              {hotel.description}
            </p>

            {/* Amenities */}
            {hotel.amenities?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {hotel.amenities.map((amenity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-1 text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full"
                  >
                    {getAmenityIcon(amenity.name)}
                    <span>{amenity.name}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Restaurant indicator */}
            {hotel.has_restaurant && (
              <div className="text-sm text-green-600 flex items-center">
                <FaUtensils className="mr-1" />
                Restaurant on-site
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HotelCard;