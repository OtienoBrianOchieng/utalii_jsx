// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaUsers, FaHotel, FaMapMarkedAlt, FaCalendarCheck, 
  FaEdit, FaTrash, FaEye, FaCheckCircle, FaTimesCircle, 
  FaSearch, FaPlus, FaTimes, FaStar, FaClock, FaSignOutAlt,
  FaSave, FaUserPlus, FaBars, FaBuilding, FaMapPin,
  FaBus, FaGlobe, FaPhone, FaEnvelope, FaWhatsapp,
  FaFacebook, FaInstagram, FaTwitter, FaCheck, FaBan,
  FaLinkedin, FaYoutube, FaTiktok
} from 'react-icons/fa';
import { MdAttachMoney, MdLocationOn, MdVerified } from 'react-icons/md';
import { GiKenya } from 'react-icons/gi';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const API_BASE_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDestinationId, setSelectedDestinationId] = useState('');
  
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [tourCompanies, setTourCompanies] = useState([]);
  const [tourBookings, setTourBookings] = useState([]);
  
  const [formData, setFormData] = useState({
    // User form
    full_name: '', email: '', password: '', phone_number: '', user_type: 'visitor',
    // Destination form
    name: '', description: '', category: '', region: '', latitude: '', longitude: '',
    best_time_to_visit: '', entry_fee: '', opening_hours: '', website: '',
    // Hotel form
    price_range: '', rating: '', address: '', destination_id: '', phone: '', hotel_email: '',
    // Tour Company form
    company_name: '', company_description: '', service_type: '', company_price_range: '',
    min_price: '', max_price: '', company_phone: '', company_email: '', company_website: '',
    address: '', established_year: '', license_number: '', languages: '',
    group_size_min: '', group_size_max: '', cancellation_policy: '',
    contact_person_name: '', contact_person_title: '', contact_person_phone: '', contact_person_email: '',
    facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '', tiktok: '', whatsapp: '',
    is_verified: true, is_active: true
  });

  const token = localStorage.getItem('token');

  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'destinations') {
        const res = await api.get('/destinations/');
        setDestinations(res.data);
      } else if (activeTab === 'hotels') {
        const res = await api.get('/hotels/');
        setHotels(res.data);
      } else if (activeTab === 'bookings') {
        const res = await api.get('/bookings/admin/all');
        setBookings(res.data);
      } else if (activeTab === 'users') {
        const res = await api.get('/auth/admin/users');
        setUsers(res.data);
      } else if (activeTab === 'tour-companies') {
        const res = await api.get('/tour-companies/admin/companies');
        setTourCompanies(res.data);
      } else if (activeTab === 'tour-bookings') {
        const res = await api.get('/tour-companies/admin/bookings');
        setTourBookings(res.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      if (activeTab === 'destinations') {
        await api.post('/destinations/admin/destinations', formData);
        toast.success('Destination created successfully');
      } else if (activeTab === 'hotels') {
        if (!formData.destination_id && !selectedDestinationId) {
          toast.error('Please select a destination for this hotel');
          setLoading(false);
          return;
        }
        const hotelData = {
          name: formData.name,
          description: formData.description,
          address: formData.address,
          destination_id: formData.destination_id || selectedDestinationId,
          price_range: formData.price_range,
          rating: formData.rating,
          latitude: formData.latitude,
          longitude: formData.longitude,
          phone: formData.phone,
          email: formData.hotel_email,
          website: formData.website
        };
        await api.post('/hotels/admin/hotels', hotelData);
        toast.success('Hotel created successfully');
      } else if (activeTab === 'users') {
        await api.post('/auth/register', { ...formData, agreed_to_policy: true });
        toast.success('User created successfully');
      } else if (activeTab === 'tour-companies') {
        const companyData = {
          name: formData.company_name,
          company_name: formData.company_name,
          description: formData.company_description,
          service_type: formData.service_type,
          price_range: formData.company_price_range,
          min_price: parseFloat(formData.min_price) || 0,
          max_price: parseFloat(formData.max_price) || 0,
          email: formData.company_email,
          phone: formData.company_phone,
          whatsapp: formData.whatsapp,
          website: formData.company_website,
          address: formData.address,
          established_year: parseInt(formData.established_year) || null,
          license_number: formData.license_number,
          languages: formData.languages,
          group_size_min: parseInt(formData.group_size_min) || 1,
          group_size_max: parseInt(formData.group_size_max) || 50,
          cancellation_policy: formData.cancellation_policy,
          contact_person_name: formData.contact_person_name,
          contact_person_title: formData.contact_person_title,
          contact_person_phone: formData.contact_person_phone,
          contact_person_email: formData.contact_person_email,
          facebook: formData.facebook,
          instagram: formData.instagram,
          twitter: formData.twitter,
          linkedin: formData.linkedin,
          youtube: formData.youtube,
          tiktok: formData.tiktok,
          is_verified: formData.is_verified,
          is_active: formData.is_active
        };
        await api.post('/tour-companies/admin/companies', companyData);
        toast.success('Tour company created successfully');
      }
      setShowModal(false);
      fetchData();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      if (activeTab === 'destinations' && selectedItem) {
        await api.put(`/destinations/admin/destinations/${selectedItem.id}`, formData);
        toast.success('Destination updated successfully');
      } else if (activeTab === 'hotels' && selectedItem) {
        await api.put(`/hotels/admin/hotels/${selectedItem.id}`, formData);
        toast.success('Hotel updated successfully');
      } else if (activeTab === 'users' && selectedItem) {
        await api.put(`/auth/admin/users/${selectedItem.id}`, formData);
        toast.success('User updated successfully');
      } else if (activeTab === 'tour-companies' && selectedItem) {
        await api.put(`/tour-companies/admin/companies/${selectedItem.id}`, formData);
        toast.success('Tour company updated successfully');
      }
      setShowModal(false);
      fetchData();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      if (activeTab === 'destinations') {
        await api.delete(`/destinations/admin/destinations/${id}`);
        toast.success('Destination deleted successfully');
      } else if (activeTab === 'hotels') {
        await api.delete(`/hotels/admin/hotels/${id}`);
        toast.success('Hotel deleted successfully');
      } else if (activeTab === 'users') {
        await api.delete(`/auth/admin/users/${id}`);
        toast.success('User deleted successfully');
      } else if (activeTab === 'tour-companies') {
        await api.delete(`/tour-companies/admin/companies/${id}`);
        toast.success('Tour company deleted successfully');
      }
      fetchData();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const handleConfirmTourBooking = async (bookingId) => {
    try {
      await api.post(`/tour-companies/admin/bookings/${bookingId}/confirm`);
      toast.success('Tour booking confirmed');
      fetchData();
    } catch (error) {
      toast.error('Failed to confirm booking');
    }
  };

  const handleCompleteTourBooking = async (bookingId) => {
    try {
      await api.post(`/tour-companies/admin/bookings/${bookingId}/complete`);
      toast.success('Tour booking marked as completed');
      fetchData();
    } catch (error) {
      toast.error('Failed to complete booking');
    }
  };

  const handleConfirmBooking = async (bookingId) => {
    try {
      await api.post(`/bookings/${bookingId}/confirm`);
      toast.success('Booking confirmed');
      fetchData();
    } catch (error) {
      toast.error('Failed to confirm booking');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled');
      fetchData();
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  const handleVerifyCompany = async (companyId, isVerified) => {
    try {
      await api.put(`/tour-companies/admin/companies/${companyId}`, { is_verified: !isVerified });
      toast.success(`Company ${!isVerified ? 'verified' : 'unverified'} successfully`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update verification status');
    }
  };

  const resetForm = () => {
    setFormData({
      full_name: '', email: '', password: '', phone_number: '', user_type: 'visitor',
      name: '', description: '', category: '', region: '', latitude: '', longitude: '',
      best_time_to_visit: '', entry_fee: '', opening_hours: '', website: '',
      price_range: '', rating: '', address: '', destination_id: '', phone: '', hotel_email: '',
      company_name: '', company_description: '', service_type: '', company_price_range: '',
      min_price: '', max_price: '', company_phone: '', company_email: '', company_website: '',
      established_year: '', license_number: '', languages: '',
      group_size_min: '', group_size_max: '', cancellation_policy: '',
      contact_person_name: '', contact_person_title: '', contact_person_phone: '', contact_person_email: '',
      facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '', tiktok: '', whatsapp: '',
      is_verified: true, is_active: true
    });
    setSelectedDestinationId('');
    setSelectedItem(null);
  };

  const openModal = (mode, item = null) => {
    setModalMode(mode);
    setSelectedItem(item);
    if (item && mode === 'edit') {
      setFormData({
        ...formData,
        ...item,
        company_name: item.name || item.company_name || '',
        company_description: item.description || '',
        company_price_range: item.price_range || '',
        company_phone: item.phone || '',
        company_email: item.email || '',
        company_website: item.website || ''
      });
      if (item.destination_id) {
        setSelectedDestinationId(item.destination_id);
      }
    }
    setShowModal(true);
  };

  const navItems = [
    { id: 'users', label: 'Users', icon: <FaUsers /> },
    { id: 'bookings', label: 'Hotel Bookings', icon: <FaCalendarCheck /> },
    { id: 'tour-bookings', label: 'Tour Bookings', icon: <FaBus /> },
    { id: 'destinations', label: 'Destinations', icon: <FaMapMarkedAlt /> },
    { id: 'hotels', label: 'Hotels', icon: <FaHotel /> },
    { id: 'tour-companies', label: 'Tour Companies', icon: <FaGlobe /> }
  ];

  return (
    <div className="min-h-screen mt-20 bg-gray-100">
      {/* Top Navigation Bar */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="px-4 sm:px-6 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <GiKenya className="text-2xl sm:text-3xl text-yellow-500" />
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-800">Admin Panel</h1>
                <p className="text-xs text-gray-500 hidden sm:block">Welcome, {user?.full_name}</p>
              </div>
            </div>

            <div className="hidden lg:flex items-center space-x-1">
              {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 rounded-lg transition flex items-center gap-2 text-sm ${
                    activeTab === item.id 
                      ? 'bg-blue-600 text-white' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {item.icon}
                  <span className="hidden xl:inline">{item.label}</span>
                </button>
              ))}
              <button 
                onClick={logout} 
                className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition ml-2"
              >
                <FaSignOutAlt /> <span className="hidden xl:inline">Logout</span>
              </button>
            </div>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition"
            >
              <FaBars className="text-gray-600 text-xl" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1 lg:hidden">Welcome, {user?.full_name}</p>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-2 space-y-1">
              {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    activeTab === item.id 
                      ? 'bg-blue-600 text-white' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
              <button 
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                <FaSignOutAlt /> Logout
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="p-4 sm:p-6 pt-20">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="xl" /></div>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap justify-between items-center gap-4">
                <div className="relative flex-1 min-w-[200px] max-w-md">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder={`Search ${activeTab.replace('-', ' ')}...`} 
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)} 
                  />
                </div>
                <button 
                  onClick={() => openModal('create')} 
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 whitespace-nowrap"
                >
                  <FaPlus /> Add {activeTab === 'tour-companies' ? 'Tour Company' : activeTab.slice(0, -1)}
                </button>
              </div>

              {/* Users Table - Same as before */}
              {activeTab === 'users' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Name</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Email</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 hidden sm:table-cell">Phone</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Type</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {users.filter(u => u.full_name?.toLowerCase().includes(searchTerm.toLowerCase())).map(user => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 text-sm">{user.full_name}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{user.email}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm hidden sm:table-cell">{user.phone_number || '-'}</td>
                            <td className="px-4 sm:px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                user.user_type === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                              }`}>
                                {user.user_type}
                              </span>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex space-x-2">
                                <button onClick={() => openModal('edit', user)} className="text-blue-600 hover:text-blue-800">
                                  <FaEdit />
                                </button>
                                <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-800">
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Hotel Bookings Table - Same as before */}
              {activeTab === 'bookings' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="px-4 sm:px-6 py-3 border-b flex justify-between items-center flex-wrap gap-2">
                    <h3 className="font-semibold">Hotel Bookings</h3>
                    <select 
                      value={filterStatus} 
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">ID</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">User</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Item</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Amount</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {bookings.filter(b => filterStatus === 'all' || b.status === filterStatus).map(booking => (
                          <tr key={booking.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 text-sm">#{booking.id}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.user_name || 'N/A'}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.item_name || 'N/A'}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">KES {booking.total_amount?.toLocaleString()}</td>
                            <td className="px-4 sm:px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex space-x-2">
                                {booking.status === 'pending' && (
                                  <button onClick={() => handleConfirmBooking(booking.id)} className="text-green-600 hover:text-green-800" title="Confirm">
                                    <FaCheckCircle />
                                  </button>
                                )}
                                {booking.status !== 'cancelled' && (
                                  <button onClick={() => handleCancelBooking(booking.id)} className="text-red-600 hover:text-red-800" title="Cancel">
                                    <FaTimesCircle />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tour Bookings Table */}
              {activeTab === 'tour-bookings' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="px-4 sm:px-6 py-3 border-b flex justify-between items-center flex-wrap gap-2">
                    <h3 className="font-semibold">Tour Company Bookings</h3>
                    <select 
                      value={filterStatus} 
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-1 text-sm"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Ref</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">User</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Company</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Tour Date</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">People</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Amount</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {tourBookings.filter(b => filterStatus === 'all' || b.status === filterStatus).map(booking => (
                          <tr key={booking.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 text-sm font-mono">{booking.booking_reference}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.user_name || 'N/A'}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.company_name || 'N/A'}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{new Date(booking.tour_date).toLocaleDateString()}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.number_of_people}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.currency} {booking.total_amount?.toLocaleString()}</td>
                            <td className="px-4 sm:px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                booking.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                                booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex space-x-2">
                                {booking.status === 'pending' && (
                                  <button onClick={() => handleConfirmTourBooking(booking.id)} className="text-green-600 hover:text-green-800" title="Confirm">
                                    <FaCheckCircle />
                                  </button>
                                )}
                                {booking.status === 'confirmed' && (
                                  <button onClick={() => handleCompleteTourBooking(booking.id)} className="text-blue-600 hover:text-blue-800" title="Complete">
                                    <FaCheck />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Destinations Table */}
              {activeTab === 'destinations' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Name</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Category</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Region</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Hotels</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Rating</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {destinations.filter(d => d.name?.toLowerCase().includes(searchTerm.toLowerCase())).map(dest => (
                          <tr key={dest.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 font-medium text-sm">{dest.name}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{dest.category}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{dest.region}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">
                              <span className="flex items-center gap-1">
                                <FaBuilding className="text-gray-400" />
                                {dest.hotel_count || 0}
                              </span>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex items-center">
                                <FaStar className="text-yellow-400 mr-1 text-sm" />
                                <span className="text-sm">{dest.average_rating || 'N/A'}</span>
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex space-x-2">
                                <button onClick={() => openModal('edit', dest)} className="text-blue-600 hover:text-blue-800">
                                  <FaEdit />
                                </button>
                                <button onClick={() => handleDelete(dest.id)} className="text-red-600 hover:text-red-800">
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Hotels Table */}
              {activeTab === 'hotels' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Name</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Destination</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Location</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Price Range</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Rating</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {hotels.filter(h => h.name?.toLowerCase().includes(searchTerm.toLowerCase())).map(hotel => {
                          const destination = destinations.find(d => d.id === hotel.destination_id);
                          return (
                            <tr key={hotel.id} className="hover:bg-gray-50">
                              <td className="px-4 sm:px-6 py-4 font-medium text-sm">{hotel.name}</td>
                              <td className="px-4 sm:px-6 py-4 text-sm">
                                <span className="flex items-center gap-1">
                                  <FaMapPin className="text-green-500 text-xs" />
                                  {destination?.name || 'N/A'}
                                </span>
                              </td>
                              <td className="px-4 sm:px-6 py-4 text-sm">{hotel.location || hotel.address || 'N/A'}</td>
                              <td className="px-4 sm:px-6 py-4 text-sm">{hotel.price_range || 'N/A'}</td>
                              <td className="px-4 sm:px-6 py-4">
                                <div className="flex items-center">
                                  <FaStar className="text-yellow-400 mr-1 text-sm" />
                                  <span className="text-sm">{hotel.rating || 'N/A'}</span>
                                </div>
                              </td>
                              <td className="px-4 sm:px-6 py-4">
                                <div className="flex space-x-2">
                                  <button onClick={() => openModal('edit', hotel)} className="text-blue-600 hover:text-blue-800">
                                    <FaEdit />
                                  </button>
                                  <button onClick={() => handleDelete(hotel.id)} className="text-red-600 hover:text-red-800">
                                    <FaTrash />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tour Companies Table - Updated to show social media */}
              {activeTab === 'tour-companies' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Company</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Service Type</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Price Range</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Rating</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Social</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {tourCompanies.filter(c => c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || c.company_name?.toLowerCase().includes(searchTerm.toLowerCase())).map(company => (
                          <tr key={company.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex items-center gap-2">
                                {company.logo ? (
                                  <img src={company.logo} alt={company.name} className="w-8 h-8 rounded-full object-cover" />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                    <FaBus className="text-blue-600 text-sm" />
                                  </div>
                                )}
                                <div>
                                  <p className="font-medium text-sm">{company.name}</p>
                                  <p className="text-xs text-gray-500">{company.email || 'No email'}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{company.service_type || 'N/A'}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">
                              {company.price_range ? `${company.price_range} (${company.min_price} - ${company.max_price})` : 'N/A'}
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex items-center">
                                <FaStar className="text-yellow-400 mr-1 text-sm" />
                                <span className="text-sm">{company.rating || 'N/A'}</span>
                                <span className="text-xs text-gray-400 ml-1">({company.total_reviews || 0})</span>
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex gap-1">
                                {company.facebook && <a href={company.facebook} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800"><FaFacebook size={14} /></a>}
                                {company.instagram && <a href={company.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:text-pink-800"><FaInstagram size={14} /></a>}
                                {company.twitter && <a href={company.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-600"><FaTwitter size={14} /></a>}
                                {company.linkedin && <a href={company.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:text-blue-900"><FaLinkedin size={14} /></a>}
                                {company.youtube && <a href={company.youtube} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:text-red-800"><FaYoutube size={14} /></a>}
                                {company.tiktok && <a href={company.tiktok} target="_blank" rel="noopener noreferrer" className="text-gray-800 hover:text-gray-900"><FaTiktok size={14} /></a>}
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex flex-col gap-1">
                                {company.is_verified ? (
                                  <span className="flex items-center gap-1 text-green-600 text-xs">
                                    <MdVerified className="text-sm" /> Verified
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-gray-400 text-xs">
                                    <FaBan className="text-sm" /> Unverified
                                  </span>
                                )}
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                  company.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                }`}>
                                  {company.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex space-x-2">
                                <button onClick={() => handleVerifyCompany(company.id, company.is_verified)} 
                                  className={`${company.is_verified ? 'text-gray-400' : 'text-green-600'} hover:opacity-70`}
                                  title={company.is_verified ? 'Unverify' : 'Verify'}>
                                  <MdVerified className="text-lg" />
                                </button>
                                <button onClick={() => openModal('edit', company)} className="text-blue-600 hover:text-blue-800">
                                  <FaEdit />
                                </button>
                                <button onClick={() => handleDelete(company.id)} className="text-red-600 hover:text-red-800">
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Modal - Updated with all social media fields */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-xl font-semibold">
                {modalMode === 'create' ? `Create ${activeTab === 'tour-companies' ? 'Tour Company' : activeTab.slice(0, -1)}` :
                 modalMode === 'edit' ? `Edit ${activeTab === 'tour-companies' ? 'Tour Company' : activeTab.slice(0, -1)}` : 'View Details'}
              </h3>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="text-gray-500 hover:text-gray-700">
                <FaTimes />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {activeTab === 'users' && (
                <>
                  <input type="text" placeholder="Full Name" className="w-full border rounded-lg px-4 py-2"
                    value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} />
                  <input type="email" placeholder="Email" className="w-full border rounded-lg px-4 py-2"
                    value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                  {modalMode === 'create' && (
                    <input type="password" placeholder="Password" className="w-full border rounded-lg px-4 py-2"
                      value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
                  )}
                  <input type="tel" placeholder="Phone Number" className="w-full border rounded-lg px-4 py-2"
                    value={formData.phone_number} onChange={(e) => setFormData({...formData, phone_number: e.target.value})} />
                  <select className="w-full border rounded-lg px-4 py-2"
                    value={formData.user_type} onChange={(e) => setFormData({...formData, user_type: e.target.value})}>
                    <option value="visitor">Visitor</option>
                    <option value="admin">Admin</option>
                  </select>
                </>
              )}
              
              {activeTab === 'destinations' && (
                <>
                  <input type="text" placeholder="Destination Name" className="w-full border rounded-lg px-4 py-2"
                    value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                  <textarea placeholder="Description" rows="4" className="w-full border rounded-lg px-4 py-2"
                    value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                  <input type="text" placeholder="Category" className="w-full border rounded-lg px-4 py-2"
                    value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} />
                  <input type="text" placeholder="Region" className="w-full border rounded-lg px-4 py-2"
                    value={formData.region} onChange={(e) => setFormData({...formData, region: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" step="any" placeholder="Latitude" className="border rounded-lg px-4 py-2"
                      value={formData.latitude} onChange={(e) => setFormData({...formData, latitude: e.target.value})} />
                    <input type="number" step="any" placeholder="Longitude" className="border rounded-lg px-4 py-2"
                      value={formData.longitude} onChange={(e) => setFormData({...formData, longitude: e.target.value})} />
                  </div>
                  <input type="text" placeholder="Best Time to Visit" className="w-full border rounded-lg px-4 py-2"
                    value={formData.best_time_to_visit} onChange={(e) => setFormData({...formData, best_time_to_visit: e.target.value})} />
                  <input type="text" placeholder="Entry Fee" className="w-full border rounded-lg px-4 py-2"
                    value={formData.entry_fee} onChange={(e) => setFormData({...formData, entry_fee: e.target.value})} />
                  <input type="text" placeholder="Opening Hours" className="w-full border rounded-lg px-4 py-2"
                    value={formData.opening_hours} onChange={(e) => setFormData({...formData, opening_hours: e.target.value})} />
                  <input type="url" placeholder="Website" className="w-full border rounded-lg px-4 py-2"
                    value={formData.website} onChange={(e) => setFormData({...formData, website: e.target.value})} />
                </>
              )}

              {activeTab === 'hotels' && (
                <>
                  <select className="w-full border rounded-lg px-4 py-2"
                    value={formData.destination_id || selectedDestinationId}
                    onChange={(e) => {
                      setFormData({...formData, destination_id: e.target.value});
                      setSelectedDestinationId(e.target.value);
                    }}
                    required
                  >
                    <option value="">Select Destination (Required)</option>
                    {destinations.map(dest => (
                      <option key={dest.id} value={dest.id}>{dest.name} - {dest.region}</option>
                    ))}
                  </select>
                  <input type="text" placeholder="Hotel Name" className="w-full border rounded-lg px-4 py-2"
                    value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                  <textarea placeholder="Description" rows="3" className="w-full border rounded-lg px-4 py-2"
                    value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                  <input type="text" placeholder="Address" className="w-full border rounded-lg px-4 py-2"
                    value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" step="any" placeholder="Latitude" className="border rounded-lg px-4 py-2"
                      value={formData.latitude} onChange={(e) => setFormData({...formData, latitude: e.target.value})} />
                    <input type="number" step="any" placeholder="Longitude" className="border rounded-lg px-4 py-2"
                      value={formData.longitude} onChange={(e) => setFormData({...formData, longitude: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Phone" className="border rounded-lg px-4 py-2"
                      value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                    <input type="email" placeholder="Email" className="border rounded-lg px-4 py-2"
                      value={formData.hotel_email} onChange={(e) => setFormData({...formData, hotel_email: e.target.value})} />
                  </div>
                  <select className="w-full border rounded-lg px-4 py-2"
                    value={formData.price_range} onChange={(e) => setFormData({...formData, price_range: e.target.value})}>
                    <option value="">Select Price Range</option>
                    <option value="Budget">Budget</option>
                    <option value="Mid-range">Mid-range</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                  <input type="number" step="0.1" placeholder="Rating (0-5)" className="w-full border rounded-lg px-4 py-2"
                    value={formData.rating} onChange={(e) => setFormData({...formData, rating: e.target.value})} />
                  <input type="text" placeholder="Website" className="w-full border rounded-lg px-4 py-2"
                    value={formData.website} onChange={(e) => setFormData({...formData, website: e.target.value})} />
                </>
              )}

              {activeTab === 'tour-companies' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Company Name" className="border rounded-lg px-4 py-2"
                      value={formData.company_name} onChange={(e) => setFormData({...formData, company_name: e.target.value})} />
                    <input type="text" placeholder="Service Type (e.g., Safari, Tours)" className="border rounded-lg px-4 py-2"
                      value={formData.service_type} onChange={(e) => setFormData({...formData, service_type: e.target.value})} />
                  </div>
                  <textarea placeholder="Company Description" rows="3" className="w-full border rounded-lg px-4 py-2"
                    value={formData.company_description} onChange={(e) => setFormData({...formData, company_description: e.target.value})} />
                  <div className="grid grid-cols-3 gap-4">
                    <input type="text" placeholder="Price Range (Budget/Mid/Luxury)" className="border rounded-lg px-4 py-2"
                      value={formData.company_price_range} onChange={(e) => setFormData({...formData, company_price_range: e.target.value})} />
                    <input type="number" placeholder="Min Price" className="border rounded-lg px-4 py-2"
                      value={formData.min_price} onChange={(e) => setFormData({...formData, min_price: e.target.value})} />
                    <input type="number" placeholder="Max Price" className="border rounded-lg px-4 py-2"
                      value={formData.max_price} onChange={(e) => setFormData({...formData, max_price: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="email" placeholder="Email" className="border rounded-lg px-4 py-2"
                      value={formData.company_email} onChange={(e) => setFormData({...formData, company_email: e.target.value})} />
                    <input type="tel" placeholder="Phone" className="border rounded-lg px-4 py-2"
                      value={formData.company_phone} onChange={(e) => setFormData({...formData, company_phone: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="WhatsApp" className="border rounded-lg px-4 py-2"
                      value={formData.whatsapp} onChange={(e) => setFormData({...formData, whatsapp: e.target.value})} />
                    <input type="url" placeholder="Website" className="border rounded-lg px-4 py-2"
                      value={formData.company_website} onChange={(e) => setFormData({...formData, company_website: e.target.value})} />
                  </div>
                  <input type="text" placeholder="Address" className="w-full border rounded-lg px-4 py-2"
                    value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Established Year" className="border rounded-lg px-4 py-2"
                      value={formData.established_year} onChange={(e) => setFormData({...formData, established_year: e.target.value})} />
                    <input type="text" placeholder="License Number" className="border rounded-lg px-4 py-2"
                      value={formData.license_number} onChange={(e) => setFormData({...formData, license_number: e.target.value})} />
                  </div>
                  <input type="text" placeholder="Languages Spoken (comma-separated)" className="w-full border rounded-lg px-4 py-2"
                    value={formData.languages} onChange={(e) => setFormData({...formData, languages: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Min Group Size" className="border rounded-lg px-4 py-2"
                      value={formData.group_size_min} onChange={(e) => setFormData({...formData, group_size_min: e.target.value})} />
                    <input type="number" placeholder="Max Group Size" className="border rounded-lg px-4 py-2"
                      value={formData.group_size_max} onChange={(e) => setFormData({...formData, group_size_max: e.target.value})} />
                  </div>
                  <textarea placeholder="Cancellation Policy" rows="2" className="w-full border rounded-lg px-4 py-2"
                    value={formData.cancellation_policy} onChange={(e) => setFormData({...formData, cancellation_policy: e.target.value})} />
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2">Contact Person</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <input type="text" placeholder="Contact Name" className="border rounded-lg px-4 py-2"
                        value={formData.contact_person_name} onChange={(e) => setFormData({...formData, contact_person_name: e.target.value})} />
                      <input type="text" placeholder="Title" className="border rounded-lg px-4 py-2"
                        value={formData.contact_person_title} onChange={(e) => setFormData({...formData, contact_person_title: e.target.value})} />
                      <input type="tel" placeholder="Contact Phone" className="border rounded-lg px-4 py-2"
                        value={formData.contact_person_phone} onChange={(e) => setFormData({...formData, contact_person_phone: e.target.value})} />
                      <input type="email" placeholder="Contact Email" className="border rounded-lg px-4 py-2"
                        value={formData.contact_person_email} onChange={(e) => setFormData({...formData, contact_person_email: e.target.value})} />
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2">Social Media</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <input type="url" placeholder="Facebook URL" className="border rounded-lg px-4 py-2"
                        value={formData.facebook} onChange={(e) => setFormData({...formData, facebook: e.target.value})} />
                      <input type="url" placeholder="Instagram URL" className="border rounded-lg px-4 py-2"
                        value={formData.instagram} onChange={(e) => setFormData({...formData, instagram: e.target.value})} />
                      <input type="url" placeholder="Twitter/X URL" className="border rounded-lg px-4 py-2"
                        value={formData.twitter} onChange={(e) => setFormData({...formData, twitter: e.target.value})} />
                      <input type="url" placeholder="LinkedIn URL" className="border rounded-lg px-4 py-2"
                        value={formData.linkedin} onChange={(e) => setFormData({...formData, linkedin: e.target.value})} />
                      <input type="url" placeholder="YouTube URL" className="border rounded-lg px-4 py-2"
                        value={formData.youtube} onChange={(e) => setFormData({...formData, youtube: e.target.value})} />
                      <input type="url" placeholder="TikTok URL" className="border rounded-lg px-4 py-2"
                        value={formData.tiktok} onChange={(e) => setFormData({...formData, tiktok: e.target.value})} />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={formData.is_verified} onChange={(e) => setFormData({...formData, is_verified: e.target.checked})} />
                      Verified
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})} />
                      Active
                    </label>
                  </div>
                </>
              )}
            </div>
            
            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t flex justify-end space-x-3">
              <button onClick={() => { setShowModal(false); resetForm(); }} className="px-4 py-2 border rounded-lg hover:bg-gray-100 transition">
                Cancel
              </button>
              <button 
                onClick={modalMode === 'create' ? handleSubmit : handleUpdate} 
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
              >
                <FaSave /> {modalMode === 'create' ? 'Create' : 'Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;