import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';
import { FaUser, FaSignOutAlt, FaBookmark } from 'react-icons/fa';
import { GiKenya } from 'react-icons/gi';

const Navbar = () => {
  const { user, logout, requireAuth, setShowLoginModal, setShowRegisterModal } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleBookingsClick = () => {
    if (requireAuth()) {
      navigate('/bookings');
    }
  };

  return (
    <>
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="container-custom">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <GiKenya className="text-3xl text-kenya-green" />
              <span className="font-bold text-xl text-gray-900">Kenya Explorer</span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/" className="text-gray-700 hover:text-primary-600 transition">
                Home
              </Link>
              <Link to="/destinations" className="text-gray-700 hover:text-primary-600 transition">
                Destinations
              </Link>
              <button
                onClick={handleBookingsClick}
                className="text-gray-700 hover:text-primary-600 transition"
              >
                My Bookings
              </button>

              {user ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600">
                    Hi, {user.full_name.split(' ')[0]}
                  </span>
                  <button
                    onClick={logout}
                    className="flex items-center space-x-1 text-red-600 hover:text-red-700"
                  >
                    <FaSignOutAlt />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setShowLoginModal(true)}
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => setShowRegisterModal(true)}
                    className="btn-primary"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t">
              <div className="flex flex-col space-y-3">
                <Link
                  to="/"
                  className="text-gray-700 hover:text-primary-600 py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Home
                </Link>
                <Link
                  to="/destinations"
                  className="text-gray-700 hover:text-primary-600 py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Destinations
                </Link>
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleBookingsClick();
                  }}
                  className="text-left text-gray-700 hover:text-primary-600 py-2"
                >
                  My Bookings
                </button>

                {user ? (
                  <div className="pt-3 border-t">
                    <div className="text-sm text-gray-600 mb-2">
                      Signed in as: <span className="font-medium">{user.full_name}</span>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center space-x-1 text-red-600"
                    >
                      <FaSignOutAlt />
                      <span>Logout</span>
                    </button>
                  </div>
                ) : (
                  <div className="pt-3 border-t space-y-2">
                    <button
                      onClick={() => {
                        setShowLoginModal(true);
                        setIsMenuOpen(false);
                      }}
                      className="w-full text-primary-600 border border-primary-600 py-2 rounded-lg"
                    >
                      Login
                    </button>
                    <button
                      onClick={() => {
                        setShowRegisterModal(true);
                        setIsMenuOpen(false);
                      }}
                      className="w-full btn-primary"
                    >
                      Sign Up
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      <LoginModal />
      <RegisterModal />
    </>
  );
};

export default Navbar;