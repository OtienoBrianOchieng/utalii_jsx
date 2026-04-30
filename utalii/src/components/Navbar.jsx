// src/components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';
import { 
  FaUser, FaSignOutAlt, FaBookmark, FaHome, 
  FaMapMarkedAlt, FaHotel, FaCompass, FaGlobe,
  FaBars, FaTimes, FaUserCircle, FaHeart, 
  FaCog, FaQuestionCircle, FaWhatsapp, FaShieldAlt
} from 'react-icons/fa';
import { GiKenya } from 'react-icons/gi';

const Navbar = () => {
  // Hooks
  const { user, logout, requireAuth, setShowLoginModal, setShowRegisterModal } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // State
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Effects
  useEffect(() => {
    // Check if user is admin
    if (user && user.user_type === 'admin') {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
    }
  }, [user]);

  useEffect(() => {
    // Handle scroll effect
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Close menu when route changes
    setIsMenuOpen(false);
  }, [location]);

  // Handlers
  const handleBookingsClick = () => {
    if (requireAuth()) {
      navigate('/bookings');
      setIsMenuOpen(false);
    }
  };

  const handleAdminClick = () => {
    if (requireAuth() && isAdmin) {
      navigate('/admin');
      setIsMenuOpen(false);
    }
  };

  const handleNavClick = () => {
    setIsMenuOpen(false);
  };

  const handleWhatsAppClick = () => {
    window.open('https://wa.me/254746022125', '_blank');
  };

  // Data
  const navItems = [
    { path: '/', label: 'Home', icon: <FaHome className="text-lg" /> },
    { path: '/destinations', label: 'Destinations', icon: <FaMapMarkedAlt className="text-lg" /> },
  ];

  return (
    <>
      {/* Main Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-300 ${
        scrolled 
          ? 'bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 shadow-2xl' 
          : 'bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900'
      }`}>
        <div className="container-custom">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center space-x-2 group"
              onClick={handleNavClick}
            >
              <div className="relative">
                <GiKenya className="text-3xl text-yellow-500 transition-transform group-hover:scale-110 duration-300" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-xl text-white leading-tight">
                  Kenya<span className="text-yellow-500">Explorer</span>
                </span>
                <span className="text-[10px] text-gray-400 hidden sm:block">Discover the Magic of Kenya</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative px-4 py-2 rounded-lg transition-all duration-300 flex items-center space-x-2 ${
                    location.pathname === item.path
                      ? 'text-yellow-500 bg-white/10'
                      : 'text-gray-300 hover:text-yellow-500 hover:bg-white/5'
                  }`}
                  onClick={handleNavClick}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            {/* Desktop User Actions */}
            <div className="hidden lg:flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  {/* Admin Dashboard Link */}
                  {isAdmin && (
                    <button
                      onClick={handleAdminClick}
                      className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-white/10 transition text-purple-400 hover:text-purple-300"
                    >
                      <FaShieldAlt className="text-purple-400" />
                      <span className="text-sm font-medium">Admin</span>
                    </button>
                  )}
                  
                  {/* Bookings Link */}
                  {!isAdmin && (
                    <button
                      onClick={handleBookingsClick}
                      className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-white/10 transition text-gray-300 hover:text-yellow-500"
                    >
                      <FaBookmark className="text-yellow-500" />
                      <span className="text-sm">Bookings</span>
                    </button>
                  )}
                  
                  
                  {/* User Dropdown */}
                  <div className="relative group">
                    <button className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-white/10 transition">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center text-white font-bold">
                        {user.full_name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-gray-300">
                        {user.full_name.split(' ')[0]}
                      </span>
                    </button>
                    
                    {/* Dropdown Menu */}
                    <div className="absolute right-0 top-full mt-2 w-56 bg-gray-800 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 border border-gray-700">
                      <div className="p-2">
                        <div className="px-3 py-2 border-b border-gray-700">
                          <p className="text-sm font-medium text-white">{user.full_name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                        
                        {/* Admin link in dropdown */}
                        {isAdmin && (
                          <Link
                            to="/admin"
                            className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-700 transition text-purple-400 hover:text-purple-300"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            <FaShieldAlt className="text-purple-400" />
                            <span className="text-sm">Admin Dashboard</span>
                          </Link>
                        )}
                        
                        <Link
                          to="/profile"
                          className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-700 transition text-gray-300 hover:text-white"
                        >
                          <FaUserCircle className="text-gray-400" />
                          <span className="text-sm">My Profile</span>
                        </Link>
                        
                        <Link
                          to="/saved"
                          className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-700 transition text-gray-300 hover:text-white"
                        >
                          <FaHeart className="text-gray-400" />
                          <span className="text-sm">Saved Places</span>
                        </Link>
                        
                        <button
                          onClick={logout}
                          className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-red-900/50 text-red-400 hover:text-red-300 transition mt-1 border-t border-gray-700"
                        >
                          <FaSignOutAlt />
                          <span className="text-sm">Logout</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setShowLoginModal(true)}
                    className="px-4 py-2 rounded-lg text-gray-300 hover:text-yellow-500 hover:bg-white/10 transition"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setShowRegisterModal(true)}
                    className="px-5 py-2 rounded-lg bg-gradient-to-r from-yellow-500 to-orange-500 text-gray-900 font-medium hover:shadow-lg transition-all duration-300"
                  >
                    Sign Up Free
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden relative w-10 h-10 rounded-lg hover:bg-white/10 transition flex items-center justify-center"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <div className={`absolute transition-all duration-300 ${isMenuOpen ? 'opacity-0 rotate-90' : 'opacity-100'}`}>
                <FaBars className="text-xl text-white" />
              </div>
              <div className={`absolute transition-all duration-300 ${isMenuOpen ? 'opacity-100' : 'opacity-0 rotate-90'}`}>
                <FaTimes className="text-xl text-white" />
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 z-[1001] lg:hidden transition-all duration-500 ease-out ${isMenuOpen ? 'visible' : 'invisible'}`}>
        {/* Backdrop */}
        <div 
          className={`absolute inset-0 bg-black transition-opacity duration-500 ${
            isMenuOpen ? 'opacity-70' : 'opacity-0'
          }`}
          onClick={() => setIsMenuOpen(false)}
        />
        
        {/* Menu Panel */}
        <div className={`absolute top-0 right-0 bottom-0 w-[85%] max-w-sm bg-gradient-to-b from-gray-900 to-gray-800 shadow-2xl transition-all duration-500 ease-out transform ${
          isMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
          {/* Menu Header */}
          <div className="p-6 border-b border-gray-700 bg-gradient-to-r from-gray-800 to-gray-900">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <GiKenya className="text-3xl text-yellow-500" />
                <div>
                  <span className="font-bold text-xl text-white">KenyaExplorer</span>
                  <p className="text-xs text-gray-400">Discover the Magic</p>
                </div>
              </div>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600 transition"
              >
                <FaTimes className="text-gray-300" />
              </button>
            </div>
            
            {/* User Section */}
            {user ? (
              <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-xl border border-gray-700">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center text-white text-xl font-bold">
                  {user.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-white">{user.full_name}</p>
                  <p className="text-xs text-gray-400">{user.email}</p>
                  {isAdmin && (
                    <p className="text-xs text-purple-400 mt-1 flex items-center gap-1">
                      <FaShieldAlt size={10} /> Administrator
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setShowLoginModal(true);
                    setIsMenuOpen(false);
                  }}
                  className="w-full py-3 rounded-lg border-2 border-yellow-500 text-yellow-500 font-medium hover:bg-yellow-500/10 transition"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setShowRegisterModal(true);
                    setIsMenuOpen(false);
                  }}
                  className="w-full py-3 rounded-lg bg-gradient-to-r from-yellow-500 to-orange-500 text-gray-900 font-medium hover:shadow-lg transition"
                >
                  Sign Up Free
                </button>
              </div>
            )}
          </div>
          
          {/* Navigation Links */}
          <div className="p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Main Menu</p>
            <div className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    location.pathname === item.path
                      ? 'bg-yellow-500/10 text-yellow-500'
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                  onClick={handleNavClick}
                >
                  <div className="w-8">{item.icon}</div>
                  <span className="flex-1 font-medium">{item.label}</span>
                </Link>
              ))}
              
              <button
                onClick={handleBookingsClick}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-gray-700 transition"
              >
                <div className="w-8"><FaBookmark className="text-lg" /></div>
                <span className="flex-1 font-medium">My Bookings</span>
              </button>
              
              {/* Admin Dashboard Link in Mobile Menu */}
              {isAdmin && (
                <button
                  onClick={handleAdminClick}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-purple-400 hover:bg-gray-700 transition"
                >
                  <div className="w-8"><FaShieldAlt className="text-lg" /></div>
                  <span className="flex-1 font-medium">Admin Dashboard</span>
                </button>
              )}
            </div>
          </div>
          
          {/* Footer Links */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700 bg-gray-800">
            <div className="flex justify-around">
              <button
                onClick={handleWhatsAppClick}
                className="flex flex-col items-center text-gray-400 hover:text-green-500 transition group"
              >
                <FaWhatsapp className="text-xl group-hover:scale-110 transition" />
                <span className="text-[10px] mt-1">WhatsApp</span>
              </button>
              <button className="flex flex-col items-center text-gray-400 hover:text-yellow-500 transition group">
                <FaQuestionCircle className="text-xl group-hover:scale-110 transition" />
                <span className="text-[10px] mt-1">Help</span>
              </button>
              <Link
                to="/faq"
                className="flex flex-col items-center text-gray-400 hover:text-yellow-500 transition group"
                onClick={() => setIsMenuOpen(false)}
              >
                <FaCog className="text-xl group-hover:scale-110 transition" />
                <span className="text-[10px] mt-1">Support</span>
              </Link>
            </div>
            <p className="text-center text-[10px] text-gray-500 mt-3">
              © 2024 Kenya Explorer
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <LoginModal />
      <RegisterModal />
    </>
  );
};

export default Navbar;