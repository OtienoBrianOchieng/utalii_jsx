// src/pages/CompaniesPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  FaStar, FaBus, FaSearch, FaFilter, FaTimes, FaUsers, 
  FaMapMarkerAlt, FaGlobe, FaPhone, FaEnvelope, FaWhatsapp,
  FaFacebook, FaInstagram, FaTwitter, FaLinkedin, FaYoutube,
  FaMoneyBillWave, FaPercent, FaGift, FaTag, FaBuilding,
  FaInfoCircle, FaChevronLeft, FaChevronRight, FaEye
} from 'react-icons/fa';
import { MdVerified, MdAttachMoney, MdLocationOn } from 'react-icons/md';
import { GiKenya } from 'react-icons/gi';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const CompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [originalCompanies, setOriginalCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [budgetFilter, setBudgetFilter] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  
  const [filters, setFilters] = useState({
    service_type: '',
    price_range: '',
    min_rating: '',
    has_discount: false
  });

  const serviceTypes = ['Safari', 'Beach', 'Cultural', 'Adventure', 'Mountain', 'City Tour', 'Wildlife', 'Hiking'];
  const priceRanges = ['Budget', 'Mid-range', 'Luxury'];

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    applyFilters();
    setCurrentPage(1);
  }, [searchTerm, filters, budgetFilter, originalCompanies]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/tour-companies/`);
      setCompanies(response.data);
      setOriginalCompanies(response.data);
    } catch (error) {
      console.error('Error fetching companies:', error);
      toast.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...originalCompanies];

    if (searchTerm) {
      filtered = filtered.filter(company => 
        company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (company.service_type && company.service_type.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (company.description && company.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (filters.service_type) {
      filtered = filtered.filter(company => company.service_type === filters.service_type);
    }

    if (filters.price_range) {
      filtered = filtered.filter(company => company.price_range === filters.price_range);
    }

    if (filters.min_rating) {
      filtered = filtered.filter(company => (company.rating || 0) >= parseInt(filters.min_rating));
    }

    if (filters.has_discount) {
      filtered = filtered.filter(company => company.active_discounts && company.active_discounts.length > 0);
    }

    if (budgetFilter) {
      const budget = parseInt(budgetFilter);
      filtered = filtered.filter(company => (company.min_price || 0) <= budget);
    }

    setCompanies(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setBudgetFilter('');
    setFilters({
      service_type: '',
      price_range: '',
      min_rating: '',
      has_discount: false
    });
  };

  const handleViewDetails = (company) => {
    setSelectedCompany(company);
    setShowDetailsModal(true);
  };

  // Pagination calculations
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCompanies = companies.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(companies.length / itemsPerPage);

  const getRatingStars = (rating) => {
    const fullStars = Math.floor(rating || 0);
    return (
      <div className="flex items-center">
        {[...Array(fullStars)].map((_, i) => (
          <FaStar key={i} className="text-yellow-400 text-xs" />
        ))}
        {[...Array(5 - fullStars)].map((_, i) => (
          <FaStar key={i} className="text-gray-300 text-xs" />
        ))}
        <span className="ml-1 text-xs font-medium text-gray-600">{rating?.toFixed(1) || 'New'}</span>
      </div>
    );
  };

  const getDiscountBadge = (company) => {
    if (company.active_discounts && company.active_discounts.length > 0) {
      const discount = company.active_discounts[0];
      if (discount.discount_type === 'percentage') {
        return <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs"><FaPercent size={10} /> {discount.percentage_off}% OFF</span>;
      } else if (discount.discount_type === 'fixed_amount') {
        return <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs"><FaTag size={10} /> {discount.currency} {discount.fixed_amount_off} OFF</span>;
      }
    }
    return null;
  };

  return (
    <div className="min-h-screen mt-20 bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-500 text-white py-12">
        <div className="container-custom">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">Tour Companies in Kenya</h1>
            <p className="text-primary-100 mb-4">
              Discover and connect with Kenya's best tour operators. Find the perfect company for your safari, beach vacation, or cultural tour.
            </p>
            <div className="flex justify-center gap-4 text-sm">
              <span className="flex items-center gap-1"><MdVerified size={14} /> Verified</span>
              <span className="flex items-center gap-1"><FaStar size={12} /> Trusted Reviews</span>
              <span className="flex items-center gap-1"><FaTag size={12} /> Exclusive Deals</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters Section */}
      <div className="sticky top-16 bg-white shadow-sm z-30 py-3">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search by company name or service type..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gray-100 rounded-lg hover:bg-gray-200 transition text-sm"
            >
              <FaFilter size={14} /> Filters {showFilters ? <FaTimes size={12} /> : null}
            </button>
          </div>

          {showFilters && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg grid grid-cols-2 md:grid-cols-5 gap-3">
              <select
                className="px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500"
                value={filters.service_type}
                onChange={(e) => setFilters({...filters, service_type: e.target.value})}
              >
                <option value="">All Services</option>
                {serviceTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
              <select
                className="px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500"
                value={filters.price_range}
                onChange={(e) => setFilters({...filters, price_range: e.target.value})}
              >
                <option value="">All Prices</option>
                {priceRanges.map(range => <option key={range} value={range}>{range}</option>)}
              </select>
              <select
                className="px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500"
                value={filters.min_rating}
                onChange={(e) => setFilters({...filters, min_rating: e.target.value})}
              >
                <option value="">Any Rating</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
              </select>
              <input
                type="number"
                placeholder="Max Budget"
                className="px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500"
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
              />
              <button
                onClick={() => setFilters({...filters, has_discount: !filters.has_discount})}
                className={`px-3 py-2 rounded-lg text-sm transition ${filters.has_discount ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                <FaPercent className="inline mr-1" size={12} /> Deals
              </button>
            </div>
          )}

          {/* Active Filters Display */}
          {(searchTerm || filters.service_type || filters.price_range || filters.min_rating || filters.has_discount || budgetFilter) && (
            <div className="flex flex-wrap gap-2 mt-3">
              {searchTerm && <FilterChip label={`Search: ${searchTerm}`} onRemove={() => setSearchTerm('')} />}
              {filters.service_type && <FilterChip label={filters.service_type} onRemove={() => setFilters({...filters, service_type: ''})} />}
              {filters.price_range && <FilterChip label={filters.price_range} onRemove={() => setFilters({...filters, price_range: ''})} />}
              {filters.min_rating && <FilterChip label={`${filters.min_rating}+ Stars`} onRemove={() => setFilters({...filters, min_rating: ''})} />}
              {filters.has_discount && <FilterChip label="Has Discounts" onRemove={() => setFilters({...filters, has_discount: false})} />}
              {budgetFilter && <FilterChip label={`Budget: ${budgetFilter}`} onRemove={() => setBudgetFilter('')} />}
              <button onClick={clearFilters} className="text-red-600 hover:text-red-700 text-xs px-2">Clear all</button>
            </div>
          )}
        </div>
      </div>

      {/* Results Count and Items Per Page */}
      <div className="container-custom py-4 flex justify-between items-center">
        <p className="text-sm text-gray-600">
          <span className="font-semibold">{companies.length}</span> tour compan{companies.length !== 1 ? 'ies' : 'y'} found
        </p>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Show:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
            className="border border-gray-300 rounded-lg px-2 py-1 text-sm"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      {/* Companies Table - Clean List View */}
      <div className="container-custom pb-8">
        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner size="xl" /></div>
        ) : companies.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl">
            <FaBus className="text-5xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No companies found</h3>
            <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
            <button onClick={clearFilters} className="mt-4 px-5 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm">Clear Filters</button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-12 gap-3 bg-gray-50 px-4 py-3 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase">
                <div className="col-span-4">Company</div>
                <div className="col-span-2">Service Type</div>
                <div className="col-span-2">Price Range</div>
                <div className="col-span-1">Rating</div>
                <div className="col-span-2">Contact</div>
                <div className="col-span-1 text-center">Action</div>
              </div>

              {/* Table Rows */}
              <div className="divide-y divide-gray-100">
                {currentCompanies.map((company) => (
                  <div key={company.id} className="block md:grid md:grid-cols-12 gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
                    {/* Company Info */}
                    <div className="col-span-4 mb-2 md:mb-0">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                          {company.logo ? (
                            <img src={company.logo} alt={company.name} className="w-full h-full rounded-lg object-cover" />
                          ) : (
                            <FaBus className="text-primary-500" size={18} />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-gray-900 text-sm">{company.name}</h3>
                            {company.is_verified && <MdVerified size={14} className="text-green-500" />}
                            {getDiscountBadge(company)}
                          </div>
                          <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{company.service_type || 'Tour Operator'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Service Type (desktop only) */}
                    <div className="col-span-2 hidden md:flex items-center text-sm text-gray-600">
                      {company.service_type || '—'}
                    </div>

                    {/* Price Range */}
                    <div className="col-span-2 flex items-center gap-2 text-sm">
                      <MdAttachMoney size={14} className="text-gray-400" />
                      <span className="text-gray-700">{company.min_price} - {company.max_price} {company.currency}</span>
                    </div>

                    {/* Rating */}
                    <div className="col-span-1 flex items-center">
                      {getRatingStars(company.rating)}
                    </div>

                    {/* Contact */}
                    <div className="col-span-2 flex items-center gap-2">
                      {company.phone && <a href={`tel:${company.phone}`} className="text-gray-500 hover:text-primary-600 transition" title="Call"><FaPhone size={14} /></a>}
                      {company.email && <a href={`mailto:${company.email}`} className="text-gray-500 hover:text-primary-600 transition" title="Email"><FaEnvelope size={14} /></a>}
                      {company.whatsapp && <a href={company.whatsapp} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-green-500 transition" title="WhatsApp"><FaWhatsapp size={14} /></a>}
                      {company.website && <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-600 transition" title="Website"><FaGlobe size={14} /></a>}
                    </div>

                    {/* Action */}
                    <div className="col-span-1 flex items-center justify-start md:justify-center mt-2 md:mt-0">
                      <button
                        onClick={() => handleViewDetails(company)}
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-primary-600 hover:text-white transition text-xs font-medium flex items-center gap-1"
                      >
                        <FaEye size={12} /> View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-6">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  <FaChevronLeft size={12} />
                </button>
                <div className="flex gap-1">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 rounded-lg text-sm transition ${
                          currentPage === pageNum
                            ? 'bg-primary-600 text-white'
                            : 'border border-gray-300 hover:bg-gray-100 text-gray-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  <FaChevronRight size={12} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Company Details Modal */}
      {showDetailsModal && selectedCompany && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowDetailsModal(false)}></div>
          
          <div className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 bg-white shadow-2xl overflow-y-auto">
            <div className="sticky top-0 bg-white border-b z-10 px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                  {selectedCompany.logo ? (
                    <img src={selectedCompany.logo} alt={selectedCompany.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <FaBus className="text-primary-600 text-xl" />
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

            <div className="p-6 space-y-5">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">About</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{selectedCompany.description}</p>
              </div>

              {selectedCompany.active_discounts && selectedCompany.active_discounts.length > 0 && (
                <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FaGift className="text-red-500" />
                    <h3 className="font-semibold text-gray-900">Active Discounts!</h3>
                  </div>
                  {selectedCompany.active_discounts.map((discount, idx) => (
                    <div key={idx} className="text-sm">
                      <span className="font-medium">{discount.name}</span>: 
                      {discount.discount_type === 'percentage' && ` ${discount.percentage_off}% OFF`}
                      {discount.discount_type === 'fixed_amount' && ` ${discount.currency} ${discount.fixed_amount_off} OFF`}
                    </div>
                  ))}
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Contact Information</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {selectedCompany.phone && <div className="flex items-center gap-2"><FaPhone className="text-gray-400" /> {selectedCompany.phone}</div>}
                  {selectedCompany.email && <div className="flex items-center gap-2"><FaEnvelope className="text-gray-400" /> {selectedCompany.email}</div>}
                  {selectedCompany.website && <div className="flex items-center gap-2"><FaGlobe className="text-gray-400" /> <a href={selectedCompany.website} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Visit Website</a></div>}
                  {selectedCompany.whatsapp && <div className="flex items-center gap-2"><FaWhatsapp className="text-green-500" /> <a href={selectedCompany.whatsapp} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></div>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500">Service Type</p><p className="font-medium text-sm">{selectedCompany.service_type || 'N/A'}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500">Price Range</p><p className="font-medium text-sm">{selectedCompany.price_range}</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500">Group Size</p><p className="font-medium text-sm">{selectedCompany.group_size_min || 1}-{selectedCompany.group_size_max || 50} people</p></div>
                <div className="p-3 bg-gray-50 rounded-lg"><p className="text-xs text-gray-500">Rating</p>{getRatingStars(selectedCompany.rating)}</div>
              </div>

              {(selectedCompany.facebook || selectedCompany.instagram || selectedCompany.twitter) && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Follow Us</h3>
                  <div className="flex gap-2">
                    {selectedCompany.facebook && <a href={selectedCompany.facebook} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center"><FaFacebook size={14} /></a>}
                    {selectedCompany.instagram && <a href={selectedCompany.instagram} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-pink-50 text-pink-600 rounded-full flex items-center justify-center"><FaInstagram size={14} /></a>}
                    {selectedCompany.twitter && <a href={selectedCompany.twitter} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-sky-50 text-sky-500 rounded-full flex items-center justify-center"><FaTwitter size={14} /></a>}
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t">
              <Link
                to="/login"
                className="block w-full py-2.5 bg-primary-600 text-white text-center rounded-lg hover:bg-primary-700 transition font-medium text-sm"
              >
                Login to Book This Tour
              </Link>
              <p className="text-center text-xs text-gray-500 mt-2">Create an account to book tours and get personalized quotes</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Filter Chip Component
const FilterChip = ({ label, onRemove }) => (
  <div className="flex items-center gap-2 bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-xs">
    <span>{label}</span>
    <button onClick={onRemove} className="hover:bg-primary-100 rounded-full p-0.5">
      <FaTimes size={10} />
    </button>
  </div>
);

export default CompaniesPage;