import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube, FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import { GiKenya } from 'react-icons/gi';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <GiKenya className="text-3xl text-kenya-green" />
              <span className="font-bold text-xl">Kenya Explorer</span>
            </div>
            <p className="text-gray-400 mb-4">
              Discover the beauty of Kenya - from stunning national parks to pristine beaches, 
              rich culture, and unforgettable experiences.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FaFacebook size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FaTwitter size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FaInstagram size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition">
                <FaYoutube size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="text-gray-400 hover:text-white transition">
                  Destinations
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="text-gray-400 hover:text-white transition">
                  My Bookings
                </Link>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Popular Destinations */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Popular Destinations</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/destinations/1" className="text-gray-400 hover:text-white transition">
                  Maasai Mara
                </Link>
              </li>
              <li>
                <Link to="/destinations/2" className="text-gray-400 hover:text-white transition">
                  Diani Beach
                </Link>
              </li>
              <li>
                <Link to="/destinations/3" className="text-gray-400 hover:text-white transition">
                  Amboseli National Park
                </Link>
              </li>
              <li>
                <Link to="/destinations/4" className="text-gray-400 hover:text-white transition">
                  Lamu Island
                </Link>
              </li>
              <li>
                <Link to="/destinations/5" className="text-gray-400 hover:text-white transition">
                  Mount Kenya
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <FaMapMarkerAlt className="text-primary-500 mt-1 flex-shrink-0" />
                <span className="text-gray-400">
                  Nairobi, Kenya
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <FaPhone className="text-primary-500 flex-shrink-0" />
                <a href="tel:+254700000000" className="text-gray-400 hover:text-white transition">
                  +254 700 000 000
                </a>
              </li>
              <li className="flex items-center space-x-3">
                <FaEnvelope className="text-primary-500 flex-shrink-0" />
                <a href="mailto:info@kenyaexplorer.com" className="text-gray-400 hover:text-white transition">
                  info@kenyaexplorer.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {currentYear} Kenya Explorer. All rights reserved.</p>
          <div className="mt-2 space-x-4">
            <a href="#" className="text-sm hover:text-white transition">Privacy Policy</a>
            <span>|</span>
            <a href="#" className="text-sm hover:text-white transition">Terms of Service</a>
            <span>|</span>
            <a href="#" className="text-sm hover:text-white transition">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;