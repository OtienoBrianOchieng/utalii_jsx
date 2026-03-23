import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaHotel } from 'react-icons/fa';

const DestinationCard = ({ destination }) => {
  const primaryImage = destination.images?.find(img => img.is_primary) || destination.images?.[0];

  return (
    <Link to={`/destinations/${destination.id}`} className="block">
      <div className="card group">
        {/* Image */}
        <div className="relative h-48 overflow-hidden">
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={destination.name}
              className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400">No image</span>
            </div>
          )}
          
          {/* Category Badge */}
          <div className="absolute top-3 left-3">
            <span className="badge badge-primary">
              {destination.category}
            </span>
          </div>

          {/* Rating */}
          {destination.average_rating && (
            <div className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 flex items-center shadow-md">
              <FaStar className="text-yellow-400 mr-1" />
              <span className="text-sm font-medium">{destination.average_rating}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition">
            {destination.name}
          </h3>
          
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {destination.description}
          </p>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-gray-500">
              <FaMapMarkerAlt className="mr-1 text-primary-500" />
              <span>{destination.region}</span>
            </div>
            
            <div className="flex items-center text-gray-500">
              <FaHotel className="mr-1 text-primary-500" />
              <span>{destination.hotel_count} Hotels</span>
            </div>
          </div>

          {/* Review Count */}
          {destination.review_count > 0 && (
            <div className="mt-2 text-xs text-gray-500">
              {destination.review_count} {destination.review_count === 1 ? 'review' : 'reviews'}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default DestinationCard;