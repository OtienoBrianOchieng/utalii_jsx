// src/pages/RegisterPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaUser, FaEnvelope, FaPhone, FaLock, FaBuilding, FaGlobe, 
  FaMapMarkerAlt, FaFileAlt, FaIdCard, FaBriefcase, FaFacebook, 
  FaInstagram, FaTwitter, FaLinkedin, FaWhatsapp, FaCheckCircle,
  FaArrowLeft, FaStar, FaUsers, FaDollarSign, FaLanguage
} from 'react-icons/fa';
import { MdVerified, MdAttachMoney } from 'react-icons/md';
import { GiKenya } from 'react-icons/gi';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = 'http://localhost:5000/api';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [userType, setUserType] = useState('tourist');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Tourist Registration Form
  const [touristForm, setTouristForm] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    password: '',
    confirmPassword: '',
    agreed_to_policy: false
  });
  
  // Company Registration Form
  const [companyForm, setCompanyForm] = useState({
    name: '',
    company_name: '',
    description: '',
    email: '',
    phone: '',
    whatsapp: '',
    website: '',
    address: '',
    service_type: '',
    price_range: '',
    min_price: '',
    max_price: '',
    currency: 'KES',
    languages: '',
    group_size_min: '1',
    group_size_max: '50',
    cancellation_policy: '',
    contact_person_name: '',
    contact_person_title: '',
    contact_person_phone: '',
    contact_person_email: '',
    facebook: '',
    instagram: '',
    twitter: '',
    linkedin: '',
    agreed_to_policy: false
  });

  const serviceTypes = ['Safari', 'Beach', 'Cultural', 'Adventure', 'Mountain', 'City Tour', 'Wildlife', 'Hiking'];
  const priceRanges = ['Budget', 'Mid-range', 'Luxury'];

  const handleTouristChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setTouristForm({ ...touristForm, [e.target.name]: value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleCompanyChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setCompanyForm({ ...companyForm, [e.target.name]: value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const validateTourist = () => {
    const newErrors = {};
    if (!touristForm.full_name) newErrors.full_name = 'Full name is required';
    if (!touristForm.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(touristForm.email)) newErrors.email = 'Email is invalid';
    if (!touristForm.password) newErrors.password = 'Password is required';
    else if (touristForm.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (touristForm.password !== touristForm.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!touristForm.agreed_to_policy) newErrors.agreed_to_policy = 'You must agree to the terms';
    return newErrors;
  };

  const validateCompany = () => {
    const newErrors = {};
    if (!companyForm.name) newErrors.name = 'Company name is required';
    if (!companyForm.company_name) newErrors.company_name = 'Legal company name is required';
    if (!companyForm.description) newErrors.description = 'Company description is required';
    if (!companyForm.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(companyForm.email)) newErrors.email = 'Email is invalid';
    if (!companyForm.phone) newErrors.phone = 'Phone number is required';
    if (!companyForm.contact_person_name) newErrors.contact_person_name = 'Contact person name is required';
    if (!companyForm.contact_person_phone) newErrors.contact_person_phone = 'Contact person phone is required';
    if (!companyForm.agreed_to_policy) newErrors.agreed_to_policy = 'You must agree to the terms';
    return newErrors;
  };

  const handleTouristSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateTourist();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    const result = await register({
      full_name: touristForm.full_name,
      email: touristForm.email,
      phone_number: touristForm.phone_number,
      password: touristForm.password,
      agreed_to_policy: touristForm.agreed_to_policy
    });
    setLoading(false);
    
    if (result.success) {
      navigate('/');
    }
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateCompany();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/tour-companies/register`, {
        name: companyForm.name,
        company_name: companyForm.company_name,
        description: companyForm.description,
        email: companyForm.email,
        phone: companyForm.phone,
        whatsapp: companyForm.whatsapp,
        website: companyForm.website,
        address: companyForm.address,
        service_type: companyForm.service_type,
        price_range: companyForm.price_range,
        min_price: parseFloat(companyForm.min_price) || 0,
        max_price: parseFloat(companyForm.max_price) || 0,
        currency: companyForm.currency,
        languages: companyForm.languages,
        group_size_min: parseInt(companyForm.group_size_min) || 1,
        group_size_max: parseInt(companyForm.group_size_max) || 50,
        cancellation_policy: companyForm.cancellation_policy,
        contact_person_name: companyForm.contact_person_name,
        contact_person_title: companyForm.contact_person_title,
        contact_person_phone: companyForm.contact_person_phone,
        contact_person_email: companyForm.contact_person_email,
        facebook: companyForm.facebook,
        instagram: companyForm.instagram,
        twitter: companyForm.twitter,
        linkedin: companyForm.linkedin,
        agreed_to_policy: companyForm.agreed_to_policy
      });
      
      if (response.data) {
        toast.success('Registration submitted! Awaiting admin verification.');
        setTimeout(() => navigate('/login'), 3000);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
      <div className="container-custom max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-4">
            <FaArrowLeft size={16} /> Back to Home
          </Link>
          <div className="flex justify-center mb-4">
            <GiKenya className="text-5xl text-primary-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Join Kenya Explorer</h1>
          <p className="text-gray-600">Create an account to start your Kenyan adventure</p>
        </div>

        {/* User Type Toggle */}
        <div className="flex gap-4 bg-white p-1 rounded-xl shadow-sm max-w-md mx-auto mb-8">
          <button
            onClick={() => setUserType('tourist')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition-all ${
              userType === 'tourist' 
                ? 'bg-primary-600 text-white shadow-md' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FaUser size={18} /> Tourist
          </button>
          <button
            onClick={() => setUserType('company')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition-all ${
              userType === 'company' 
                ? 'bg-primary-600 text-white shadow-md' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FaBuilding size={18} /> Tour Company
          </button>
        </div>

        {/* Tourist Registration Form */}
        {userType === 'tourist' && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-primary-600 to-primary-500 px-8 py-6">
              <h2 className="text-2xl font-bold text-white">Create Tourist Account</h2>
              <p className="text-primary-100 mt-1">Start exploring Kenya's amazing destinations</p>
            </div>
            
            <form onSubmit={handleTouristSubmit} className="p-8 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                    <FaUser size={14} className="text-gray-400" /> Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={touristForm.full_name}
                    onChange={handleTouristChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                      errors.full_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="John Doe"
                  />
                  {errors.full_name && <p className="mt-1 text-sm text-red-500">{errors.full_name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                    <FaEnvelope size={14} className="text-gray-400" /> Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={touristForm.email}
                    onChange={handleTouristChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                      errors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="you@example.com"
                  />
                  {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                    <FaPhone size={14} className="text-gray-400" /> Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone_number"
                    value={touristForm.phone_number}
                    onChange={handleTouristChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="+254 700 000000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                    <FaLock size={14} className="text-gray-400" /> Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={touristForm.password}
                    onChange={handleTouristChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                      errors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="••••••••"
                  />
                  <p className="mt-1 text-xs text-gray-500">Must be at least 8 characters</p>
                  {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                    <FaLock size={14} className="text-gray-400" /> Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={touristForm.confirmPassword}
                    onChange={handleTouristChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 ${
                      errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="••••••••"
                  />
                  {errors.confirmPassword && <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>}
                </div>
              </div>

              <div className="flex items-start">
                <input
                  type="checkbox"
                  name="agreed_to_policy"
                  checked={touristForm.agreed_to_policy}
                  onChange={handleTouristChange}
                  className="mt-1 h-4 w-4 text-primary-600 rounded border-gray-300"
                />
                <div className="ml-3">
                  <label className="text-sm text-gray-700">
                    I agree to the <Link to="/terms" className="text-primary-600 hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-primary-600 hover:underline">Privacy Policy</Link>
                  </label>
                  {errors.agreed_to_policy && <p className="mt-1 text-sm text-red-500">{errors.agreed_to_policy}</p>}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-primary-600 to-primary-500 text-white py-3 rounded-lg font-semibold hover:from-primary-700 hover:to-primary-600 transition shadow-md disabled:opacity-70"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Creating Account...
                  </div>
                ) : (
                  'Create Tourist Account'
                )}
              </button>

              <div className="text-center">
                <p className="text-gray-600">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                    Sign in here
                  </Link>
                </p>
              </div>
            </form>
          </div>
        )}

        {/* Company Registration Form */}
        {userType === 'company' && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-primary-600 to-primary-500 px-8 py-6">
              <h2 className="text-2xl font-bold text-white">Register Your Tour Company</h2>
              <p className="text-primary-100 mt-1">Reach thousands of travelers looking for authentic Kenyan experiences</p>
              <div className="mt-3 flex gap-3">
                <span className="inline-flex items-center gap-1 bg-white/20 text-white text-xs px-2 py-1 rounded-full"><FaCheckCircle size={10} /> Free Listing</span>
                <span className="inline-flex items-center gap-1 bg-white/20 text-white text-xs px-2 py-1 rounded-full"><FaCheckCircle size={10} /> Verified Badge</span>
                <span className="inline-flex items-center gap-1 bg-white/20 text-white text-xs px-2 py-1 rounded-full"><FaCheckCircle size={10} /> Direct Bookings</span>
              </div>
            </div>
            
            <form onSubmit={handleCompanySubmit} className="p-8 space-y-6">
              {/* Basic Information */}
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                  <FaBuilding className="text-primary-500" /> Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Name <span className="text-red-500">*</span></label>
                    <input type="text" name="name" value={companyForm.name} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="e.g., Walvis Tours" />
                    {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Legal Company Name <span className="text-red-500">*</span></label>
                    <input type="text" name="company_name" value={companyForm.company_name} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Walvis Tours and Travels Ltd" />
                    {errors.company_name && <p className="mt-1 text-sm text-red-500">{errors.company_name}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Description <span className="text-red-500">*</span></label>
                    <textarea name="description" rows="3" value={companyForm.description} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Tell travelers about your company, services, and what makes you unique..."></textarea>
                    {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description}</p>}
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                  <FaPhone className="text-primary-500" /> Contact Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
                    <input type="email" name="email" value={companyForm.email} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="info@company.com" />
                    {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone <span className="text-red-500">*</span></label>
                    <input type="tel" name="phone" value={companyForm.phone} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="+254 700 000000" />
                    {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                    <input type="text" name="whatsapp" value={companyForm.whatsapp} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="+254 700 000000" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                    <input type="url" name="website" value={companyForm.website} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="https://www.company.com" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Physical Address</label>
                    <input type="text" name="address" value={companyForm.address} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Nairobi, Kenya" />
                  </div>
                </div>
              </div>

              {/* Service Details */}
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                  <FaBriefcase className="text-primary-500" /> Service Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Service Type</label>
                    <select name="service_type" value={companyForm.service_type} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                      <option value="">Select Service Type</option>
                      {serviceTypes.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price Range</label>
                    <select name="price_range" value={companyForm.price_range} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                      <option value="">Select Price Range</option>
                      {priceRanges.map(range => <option key={range} value={range}>{range}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Min Price (per person)</label>
                    <input type="number" name="min_price" value={companyForm.min_price} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="100" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Price (per person)</label>
                    <input type="number" name="max_price" value={companyForm.max_price} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="5000" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                    <select name="currency" value={companyForm.currency} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                      <option value="KES">KES - Kenyan Shilling</option>
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                      <FaLanguage size={14} /> Languages Spoken
                    </label>
                    <input type="text" name="languages" value={companyForm.languages} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="English, Swahili, French" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                      <FaUsers size={14} /> Min Group Size
                    </label>
                    <input type="number" name="group_size_min" value={companyForm.group_size_min} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                      <FaUsers size={14} /> Max Group Size
                    </label>
                    <input type="number" name="group_size_max" value={companyForm.group_size_max} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                </div>
              </div>

              {/* Contact Person */}
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                  <FaIdCard className="text-primary-500" /> Contact Person <span className="text-red-500">*</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                    <input type="text" name="contact_person_name" value={companyForm.contact_person_name} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="John Doe" />
                    {errors.contact_person_name && <p className="mt-1 text-sm text-red-500">{errors.contact_person_name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input type="text" name="contact_person_title" value={companyForm.contact_person_title} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Tour Manager" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone <span className="text-red-500">*</span></label>
                    <input type="tel" name="contact_person_phone" value={companyForm.contact_person_phone} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="+254 700 000000" />
                    {errors.contact_person_phone && <p className="mt-1 text-sm text-red-500">{errors.contact_person_phone}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input type="email" name="contact_person_email" value={companyForm.contact_person_email} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="contact@company.com" />
                  </div>
                </div>
              </div>

              {/* Social Media */}
              <div className="border-b border-gray-200 pb-6">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                  <FaGlobe className="text-primary-500" /> Social Media
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><FaFacebook size={14} className="text-blue-600" /> Facebook</label>
                    <input type="url" name="facebook" value={companyForm.facebook} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="https://facebook.com/company" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><FaInstagram size={14} className="text-pink-600" /> Instagram</label>
                    <input type="url" name="instagram" value={companyForm.instagram} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="https://instagram.com/company" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><FaTwitter size={14} className="text-blue-400" /> Twitter/X</label>
                    <input type="url" name="twitter" value={companyForm.twitter} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="https://twitter.com/company" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><FaLinkedin size={14} className="text-blue-700" /> LinkedIn</label>
                    <input type="url" name="linkedin" value={companyForm.linkedin} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="https://linkedin.com/company/company" />
                  </div>
                </div>
              </div>

              {/* Cancellation Policy */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cancellation Policy</label>
                <textarea name="cancellation_policy" rows="2" value={companyForm.cancellation_policy} onChange={handleCompanyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="e.g., Free cancellation up to 7 days before the tour"></textarea>
              </div>

              {/* Terms Agreement */}
              <div className="flex items-start">
                <input
                  type="checkbox"
                  name="agreed_to_policy"
                  checked={companyForm.agreed_to_policy}
                  onChange={handleCompanyChange}
                  className="mt-1 h-4 w-4 text-primary-600 rounded border-gray-300"
                />
                <div className="ml-3">
                  <label className="text-sm text-gray-700">
                    I confirm that all information is accurate and I agree to the <Link to="/terms" className="text-primary-600 hover:underline">Terms of Service</Link>
                  </label>
                  {errors.agreed_to_policy && <p className="mt-1 text-sm text-red-500">{errors.agreed_to_policy}</p>}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-primary-600 to-primary-500 text-white py-3 rounded-lg font-semibold hover:from-primary-700 hover:to-primary-600 transition shadow-md disabled:opacity-70"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Submitting Registration...
                  </div>
                ) : (
                  'Register Your Tour Company'
                )}
              </button>

              <div className="text-center">
                <p className="text-gray-600">
                  Already have a company account?{' '}
                  <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                    Sign in here
                  </Link>
                </p>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;