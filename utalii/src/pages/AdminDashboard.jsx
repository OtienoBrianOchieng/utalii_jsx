// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaUsers, FaHotel, FaMapMarkedAlt, FaCalendarCheck, 
  FaEdit, FaTrash, FaEye, FaCheckCircle, FaTimesCircle, 
  FaSearch, FaPlus, FaTimes, FaStar, FaClock, FaSignOutAlt,
  FaSave, FaUserPlus, FaBars, FaBuilding, FaMapPin,
  FaBus, FaGlobe, FaPhone, FaEnvelope, FaWhatsapp,
  FaFacebook, FaInstagram, FaTwitter, FaCheck, FaBan,
  FaLinkedin, FaYoutube, FaTiktok, FaFileAlt, FaImage,
  FaTag, FaBox, FaPercentage, FaCalendarAlt, FaDollarSign,
  FaCog, FaList, FaDownload, FaUpload
} from 'react-icons/fa';
import { MdAttachMoney, MdLocationOn, MdVerified, MdDescription, MdLocalOffer } from 'react-icons/md';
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
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [showSubModal, setShowSubModal] = useState(false);
  const [subModalType, setSubModalType] = useState('');
  
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [tourCompanies, setTourCompanies] = useState([]);
  const [tourBookings, setTourBookings] = useState([]);
  const [tourPackages, setTourPackages] = useState([]);
  const [tourDiscounts, setTourDiscounts] = useState([]);
  const [companyDocuments, setCompanyDocuments] = useState([]);
  const [companyGallery, setCompanyGallery] = useState([]);
  const [verificationNotes, setVerificationNotes] = useState('');
  
  const [formData, setFormData] = useState({
    full_name: '', email: '', password: '', phone_number: '', user_type: 'visitor',
    name: '', description: '', category: '', region: '', latitude: '', longitude: '',
    best_time_to_visit: '', entry_fee: '', opening_hours: '', website: '',
    price_range: '', rating: '', address: '', destination_id: '', phone: '', hotel_email: '',
    company_name: '', company_description: '', service_type: '', company_price_range: '',
    min_price: '', max_price: '', company_phone: '', company_email: '', company_website: '',
    company_address: '', established_year: '', license_number: '', languages: '',
    group_size_min: '', group_size_max: '', cancellation_policy: '',
    contact_person_name: '', contact_person_title: '', contact_person_phone: '', contact_person_email: '',
    facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '', tiktok: '', whatsapp: '',
    is_verified: false, is_active: false,
    package_name: '', package_description: '', package_short_description: '', package_type: '', 
    pricing_model: '', base_price: '', currency: 'KES',
    price_per_kilometer: '', price_per_day: '', price_per_night: '', price_per_person: '', 
    price_per_vehicle: '', fixed_price: '',
    duration_days: '', duration_nights: '', estimated_distance_km: '', 
    min_people: '', max_people: '',
    inclusions: '', exclusions: '', itinerary: '', is_available: true, is_featured: false,
    discount_name: '', discount_description: '', discount_code: '', discount_type: '', 
    percentage_off: '', fixed_amount_off: '', min_booking_value: '', min_number_of_people: '', 
    min_days_advance: '', max_days_advance: '', max_discount_amount: '', max_discount_percentage: '',
    valid_from: '', valid_to: '', usage_limit: '', per_user_limit: '1', can_stack: false, 
    stack_priority: '0', is_public: true, is_active: true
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
        const res = await api.get('/tour-companies/admin/package-bookings');
        setTourBookings(res.data);
      } else if (activeTab === 'tour-packages' && selectedCompanyId) {
        const res = await api.get(`/tour-companies/admin/companies/${selectedCompanyId}/packages`);
        setTourPackages(res.data);
      } else if (activeTab === 'tour-discounts' && selectedCompanyId) {
        const res = await api.get(`/tour-companies/admin/companies/${selectedCompanyId}/discounts`);
        setTourDiscounts(res.data);
      } else if (activeTab === 'tour-documents' && selectedCompanyId) {
        const res = await api.get(`/tour-companies/admin/companies/${selectedCompanyId}/documents`);
        setCompanyDocuments(res.data);
      } else if (activeTab === 'tour-gallery' && selectedCompanyId) {
        const res = await api.get(`/tour-companies/${selectedCompanyId}/gallery`);
        setCompanyGallery(res.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCompany = async (companyId, action) => {
    try {
      await api.post(`/tour-companies/admin/companies/${companyId}/verify`, {
        action: action,
        notes: verificationNotes
      });
      toast.success(`Company ${action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'suspended'} successfully`);
      fetchData();
      setShowModal(false);
      setVerificationNotes('');
    } catch (error) {
      toast.error('Failed to update verification status');
    }
  };

  const handleActivateCompany = async (companyId) => {
    try {
      await api.post(`/tour-companies/admin/companies/${companyId}/activate`);
      toast.success('Company activated successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to activate company');
    }
  };

  const handleDeactivateCompany = async (companyId) => {
    try {
      await api.post(`/tour-companies/admin/companies/${companyId}/deactivate`);
      toast.success('Company deactivated successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to deactivate company');
    }
  };

  const handlePermanentDeleteCompany = async (companyId) => {
    if (!window.confirm('Permanently delete this company? This action cannot be undone.')) return;
    try {
      await api.delete(`/tour-companies/admin/companies/${companyId}/permanent-delete`);
      toast.success('Company permanently deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete company');
    }
  };

  const handleVerifyDocument = async (documentId, status) => {
    try {
      await api.post(`/tour-companies/admin/documents/${documentId}/verify`, {
        status: status,
        notes: verificationNotes
      });
      toast.success(`Document ${status}`);
      fetchData();
      setShowModal(false);
      setVerificationNotes('');
    } catch (error) {
      toast.error('Failed to verify document');
    }
  };

  const handleCreatePackage = async () => {
    try {
      setLoading(true);
      const packageData = {
        name: formData.package_name,
        description: formData.package_description,
        short_description: formData.package_short_description,
        package_type: formData.package_type,
        pricing_model: formData.pricing_model,
        base_price: parseFloat(formData.base_price),
        currency: formData.currency,
        price_per_kilometer: parseFloat(formData.price_per_kilometer) || null,
        price_per_day: parseFloat(formData.price_per_day) || null,
        price_per_night: parseFloat(formData.price_per_night) || null,
        price_per_person: parseFloat(formData.price_per_person) || null,
        price_per_vehicle: parseFloat(formData.price_per_vehicle) || null,
        fixed_price: parseFloat(formData.fixed_price) || null,
        duration_days: parseInt(formData.duration_days) || null,
        duration_nights: parseInt(formData.duration_nights) || null,
        estimated_distance_km: parseFloat(formData.estimated_distance_km) || null,
        min_people: parseInt(formData.min_people) || 1,
        max_people: parseInt(formData.max_people) || 50,
        inclusions: formData.inclusions,
        exclusions: formData.exclusions,
        itinerary: formData.itinerary,
        is_available: formData.is_available,
        is_featured: formData.is_featured
      };
      await api.post(`/tour-companies/admin/companies/${selectedCompanyId}/packages`, packageData);
      toast.success('Tour package created successfully');
      setShowSubModal(false);
      fetchData();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create package');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDiscount = async () => {
    try {
      setLoading(true);
      const discountData = {
        name: formData.discount_name,
        description: formData.discount_description,
        discount_code: formData.discount_code.toUpperCase(),
        discount_type: formData.discount_type,
        percentage_off: parseFloat(formData.percentage_off) || null,
        fixed_amount_off: parseFloat(formData.fixed_amount_off) || null,
        min_booking_value: parseFloat(formData.min_booking_value) || null,
        min_number_of_people: parseInt(formData.min_number_of_people) || null,
        min_days_advance: parseInt(formData.min_days_advance) || null,
        max_days_advance: parseInt(formData.max_days_advance) || null,
        max_discount_amount: parseFloat(formData.max_discount_amount) || null,
        max_discount_percentage: parseFloat(formData.max_discount_percentage) || null,
        valid_from: formData.valid_from,
        valid_to: formData.valid_to,
        usage_limit: parseInt(formData.usage_limit) || null,
        per_user_limit: parseInt(formData.per_user_limit) || 1,
        can_stack: formData.can_stack,
        stack_priority: parseInt(formData.stack_priority) || 0,
        is_public: formData.is_public,
        is_active: formData.is_active
      };
      await api.post(`/tour-companies/admin/companies/${selectedCompanyId}/discounts`, discountData);
      toast.success('Discount created successfully');
      setShowSubModal(false);
      fetchData();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create discount');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      if (activeTab === 'destinations') {
        await api.post('/destinations/admin/destinations', {
          name: formData.name,
          description: formData.description,
          category: formData.category,
          region: formData.region,
          latitude: parseFloat(formData.latitude) || 0,
          longitude: parseFloat(formData.longitude) || 0,
          best_time_to_visit: formData.best_time_to_visit,
          entry_fee: formData.entry_fee,
          opening_hours: formData.opening_hours,
          website: formData.website
        });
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
          rating: parseFloat(formData.rating) || 0,
          latitude: parseFloat(formData.latitude) || null,
          longitude: parseFloat(formData.longitude) || null,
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
          address: formData.company_address,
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
          is_verified: false,
          is_active: false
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
        await api.put(`/destinations/admin/destinations/${selectedItem.id}`, {
          name: formData.name,
          description: formData.description,
          category: formData.category,
          region: formData.region,
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude),
          best_time_to_visit: formData.best_time_to_visit,
          entry_fee: formData.entry_fee,
          opening_hours: formData.opening_hours,
          website: formData.website
        });
        toast.success('Destination updated successfully');
      } else if (activeTab === 'hotels' && selectedItem) {
        await api.put(`/hotels/admin/hotels/${selectedItem.id}`, {
          name: formData.name,
          description: formData.description,
          address: formData.address,
          destination_id: formData.destination_id || selectedDestinationId,
          price_range: formData.price_range,
          rating: parseFloat(formData.rating),
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude),
          phone: formData.phone,
          email: formData.hotel_email,
          website: formData.website
        });
        toast.success('Hotel updated successfully');
      } else if (activeTab === 'users' && selectedItem) {
        await api.put(`/auth/admin/users/${selectedItem.id}`, {
          full_name: formData.full_name,
          phone_number: formData.phone_number,
          user_type: formData.user_type
        });
        toast.success('User updated successfully');
      } else if (activeTab === 'tour-companies' && selectedItem) {
        await api.put(`/tour-companies/admin/companies/${selectedItem.id}`, {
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
          address: formData.company_address,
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
          tiktok: formData.tiktok
        });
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

  const handleDeletePackage = async (packageId) => {
    if (!window.confirm('Delete this package?')) return;
    try {
      await api.delete(`/tour-companies/admin/packages/${packageId}`);
      toast.success('Package deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete package');
    }
  };

  const handleDeleteDiscount = async (discountId) => {
    if (!window.confirm('Delete this discount?')) return;
    try {
      await api.delete(`/tour-companies/admin/discounts/${discountId}`);
      toast.success('Discount deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete discount');
    }
  };

  const handleConfirmTourBooking = async (bookingId) => {
    try {
      await api.post(`/tour-companies/admin/package-bookings/${bookingId}/confirm`);
      toast.success('Tour booking confirmed');
      fetchData();
    } catch (error) {
      toast.error('Failed to confirm booking');
    }
  };

  const handleCompleteTourBooking = async (bookingId) => {
    try {
      await api.post(`/tour-companies/admin/package-bookings/${bookingId}/complete`);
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

  const resetForm = () => {
    setFormData({
      full_name: '', email: '', password: '', phone_number: '', user_type: 'visitor',
      name: '', description: '', category: '', region: '', latitude: '', longitude: '',
      best_time_to_visit: '', entry_fee: '', opening_hours: '', website: '',
      price_range: '', rating: '', address: '', destination_id: '', phone: '', hotel_email: '',
      company_name: '', company_description: '', service_type: '', company_price_range: '',
      min_price: '', max_price: '', company_phone: '', company_email: '', company_website: '',
      company_address: '', established_year: '', license_number: '', languages: '',
      group_size_min: '', group_size_max: '', cancellation_policy: '',
      contact_person_name: '', contact_person_title: '', contact_person_phone: '', contact_person_email: '',
      facebook: '', instagram: '', twitter: '', linkedin: '', youtube: '', tiktok: '', whatsapp: '',
      is_verified: false, is_active: false,
      package_name: '', package_description: '', package_short_description: '', package_type: '', 
      pricing_model: '', base_price: '', currency: 'KES',
      price_per_kilometer: '', price_per_day: '', price_per_night: '', price_per_person: '', 
      price_per_vehicle: '', fixed_price: '',
      duration_days: '', duration_nights: '', estimated_distance_km: '', 
      min_people: '', max_people: '',
      inclusions: '', exclusions: '', itinerary: '', is_available: true, is_featured: false,
      discount_name: '', discount_description: '', discount_code: '', discount_type: '', 
      percentage_off: '', fixed_amount_off: '', min_booking_value: '', min_number_of_people: '', 
      min_days_advance: '', max_days_advance: '', max_discount_amount: '', max_discount_percentage: '',
      valid_from: '', valid_to: '', usage_limit: '', per_user_limit: '1', can_stack: false, 
      stack_priority: '0', is_public: true, is_active: true
    });
    setSelectedDestinationId('');
    setSelectedItem(null);
    setSelectedCompanyId(null);
    setVerificationNotes('');
  };

  const openModal = (mode, item = null) => {
    setModalMode(mode);
    setSelectedItem(item);
    if (item && mode === 'edit') {
      if (activeTab === 'destinations') {
        setFormData({
          ...formData,
          name: item.name || '',
          description: item.description || '',
          category: item.category || '',
          region: item.region || '',
          latitude: item.latitude || '',
          longitude: item.longitude || '',
          best_time_to_visit: item.best_time_to_visit || '',
          entry_fee: item.entry_fee || '',
          opening_hours: item.opening_hours || '',
          website: item.website || ''
        });
      } else if (activeTab === 'hotels') {
        setFormData({
          ...formData,
          name: item.name || '',
          description: item.description || '',
          address: item.address || '',
          price_range: item.price_range || '',
          rating: item.rating || '',
          latitude: item.latitude || '',
          longitude: item.longitude || '',
          phone: item.phone || '',
          hotel_email: item.email || '',
          website: item.website || ''
        });
        if (item.destination_id) {
          setSelectedDestinationId(item.destination_id);
        }
      } else if (activeTab === 'users') {
        setFormData({
          ...formData,
          full_name: item.full_name || '',
          email: item.email || '',
          phone_number: item.phone_number || '',
          user_type: item.user_type || 'visitor'
        });
      } else if (activeTab === 'tour-companies') {
        setFormData({
          ...formData,
          company_name: item.name || item.company_name || '',
          company_description: item.description || '',
          service_type: item.service_type || '',
          company_price_range: item.price_range || '',
          min_price: item.min_price || '',
          max_price: item.max_price || '',
          company_email: item.email || '',
          company_phone: item.phone || '',
          whatsapp: item.whatsapp || '',
          company_website: item.website || '',
          company_address: item.address || '',
          established_year: item.established_year || '',
          license_number: item.license_number || '',
          languages: item.languages || '',
          group_size_min: item.group_size_min || '',
          group_size_max: item.group_size_max || '',
          cancellation_policy: item.cancellation_policy || '',
          contact_person_name: item.contact_person_name || '',
          contact_person_title: item.contact_person_title || '',
          contact_person_phone: item.contact_person_phone || '',
          contact_person_email: item.contact_person_email || '',
          facebook: item.facebook || '',
          instagram: item.instagram || '',
          twitter: item.twitter || '',
          linkedin: item.linkedin || '',
          youtube: item.youtube || '',
          tiktok: item.tiktok || ''
        });
      }
    }
    setShowModal(true);
  };

  const openSubModal = (type, companyId) => {
    setSubModalType(type);
    setSelectedCompanyId(companyId);
    setShowSubModal(true);
  };

  const getVerificationBadge = (company) => {
    if (!company.is_verified && company.verification_status === 'pending') {
      return <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">Pending</span>;
    }
    if (company.is_verified && company.is_active) {
      return <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Active</span>;
    }
    if (company.verification_status === 'suspended') {
      return <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Suspended</span>;
    }
    if (company.is_verified && !company.is_active) {
      return <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">Inactive</span>;
    }
    if (company.verification_status === 'rejected') {
      return <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Rejected</span>;
    }
    return <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">Verified</span>;
  };

  const navItems = [
    { id: 'users', label: 'Users', icon: <FaUsers /> },
    { id: 'bookings', label: 'Hotel Bookings', icon: <FaCalendarCheck /> },
    { id: 'tour-bookings', label: 'Tour Bookings', icon: <FaBus /> },
    { id: 'destinations', label: 'Destinations', icon: <FaMapMarkedAlt /> },
    { id: 'hotels', label: 'Hotels', icon: <FaHotel /> },
    { id: 'tour-companies', label: 'Tour Companies', icon: <FaGlobe /> }
  ];

  const companySubTabs = [
    { id: 'tour-packages', label: 'Packages', icon: <FaBox /> },
    { id: 'tour-discounts', label: 'Discounts', icon: <FaTag /> },
    { id: 'tour-documents', label: 'Documents', icon: <FaFileAlt /> },
    { id: 'tour-gallery', label: 'Gallery', icon: <FaImage /> }
  ];

  return (
    <div className="min-h-screen mt-20 bg-gray-100">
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
                  onClick={() => { setActiveTab(item.id); setSelectedCompanyId(null); }}
                  className={`px-3 py-2 rounded-lg transition flex items-center gap-2 text-sm ${
                    activeTab === item.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {item.icon}
                  <span className="hidden xl:inline">{item.label}</span>
                </button>
              ))}
              <button onClick={logout} className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition ml-2">
                <FaSignOutAlt /> <span className="hidden xl:inline">Logout</span>
              </button>
            </div>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition">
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
                  onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); setSelectedCompanyId(null); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === item.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  {item.icon}<span>{item.label}</span>
                </button>
              ))}
              <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition">
                <FaSignOutAlt /> Logout
              </button>
            </div>
          </div>
        )}
      </nav>

      {(activeTab === 'tour-packages' || activeTab === 'tour-discounts' || activeTab === 'tour-documents' || activeTab === 'tour-gallery') && selectedCompanyId && (
        <div className="bg-gray-50 border-b sticky top-16 z-40">
          <div className="px-4 sm:px-6 py-2 flex flex-wrap gap-2">
            {companySubTabs.map(subTab => (
              <button
                key={subTab.id}
                onClick={() => setActiveTab(subTab.id)}
                className={`px-4 py-2 rounded-lg text-sm transition flex items-center gap-2 ${
                  activeTab === subTab.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                {subTab.icon}
                {subTab.label}
              </button>
            ))}
            <button
              onClick={() => { setSelectedCompanyId(null); setActiveTab('tour-companies'); }}
              className="px-4 py-2 rounded-lg text-sm bg-gray-300 text-gray-700 hover:bg-gray-400 ml-auto"
            >
              ← Back to Companies
            </button>
          </div>
        </div>
      )}

      <main className="p-4 sm:p-6 pt-20">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="xl" /></div>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap justify-between items-center gap-4">
                <div className="relative flex-1 min-w-[200px] max-w-md">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input type="text" placeholder={`Search ${activeTab.replace('-', ' ')}...`} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                {activeTab !== 'tour-packages' && activeTab !== 'tour-discounts' && activeTab !== 'tour-documents' && activeTab !== 'tour-gallery' && (
                  <button onClick={() => openModal('create')} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 whitespace-nowrap">
                    <FaPlus /> Add {activeTab === 'tour-companies' ? 'Tour Company' : activeTab.slice(0, -1)}
                  </button>
                )}
                {(activeTab === 'tour-packages' || activeTab === 'tour-discounts') && selectedCompanyId && (
                  <button onClick={() => openSubModal(activeTab === 'tour-packages' ? 'package' : 'discount', selectedCompanyId)} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2">
                    <FaPlus /> Add {activeTab === 'tour-packages' ? 'Package' : 'Discount'}
                  </button>
                )}
              </div>

              {/* Users Table */}
              {activeTab === 'users' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                      <thead className="bg-gray-50">
                        <tr><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Name</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Email</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 hidden sm:table-cell">Phone</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Type</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th></tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {users.filter(u => u.full_name?.toLowerCase().includes(searchTerm.toLowerCase())).map(user => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 text-sm">{user.full_name}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{user.email}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm hidden sm:table-cell">{user.phone_number || '-'}</td>
                            <td className="px-4 sm:px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${user.user_type === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>{user.user_type}</span></td>
                            <td className="px-4 sm:px-6 py-4"><div className="flex space-x-2"><button onClick={() => openModal('edit', user)} className="text-blue-600 hover:text-blue-800"><FaEdit /></button><button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-800"><FaTrash /></button></div></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Hotel Bookings Table */}
              {activeTab === 'bookings' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="px-4 sm:px-6 py-3 border-b flex justify-between items-center flex-wrap gap-2">
                    <h3 className="font-semibold">Hotel Bookings</h3>
                    <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-1 text-sm"><option value="all">All Status</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option></select>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px]">
                      <thead className="bg-gray-50"><tr><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">ID</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">User</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Item</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Amount</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th></tr></thead>
                      <tbody className="divide-y divide-gray-200">
                        {bookings.filter(b => filterStatus === 'all' || b.status === filterStatus).map(booking => (
                          <tr key={booking.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 text-sm">#{booking.id}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.user_name || 'N/A'}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.item_name || 'N/A'}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">KES {booking.total_amount?.toLocaleString()}</td>
                            <td className="px-4 sm:px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{booking.status}</span></td>
                            <td className="px-4 sm:px-6 py-4"><div className="flex space-x-2">{booking.status === 'pending' && (<button onClick={() => handleConfirmBooking(booking.id)} className="text-green-600 hover:text-green-800"><FaCheckCircle /></button>)}<button onClick={() => handleCancelBooking(booking.id)} className="text-red-600 hover:text-red-800"><FaTimesCircle /></button></div></td>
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
                    <h3 className="font-semibold">Tour Package Bookings</h3>
                    <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-1 text-sm"><option value="all">All Status</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px]">
                      <thead className="bg-gray-50"><tr><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Ref</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">User/Company</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Package</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Date</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">People</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Amount</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th></tr></thead>
                      <tbody className="divide-y divide-gray-200">
                        {tourBookings.filter(b => filterStatus === 'all' || b.status === filterStatus).map(booking => (
                          <tr key={booking.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 text-sm font-mono">{booking.booking_reference}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm"><div><p className="font-medium">{booking.user_name || 'N/A'}</p><p className="text-xs text-gray-500">{booking.company_name}</p></div></td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.package_name}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{new Date(booking.tour_date).toLocaleDateString()}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.number_of_people}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{booking.currency} {booking.total_amount?.toLocaleString()}</td>
                            <td className="px-4 sm:px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : booking.status === 'completed' ? 'bg-blue-100 text-blue-700' : booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{booking.status}</span></td>
                            <td className="px-4 sm:px-6 py-4"><div className="flex space-x-2">{booking.status === 'pending' && (<button onClick={() => handleConfirmTourBooking(booking.id)} className="text-green-600 hover:text-green-800"><FaCheckCircle /></button>)}{booking.status === 'confirmed' && (<button onClick={() => handleCompleteTourBooking(booking.id)} className="text-blue-600 hover:text-blue-800"><FaCheck /></button>)}</div></td>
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
                        <tr><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Name</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Category</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Region</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Hotels</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Rating</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th></tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {destinations.filter(d => d.name?.toLowerCase().includes(searchTerm.toLowerCase())).map(dest => (
                          <tr key={dest.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 font-medium text-sm">{dest.name}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{dest.category}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{dest.region}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm"><span className="flex items-center gap-1"><FaBuilding className="text-gray-400" />{dest.hotel_count || 0}</span></td>
                            <td className="px-4 sm:px-6 py-4"><div className="flex items-center"><FaStar className="text-yellow-400 mr-1 text-sm" /><span className="text-sm">{dest.average_rating || 'N/A'}</span></div></td>
                            <td className="px-4 sm:px-6 py-4"><div className="flex space-x-2"><button onClick={() => openModal('edit', dest)} className="text-blue-600 hover:text-blue-800"><FaEdit /></button><button onClick={() => handleDelete(dest.id)} className="text-red-600 hover:text-red-800"><FaTrash /></button></div></td>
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
                        <tr><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Name</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Destination</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Location</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Price Range</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Rating</th><th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th></tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {hotels.filter(h => h.name?.toLowerCase().includes(searchTerm.toLowerCase())).map(hotel => {
                          const destination = destinations.find(d => d.id === hotel.destination_id);
                          return (<tr key={hotel.id} className="hover:bg-gray-50"><td className="px-4 sm:px-6 py-4 font-medium text-sm">{hotel.name}</td><td className="px-4 sm:px-6 py-4 text-sm"><span className="flex items-center gap-1"><FaMapPin className="text-green-500 text-xs" />{destination?.name || 'N/A'}</span></td><td className="px-4 sm:px-6 py-4 text-sm">{hotel.location || hotel.address || 'N/A'}</td><td className="px-4 sm:px-6 py-4 text-sm">{hotel.price_range || 'N/A'}</td><td className="px-4 sm:px-6 py-4"><div className="flex items-center"><FaStar className="text-yellow-400 mr-1 text-sm" /><span className="text-sm">{hotel.rating || 'N/A'}</span></div></td><td className="px-4 sm:px-6 py-4"><div className="flex space-x-2"><button onClick={() => openModal('edit', hotel)} className="text-blue-600 hover:text-blue-800"><FaEdit /></button><button onClick={() => handleDelete(hotel.id)} className="text-red-600 hover:text-red-800"><FaTrash /></button></div></td></tr>);
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tour Companies Table */}
              {activeTab === 'tour-companies' && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1200px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Company</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Service Type</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Contact</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Price Range</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Verification</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {tourCompanies.filter(c => c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || c.company_name?.toLowerCase().includes(searchTerm.toLowerCase())).map(company => (
                          <tr key={company.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center"><FaBus className="text-blue-600 text-sm" /></div>
                                <div><p className="font-medium text-sm">{company.name}</p><p className="text-xs text-gray-500">{company.email || 'No email'}</p></div>
                              </div>
                            </td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{company.service_type || 'N/A'}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm"><div><p className="text-xs">{company.phone || 'N/A'}</p><p className="text-xs text-gray-500">{company.contact_person_name || 'No contact'}</p></div></td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{company.price_range || 'N/A'}<br/><span className="text-xs text-gray-500">{company.min_price} - {company.max_price} {company.currency}</span></td>
                            <td className="px-4 sm:px-6 py-4">{getVerificationBadge(company)}</td>
                            <td className="px-4 sm:px-6 py-4"><span className="text-xs">{company.verification_status || 'pending'}</span></td>
                            <td className="px-4 sm:px-6 py-4">
                              <div className="flex space-x-2 flex-wrap gap-1">
                                <button onClick={() => handleVerifyCompany(company.id, 'approve')} className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs hover:bg-green-200">Approve</button>
                                <button onClick={() => handleVerifyCompany(company.id, 'reject')} className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs hover:bg-red-200">Reject</button>
                                <button onClick={() => handleActivateCompany(company.id)} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs hover:bg-blue-200">Activate</button>
                                <button onClick={() => handleDeactivateCompany(company.id)} className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs hover:bg-yellow-200">Deactivate</button>
                                <button onClick={() => openModal('edit', company)} className="text-blue-600 hover:text-blue-800"><FaEdit /></button>
                                <button onClick={() => handlePermanentDeleteCompany(company.id)} className="text-red-600 hover:text-red-800"><FaTrash /></button>
                                <button onClick={() => openSubModal('package', company.id)} className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs hover:bg-purple-200">Packages</button>
                                <button onClick={() => openSubModal('discount', company.id)} className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs hover:bg-orange-200">Discounts</button>
                                <button onClick={() => { setSelectedCompanyId(company.id); setActiveTab('tour-documents'); }} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs hover:bg-gray-200">Docs</button>
                                <button onClick={() => { setSelectedCompanyId(company.id); setActiveTab('tour-gallery'); }} className="bg-pink-100 text-pink-700 px-2 py-1 rounded text-xs hover:bg-pink-200">Gallery</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tour Packages Table */}
              {activeTab === 'tour-packages' && selectedCompanyId && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Package Name</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Type</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Pricing Model</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Base Price</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Duration</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {tourPackages.filter(p => p.name?.toLowerCase().includes(searchTerm.toLowerCase())).map(pkg => (
                          <tr key={pkg.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 font-medium text-sm">{pkg.name}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{pkg.package_type}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{pkg.pricing_model}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{pkg.currency} {pkg.base_price}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{pkg.duration_days || 0} days / {pkg.duration_nights || 0} nights</td>
                            <td className="px-4 sm:px-6 py-4">{pkg.is_available ? <span className="text-green-600">Available</span> : <span className="text-red-600">Unavailable</span>}</td>
                            <td className="px-4 sm:px-6 py-4"><div className="flex space-x-2"><button className="text-blue-600 hover:text-blue-800"><FaEdit /></button><button onClick={() => handleDeletePackage(pkg.id)} className="text-red-600 hover:text-red-800"><FaTrash /></button></div></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tour Discounts Table */}
              {activeTab === 'tour-discounts' && selectedCompanyId && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Name</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Code</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Type</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Value</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Valid Period</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Usage</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {tourDiscounts.filter(d => d.name?.toLowerCase().includes(searchTerm.toLowerCase()) || d.discount_code?.toLowerCase().includes(searchTerm.toLowerCase())).map(discount => (
                          <tr key={discount.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 text-sm">{discount.name}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm font-mono">{discount.discount_code}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{discount.discount_type}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{discount.percentage_off ? `${discount.percentage_off}%` : discount.fixed_amount_off ? `${discount.currency} ${discount.fixed_amount_off}` : 'N/A'}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{new Date(discount.valid_from).toLocaleDateString()} - {new Date(discount.valid_to).toLocaleDateString()}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{discount.usage_count || 0} / {discount.usage_limit || '∞'}</td>
                            <td className="px-4 sm:px-6 py-4">{discount.is_active ? <span className="text-green-600">Active</span> : <span className="text-red-600">Inactive</span>}</td>
                            <td className="px-4 sm:px-6 py-4"><div className="flex space-x-2"><button className="text-blue-600 hover:text-blue-800"><FaEdit /></button><button onClick={() => handleDeleteDiscount(discount.id)} className="text-red-600 hover:text-red-800"><FaTrash /></button></div></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tour Documents Table */}
              {activeTab === 'tour-documents' && selectedCompanyId && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px]">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Document Type</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Document Name</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Uploaded</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                          <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {companyDocuments.map(doc => (
                          <tr key={doc.id} className="hover:bg-gray-50">
                            <td className="px-4 sm:px-6 py-4 text-sm capitalize">{doc.document_type}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{doc.document_name}</td>
                            <td className="px-4 sm:px-6 py-4 text-sm">{new Date(doc.uploaded_at).toLocaleDateString()}</td>
                            <td className="px-4 sm:px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${doc.status === 'approved' ? 'bg-green-100 text-green-700' : doc.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{doc.status}</span></td>
                            <td className="px-4 sm:px-6 py-4"><div className="flex space-x-2"><button onClick={() => handleVerifyDocument(doc.id, 'approved')} className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">Approve</button><button onClick={() => handleVerifyDocument(doc.id, 'rejected')} className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">Reject</button>{doc.file_url && <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800"><FaDownload /></a>}</div></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tour Gallery Table */}
              {activeTab === 'tour-gallery' && selectedCompanyId && (
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
                    {companyGallery.map(img => (
                      <div key={img.id} className="border rounded-lg overflow-hidden">
                        <img src={img.image_url} alt={img.caption} className="w-full h-40 object-cover" />
                        <div className="p-2">
                          <p className="text-xs font-medium">{img.caption}</p>
                          {img.location_name && <p className="text-xs text-gray-500">{img.location_name}</p>}
                          <div className="flex justify-end mt-2">
                            <button className="text-red-600 text-sm"><FaTrash /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {companyGallery.length === 0 && <div className="col-span-full text-center py-8 text-gray-500">No gallery images yet</div>}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Main Modal for Create/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-xl font-semibold">{modalMode === 'create' ? `Create ${activeTab === 'tour-companies' ? 'Tour Company' : activeTab.slice(0, -1)}` : `Edit ${activeTab === 'tour-companies' ? 'Tour Company' : activeTab.slice(0, -1)}`}</h3>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="text-gray-500 hover:text-gray-700"><FaTimes /></button>
            </div>
            <div className="p-6 space-y-4">
              {/* Users Form */}
              {activeTab === 'users' && (
                <>
                  <input type="text" placeholder="Full Name" className="w-full border rounded-lg px-4 py-2" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} />
                  <input type="email" placeholder="Email" className="w-full border rounded-lg px-4 py-2" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                  {modalMode === 'create' && <input type="password" placeholder="Password" className="w-full border rounded-lg px-4 py-2" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />}
                  <input type="tel" placeholder="Phone Number" className="w-full border rounded-lg px-4 py-2" value={formData.phone_number} onChange={(e) => setFormData({...formData, phone_number: e.target.value})} />
                  <select className="w-full border rounded-lg px-4 py-2" value={formData.user_type} onChange={(e) => setFormData({...formData, user_type: e.target.value})}>
                    <option value="visitor">Visitor</option>
                    <option value="admin">Admin</option>
                  </select>
                </>
              )}
              
              {/* Destinations Form */}
              {activeTab === 'destinations' && (
                <>
                  <input type="text" placeholder="Destination Name" className="w-full border rounded-lg px-4 py-2" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                  <textarea placeholder="Description" rows="4" className="w-full border rounded-lg px-4 py-2" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Category" className="border rounded-lg px-4 py-2" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} />
                    <input type="text" placeholder="Region" className="border rounded-lg px-4 py-2" value={formData.region} onChange={(e) => setFormData({...formData, region: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" step="any" placeholder="Latitude" className="border rounded-lg px-4 py-2" value={formData.latitude} onChange={(e) => setFormData({...formData, latitude: e.target.value})} />
                    <input type="number" step="any" placeholder="Longitude" className="border rounded-lg px-4 py-2" value={formData.longitude} onChange={(e) => setFormData({...formData, longitude: e.target.value})} />
                  </div>
                  <input type="text" placeholder="Best Time to Visit" className="w-full border rounded-lg px-4 py-2" value={formData.best_time_to_visit} onChange={(e) => setFormData({...formData, best_time_to_visit: e.target.value})} />
                  <input type="text" placeholder="Entry Fee" className="w-full border rounded-lg px-4 py-2" value={formData.entry_fee} onChange={(e) => setFormData({...formData, entry_fee: e.target.value})} />
                  <input type="text" placeholder="Opening Hours" className="w-full border rounded-lg px-4 py-2" value={formData.opening_hours} onChange={(e) => setFormData({...formData, opening_hours: e.target.value})} />
                  <input type="url" placeholder="Website" className="w-full border rounded-lg px-4 py-2" value={formData.website} onChange={(e) => setFormData({...formData, website: e.target.value})} />
                </>
              )}

              {/* Hotels Form */}
              {activeTab === 'hotels' && (
                <>
                  <select className="w-full border rounded-lg px-4 py-2" value={formData.destination_id || selectedDestinationId} onChange={(e) => { setFormData({...formData, destination_id: e.target.value}); setSelectedDestinationId(e.target.value); }} required>
                    <option value="">Select Destination (Required)</option>
                    {destinations.map(dest => (<option key={dest.id} value={dest.id}>{dest.name} - {dest.region}</option>))}
                  </select>
                  <input type="text" placeholder="Hotel Name" className="w-full border rounded-lg px-4 py-2" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                  <textarea placeholder="Description" rows="3" className="w-full border rounded-lg px-4 py-2" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                  <input type="text" placeholder="Address" className="w-full border rounded-lg px-4 py-2" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" step="any" placeholder="Latitude" className="border rounded-lg px-4 py-2" value={formData.latitude} onChange={(e) => setFormData({...formData, latitude: e.target.value})} />
                    <input type="number" step="any" placeholder="Longitude" className="border rounded-lg px-4 py-2" value={formData.longitude} onChange={(e) => setFormData({...formData, longitude: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Phone" className="border rounded-lg px-4 py-2" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                    <input type="email" placeholder="Email" className="border rounded-lg px-4 py-2" value={formData.hotel_email} onChange={(e) => setFormData({...formData, hotel_email: e.target.value})} />
                  </div>
                  <select className="w-full border rounded-lg px-4 py-2" value={formData.price_range} onChange={(e) => setFormData({...formData, price_range: e.target.value})}>
                    <option value="">Select Price Range</option>
                    <option value="Budget">Budget</option><option value="Mid-range">Mid-range</option><option value="Luxury">Luxury</option>
                  </select>
                  <input type="number" step="0.1" placeholder="Rating (0-5)" className="w-full border rounded-lg px-4 py-2" value={formData.rating} onChange={(e) => setFormData({...formData, rating: e.target.value})} />
                  <input type="text" placeholder="Website" className="w-full border rounded-lg px-4 py-2" value={formData.website} onChange={(e) => setFormData({...formData, website: e.target.value})} />
                </>
              )}

              {/* Tour Companies Form */}
              {activeTab === 'tour-companies' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Company Name" className="border rounded-lg px-4 py-2" value={formData.company_name} onChange={(e) => setFormData({...formData, company_name: e.target.value})} />
                    <input type="text" placeholder="Service Type" className="border rounded-lg px-4 py-2" value={formData.service_type} onChange={(e) => setFormData({...formData, service_type: e.target.value})} />
                  </div>
                  <textarea placeholder="Company Description" rows="3" className="w-full border rounded-lg px-4 py-2" value={formData.company_description} onChange={(e) => setFormData({...formData, company_description: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="email" placeholder="Email" className="border rounded-lg px-4 py-2" value={formData.company_email} onChange={(e) => setFormData({...formData, company_email: e.target.value})} />
                    <input type="tel" placeholder="Phone" className="border rounded-lg px-4 py-2" value={formData.company_phone} onChange={(e) => setFormData({...formData, company_phone: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="WhatsApp" className="border rounded-lg px-4 py-2" value={formData.whatsapp} onChange={(e) => setFormData({...formData, whatsapp: e.target.value})} />
                    <input type="url" placeholder="Website" className="border rounded-lg px-4 py-2" value={formData.company_website} onChange={(e) => setFormData({...formData, company_website: e.target.value})} />
                  </div>
                  <input type="text" placeholder="Address" className="w-full border rounded-lg px-4 py-2" value={formData.company_address} onChange={(e) => setFormData({...formData, company_address: e.target.value})} />
                  <div className="grid grid-cols-3 gap-4">
                    <input type="text" placeholder="Price Range" className="border rounded-lg px-4 py-2" value={formData.company_price_range} onChange={(e) => setFormData({...formData, company_price_range: e.target.value})} />
                    <input type="number" placeholder="Min Price" className="border rounded-lg px-4 py-2" value={formData.min_price} onChange={(e) => setFormData({...formData, min_price: e.target.value})} />
                    <input type="number" placeholder="Max Price" className="border rounded-lg px-4 py-2" value={formData.max_price} onChange={(e) => setFormData({...formData, max_price: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Established Year" className="border rounded-lg px-4 py-2" value={formData.established_year} onChange={(e) => setFormData({...formData, established_year: e.target.value})} />
                    <input type="text" placeholder="License Number" className="border rounded-lg px-4 py-2" value={formData.license_number} onChange={(e) => setFormData({...formData, license_number: e.target.value})} />
                  </div>
                  <input type="text" placeholder="Languages Spoken (comma-separated)" className="w-full border rounded-lg px-4 py-2" value={formData.languages} onChange={(e) => setFormData({...formData, languages: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Min Group Size" className="border rounded-lg px-4 py-2" value={formData.group_size_min} onChange={(e) => setFormData({...formData, group_size_min: e.target.value})} />
                    <input type="number" placeholder="Max Group Size" className="border rounded-lg px-4 py-2" value={formData.group_size_max} onChange={(e) => setFormData({...formData, group_size_max: e.target.value})} />
                  </div>
                  <textarea placeholder="Cancellation Policy" rows="2" className="w-full border rounded-lg px-4 py-2" value={formData.cancellation_policy} onChange={(e) => setFormData({...formData, cancellation_policy: e.target.value})} />
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2">Contact Person</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <input type="text" placeholder="Contact Name" className="border rounded-lg px-4 py-2" value={formData.contact_person_name} onChange={(e) => setFormData({...formData, contact_person_name: e.target.value})} />
                      <input type="text" placeholder="Title" className="border rounded-lg px-4 py-2" value={formData.contact_person_title} onChange={(e) => setFormData({...formData, contact_person_title: e.target.value})} />
                      <input type="tel" placeholder="Contact Phone" className="border rounded-lg px-4 py-2" value={formData.contact_person_phone} onChange={(e) => setFormData({...formData, contact_person_phone: e.target.value})} />
                      <input type="email" placeholder="Contact Email" className="border rounded-lg px-4 py-2" value={formData.contact_person_email} onChange={(e) => setFormData({...formData, contact_person_email: e.target.value})} />
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2">Social Media</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <input type="url" placeholder="Facebook URL" className="border rounded-lg px-4 py-2" value={formData.facebook} onChange={(e) => setFormData({...formData, facebook: e.target.value})} />
                      <input type="url" placeholder="Instagram URL" className="border rounded-lg px-4 py-2" value={formData.instagram} onChange={(e) => setFormData({...formData, instagram: e.target.value})} />
                      <input type="url" placeholder="Twitter/X URL" className="border rounded-lg px-4 py-2" value={formData.twitter} onChange={(e) => setFormData({...formData, twitter: e.target.value})} />
                      <input type="url" placeholder="LinkedIn URL" className="border rounded-lg px-4 py-2" value={formData.linkedin} onChange={(e) => setFormData({...formData, linkedin: e.target.value})} />
                      <input type="url" placeholder="YouTube URL" className="border rounded-lg px-4 py-2" value={formData.youtube} onChange={(e) => setFormData({...formData, youtube: e.target.value})} />
                      <input type="url" placeholder="TikTok URL" className="border rounded-lg px-4 py-2" value={formData.tiktok} onChange={(e) => setFormData({...formData, tiktok: e.target.value})} />
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t flex justify-end space-x-3">
              <button onClick={() => { setShowModal(false); resetForm(); }} className="px-4 py-2 border rounded-lg hover:bg-gray-100">Cancel</button>
              <button onClick={modalMode === 'create' ? handleSubmit : handleUpdate} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"><FaSave /> {modalMode === 'create' ? 'Create' : 'Update'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Sub Modal for Package/Discount Creation */}
      {showSubModal && (subModalType === 'package' || subModalType === 'discount') && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-xl font-semibold">Create {subModalType === 'package' ? 'Package' : 'Discount'}</h3>
              <button onClick={() => { setShowSubModal(false); resetForm(); }} className="text-gray-500 hover:text-gray-700"><FaTimes /></button>
            </div>
            <div className="p-6 space-y-4">
              {subModalType === 'package' && (
                <>
                  <input type="text" placeholder="Package Name" className="w-full border rounded-lg px-4 py-2" value={formData.package_name} onChange={(e) => setFormData({...formData, package_name: e.target.value})} />
                  <textarea placeholder="Description" rows="3" className="w-full border rounded-lg px-4 py-2" value={formData.package_description} onChange={(e) => setFormData({...formData, package_description: e.target.value})} />
                  <input type="text" placeholder="Short Description" className="w-full border rounded-lg px-4 py-2" value={formData.package_short_description} onChange={(e) => setFormData({...formData, package_short_description: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <select className="border rounded-lg px-4 py-2" value={formData.package_type} onChange={(e) => setFormData({...formData, package_type: e.target.value})}>
                      <option value="">Select Package Type</option>
                      <option value="safari">Safari</option><option value="beach">Beach</option><option value="cultural">Cultural</option><option value="adventure">Adventure</option><option value="custom">Custom</option>
                    </select>
                    <select className="border rounded-lg px-4 py-2" value={formData.pricing_model} onChange={(e) => setFormData({...formData, pricing_model: e.target.value})}>
                      <option value="">Select Pricing Model</option>
                      <option value="per_person">Per Person</option><option value="per_vehicle">Per Vehicle</option>
                      <option value="per_kilometer">Per Kilometer</option><option value="per_day">Per Day</option>
                      <option value="per_night">Per Night</option><option value="fixed">Fixed Price</option>
                    </select>
                  </div>
                  <input type="number" placeholder="Base Price" className="w-full border rounded-lg px-4 py-2" value={formData.base_price} onChange={(e) => setFormData({...formData, base_price: e.target.value})} />
                  <div className="grid grid-cols-3 gap-4">
                    <input type="number" placeholder="Duration Days" className="border rounded-lg px-4 py-2" value={formData.duration_days} onChange={(e) => setFormData({...formData, duration_days: e.target.value})} />
                    <input type="number" placeholder="Duration Nights" className="border rounded-lg px-4 py-2" value={formData.duration_nights} onChange={(e) => setFormData({...formData, duration_nights: e.target.value})} />
                    <input type="number" placeholder="Est. Distance (km)" className="border rounded-lg px-4 py-2" value={formData.estimated_distance_km} onChange={(e) => setFormData({...formData, estimated_distance_km: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Min People" className="border rounded-lg px-4 py-2" value={formData.min_people} onChange={(e) => setFormData({...formData, min_people: e.target.value})} />
                    <input type="number" placeholder="Max People" className="border rounded-lg px-4 py-2" value={formData.max_people} onChange={(e) => setFormData({...formData, max_people: e.target.value})} />
                  </div>
                  <textarea placeholder="Inclusions (comma-separated)" rows="2" className="w-full border rounded-lg px-4 py-2" value={formData.inclusions} onChange={(e) => setFormData({...formData, inclusions: e.target.value})} />
                  <textarea placeholder="Exclusions (comma-separated)" rows="2" className="w-full border rounded-lg px-4 py-2" value={formData.exclusions} onChange={(e) => setFormData({...formData, exclusions: e.target.value})} />
                  <textarea placeholder="Itinerary" rows="4" className="w-full border rounded-lg px-4 py-2" value={formData.itinerary} onChange={(e) => setFormData({...formData, itinerary: e.target.value})} />
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2"><input type="checkbox" checked={formData.is_available} onChange={(e) => setFormData({...formData, is_available: e.target.checked})} /> Available</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={formData.is_featured} onChange={(e) => setFormData({...formData, is_featured: e.target.checked})} /> Featured</label>
                  </div>
                </>
              )}
              {subModalType === 'discount' && (
                <>
                  <input type="text" placeholder="Discount Name" className="w-full border rounded-lg px-4 py-2" value={formData.discount_name} onChange={(e) => setFormData({...formData, discount_name: e.target.value})} />
                  <textarea placeholder="Description" rows="2" className="w-full border rounded-lg px-4 py-2" value={formData.discount_description} onChange={(e) => setFormData({...formData, discount_description: e.target.value})} />
                  <input type="text" placeholder="Discount Code" className="w-full border rounded-lg px-4 py-2 uppercase" value={formData.discount_code} onChange={(e) => setFormData({...formData, discount_code: e.target.value.toUpperCase()})} />
                  <div className="grid grid-cols-2 gap-4">
                    <select className="border rounded-lg px-4 py-2" value={formData.discount_type} onChange={(e) => setFormData({...formData, discount_type: e.target.value})}>
                      <option value="">Select Discount Type</option>
                      <option value="percentage">Percentage Off</option><option value="fixed_amount">Fixed Amount Off</option>
                      <option value="early_bird">Early Bird</option><option value="last_minute">Last Minute</option>
                      <option value="group">Group Discount</option><option value="seasonal">Seasonal</option><option value="loyalty">Loyalty</option>
                    </select>
                    {formData.discount_type === 'percentage' && <input type="number" placeholder="Percentage Off" className="border rounded-lg px-4 py-2" value={formData.percentage_off} onChange={(e) => setFormData({...formData, percentage_off: e.target.value})} />}
                    {formData.discount_type === 'fixed_amount' && <input type="number" placeholder="Fixed Amount Off" className="border rounded-lg px-4 py-2" value={formData.fixed_amount_off} onChange={(e) => setFormData({...formData, fixed_amount_off: e.target.value})} />}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="date" placeholder="Valid From" className="border rounded-lg px-4 py-2" value={formData.valid_from} onChange={(e) => setFormData({...formData, valid_from: e.target.value})} />
                    <input type="date" placeholder="Valid To" className="border rounded-lg px-4 py-2" value={formData.valid_to} onChange={(e) => setFormData({...formData, valid_to: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Min Booking Value" className="border rounded-lg px-4 py-2" value={formData.min_booking_value} onChange={(e) => setFormData({...formData, min_booking_value: e.target.value})} />
                    <input type="number" placeholder="Min Number of People" className="border rounded-lg px-4 py-2" value={formData.min_number_of_people} onChange={(e) => setFormData({...formData, min_number_of_people: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Min Days Advance" className="border rounded-lg px-4 py-2" value={formData.min_days_advance} onChange={(e) => setFormData({...formData, min_days_advance: e.target.value})} />
                    <input type="number" placeholder="Max Days Advance" className="border rounded-lg px-4 py-2" value={formData.max_days_advance} onChange={(e) => setFormData({...formData, max_days_advance: e.target.value})} />
                  </div>
                  <input type="number" placeholder="Usage Limit" className="w-full border rounded-lg px-4 py-2" value={formData.usage_limit} onChange={(e) => setFormData({...formData, usage_limit: e.target.value})} />
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2"><input type="checkbox" checked={formData.is_public} onChange={(e) => setFormData({...formData, is_public: e.target.checked})} /> Public (visible to all)</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})} /> Active</label>
                    <label className="flex items-center gap-2"><input type="checkbox" checked={formData.can_stack} onChange={(e) => setFormData({...formData, can_stack: e.target.checked})} /> Can Stack</label>
                  </div>
                </>
              )}
            </div>
            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t flex justify-end space-x-3">
              <button onClick={() => { setShowSubModal(false); resetForm(); }} className="px-4 py-2 border rounded-lg hover:bg-gray-100">Cancel</button>
              <button onClick={subModalType === 'package' ? handleCreatePackage : handleCreateDiscount} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"><FaSave /> Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;