// src/pages/DestinationsPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { destinationsAPI } from '../services/api';
import DestinationCard from '../components/DestinationCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  FaSearch, FaFilter, FaTimes, FaMapMarkerAlt, 
  FaStar, FaTree, FaMountain, FaUmbrellaBeach, 
  FaLandmark, FaCompass, FaArrowRight 
} from 'react-icons/fa';
import { GiElephant, GiBeachBag, GiKenya } from 'react-icons/gi';

const DestinationsPage = () => {
  const [destinations, setDestinations] = useState([]);
  const [filteredDestinations, setFilteredDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [filters, setFilters] = useState({
    category: '',
    region: '',
    search: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  // Category icons mapping
  const categoryIcons = {
    'National Park': <GiElephant className="text-2xl" />,
    'Beach': <GiBeachBag className="text-2xl" />,
    'Mountain': <FaMountain className="text-2xl" />,
    'Cultural': <FaLandmark className="text-2xl" />,
    'default': <FaMapMarkerAlt className="text-2xl" />
  };

  // Category colors for badges
  const categoryColors = {
    'National Park': 'bg-green-100 text-green-800 border-green-200',
    'Beach': 'bg-blue-100 text-blue-800 border-blue-200',
    'Mountain': 'bg-purple-100 text-purple-800 border-purple-200',
    'Cultural': 'bg-orange-100 text-orange-800 border-orange-200',
    'default': 'bg-gray-100 text-gray-800 border-gray-200'
  };

  useEffect(() => {
    fetchDestinations();
    fetchFilters();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, destinations]);

  const fetchDestinations = async () => {
    try {
      const response = await destinationsAPI.getAll();
      setDestinations(response.data);
      setFilteredDestinations(response.data);
    } catch (error) {
      console.error('Error fetching destinations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const [categoriesRes, regionsRes] = await Promise.all([
        destinationsAPI.getCategories(),
        destinationsAPI.getRegions()
      ]);
      setCategories(categoriesRes.data || []);
      setRegions(regionsRes.data || []);
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...destinations];

    if (filters.category) {
      filtered = filtered.filter(d => d.category === filters.category);
    }

    if (filters.region) {
      filtered = filtered.filter(d => d.region === filters.region);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(d => 
        d.name.toLowerCase().includes(searchLower) ||
        d.description.toLowerCase().includes(searchLower)
      );
    }

    setFilteredDestinations(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    if (key === 'category') {
      setActiveCategory(value === '' ? 'all' : value);
    }
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      region: '',
      search: ''
    });
    setActiveCategory('all');
  };

  // Featured stats
  const stats = [
    { label: 'Destinations', value: destinations.length, icon: <FaMapMarkerAlt /> },
    { label: 'National Parks', value: destinations.filter(d => d.category === 'National Park').length, icon: <GiElephant /> },
    { label: 'Beaches', value: destinations.filter(d => d.category === 'Beach').length, icon: <GiBeachBag /> },
    { label: 'Cultural Sites', value: destinations.filter(d => d.category === 'Cultural').length, icon: <FaLandmark /> },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section - Enhanced */}
      <section className="relative bg-gradient-to-r from-primary-700 via-primary-600 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-yellow-400 rounded-full blur-3xl"></div>
        </div>
        
        <div className="container-custom py-16 md:py-20 relative">
          <div className="max-w-3xl">
            <div className="flex items-center space-x-2 mb-4">
              <GiKenya className="text-3xl" />
              <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">Discover Kenya</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
              Explore Kenya's
              <span className="block text-yellow-300">Incredible Destinations</span>
            </h1>
            <p className="text-lg md:text-xl opacity-90 max-w-2xl">
              From the wild savannahs of Maasai Mara to the pristine beaches of Diani, 
              discover the magic of Kenya's most beautiful locations.
            </p>
          </div>
        </div>
        
        {/* Decorative Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="w-full">
            <path fill="#f9fafb" fillOpacity="1" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,154.7C960,171,1056,181,1152,165.3C1248,149,1344,107,1392,85.3L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container-custom -mt-16 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg p-4 text-center transform hover:scale-105 transition duration-300">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-2 text-primary-600 text-xl">
                {stat.icon}
              </div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Search and Filters Section */}
      <section className="py-8 sticky top-0 bg-white/95 backdrop-blur-sm z-40 shadow-sm">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Bar - Enhanced */}
            <div className="flex-1 relative">
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, description, or location..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
              />
              {filters.search && (
                <button
                  onClick={() => handleFilterChange('search', '')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <FaTimes />
                </button>
              )}
            </div>

            {/* Filter Toggle Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden bg-gray-100 px-5 py-3 rounded-xl flex items-center justify-center space-x-2 hover:bg-gray-200 transition"
            >
              <FaFilter />
              <span>Filters</span>
              {(filters.category || filters.region) && (
                <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
              )}
            </button>

            {/* Desktop Filters */}
            <div className="hidden md:flex gap-3">
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="px-4 py-3 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-primary-500 cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={filters.region}
                onChange={(e) => handleFilterChange('region', e.target.value)}
                className="px-4 py-3 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-primary-500 cursor-pointer"
              >
                <option value="">All Regions</option>
                {regions.map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>

              {(filters.category || filters.region || filters.search) && (
                <button
                  onClick={clearFilters}
                  className="px-5 py-3 rounded-xl text-primary-600 hover:bg-primary-50 transition font-medium"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Mobile Filters Panel */}
          {showFilters && (
            <div className="md:hidden mt-4 p-4 bg-gray-50 rounded-xl space-y-3 animate-fade-in">
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={filters.region}
                onChange={(e) => handleFilterChange('region', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200"
              >
                <option value="">All Regions</option>
                {regions.map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={clearFilters}
                  className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 font-medium"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowFilters(false)}
                  className="flex-1 py-3 rounded-xl bg-primary-600 text-white font-medium"
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Category Pills - Quick Filters */}
      <section className="py-6 bg-white border-b">
        <div className="container-custom">
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => {
                handleFilterChange('category', '');
                setActiveCategory('all');
              }}
              className={`px-5 py-2 rounded-full transition-all duration-300 flex items-center space-x-2 ${
                activeCategory === 'all'
                  ? 'bg-primary-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FaCompass className="text-sm" />
              <span>All</span>
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => {
                  handleFilterChange('category', cat === activeCategory ? '' : cat);
                  setActiveCategory(cat === activeCategory ? 'all' : cat);
                }}
                className={`px-5 py-2 rounded-full transition-all duration-300 flex items-center space-x-2 ${
                  activeCategory === cat
                    ? 'bg-primary-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="text-lg">{categoryIcons[cat]?.props.children || '📍'}</span>
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="py-12">
        <div className="container-custom">
          {/* Results Header */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                {filteredDestinations.length} Amazing Destinations
              </h2>
              <p className="text-gray-500 mt-1">
                Discover the best places to visit in Kenya
              </p>
            </div>
            
            {/* Active Filters Display */}
            {(filters.category || filters.region) && (
              <div className="flex flex-wrap gap-2 mt-3 md:mt-0">
                {filters.category && (
                  <span className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm flex items-center gap-1">
                    {categoryIcons[filters.category]?.props.children || '📍'}
                    {filters.category}
                    <button onClick={() => handleFilterChange('category', '')} className="ml-1 hover:text-primary-900">
                      ×
                    </button>
                  </span>
                )}
                {filters.region && (
                  <span className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm flex items-center gap-1">
                    📍 {filters.region}
                    <button onClick={() => handleFilterChange('region', '')} className="ml-1 hover:text-primary-900">
                      ×
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Destinations Grid */}
          {filteredDestinations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredDestinations.map((destination) => (
                <DestinationCard key={destination.id} destination={destination} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-2xl">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaSearch className="text-4xl text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No destinations found</h3>
              <p className="text-gray-500 mb-6">We couldn't find any destinations matching your criteria</p>
              <button
                onClick={clearFilters}
                className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="container-custom text-center">
          <h2 className="text-3xl font-bold mb-4">Ready for Your Kenyan Adventure?</h2>
          <p className="text-lg opacity-90 mb-6 max-w-2xl mx-auto">
            Book your dream safari or beach vacation today. Create memories that will last a lifetime.
          </p>
          <Link
            to="/"
            className="inline-flex items-center space-x-2 bg-white text-primary-600 px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition"
          >
            <span>Explore on Map</span>
            <FaArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default DestinationsPage;