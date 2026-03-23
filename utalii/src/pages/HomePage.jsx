import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { destinationsAPI } from '../services/api';
import MapView from '../components/MapView';
import DestinationCard from '../components/DestinationCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { FaMapMarkedAlt, FaHotel, FaCamera, FaUtensils } from 'react-icons/fa';
import { GiElephant, GiBeachBucket, GiMountainRoad } from 'react-icons/gi';

const HomePage = () => {
  const [destinations, setDestinations] = useState([]);
  const [featuredDestinations, setFeaturedDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDestinations();
  }, []);

  const fetchDestinations = async () => {
    try {
      const response = await destinationsAPI.getAll();
      setDestinations(response.data);
      // Get first 4 as featured
      setFeaturedDestinations(response.data.slice(0, 4));
    } catch (error) {
      console.error('Error fetching destinations:', error);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: GiElephant,
      title: 'Safari Adventures',
      description: 'Experience the wild in Maasai Mara, Amboseli, and Tsavo'
    },
    {
      icon: GiBeachBucket,
      title: 'Pristine Beaches',
      description: 'Relax on white sandy beaches in Diani, Watamu, and Lamu'
    },
    {
      icon: GiMountainRoad,
      title: 'Mountain Treks',
      description: 'Conquer Mount Kenya and the Aberdares'
    },
    {
      icon: FaUtensils,
      title: 'Local Cuisine',
      description: 'Savor authentic Kenyan dishes and Swahili flavors'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative h-screen min-h-[600px] flex items-center justify-center bg-gradient-to-r from-primary-900 to-primary-700">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1516426122078-c23e76319801?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
            alt="Kenya Safari"
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        
        <div className="container-custom relative z-10 text-center text-white">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 animate-slide-up">
            Discover the Magic of Kenya
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-90">
            From the savannahs of Maasai Mara to the pristine beaches of Diani, 
            experience the adventure of a lifetime
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/destinations" className="btn-primary text-lg px-8 py-3">
              Explore Destinations
            </Link>
            <Link to="/hotels" className="bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 rounded-lg font-medium text-lg transition">
              Find Hotels
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Visit Kenya?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="w-20 h-20 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center group-hover:bg-primary-600 transition-colors">
                  <feature.icon className="text-4xl text-primary-600 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Map Section */}
      <section className="py-16 bg-gray-50">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Explore on the Map</h2>
              <p className="text-gray-600">Click on any marker to discover destinations</p>
            </div>
            <Link to="/destinations" className="text-primary-600 hover:text-primary-700 font-medium">
              View All →
            </Link>
          </div>
          <MapView destinations={destinations} height="500px" />
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <h2 className="text-3xl font-bold text-center mb-4">Featured Destinations</h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            Discover Kenya's most breathtaking locations, from world-famous game reserves to hidden gems
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDestinations.map((destination) => (
              <DestinationCard key={destination.id} destination={destination} />
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">50+</div>
              <div className="text-lg opacity-90">Destinations</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">200+</div>
              <div className="text-lg opacity-90">Hotels</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">10K+</div>
              <div className="text-lg opacity-90">Happy Travelers</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-lg opacity-90">Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-700 to-primary-900 text-white">
        <div className="container-custom text-center">
          <h2 className="text-4xl font-bold mb-4">Ready for Your Kenyan Adventure?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Book your dream safari or beach vacation today. Create memories that will last a lifetime.
          </p>
          <Link to="/destinations" className="bg-white text-primary-700 hover:bg-gray-100 px-8 py-3 rounded-lg font-medium text-lg inline-block transition">
            Start Planning Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;