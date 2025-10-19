import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl">🛡️</span>
              <span className="text-xl font-bold text-primary">Guardian Portal</span>
            </Link>
            <div className="flex gap-4">
              <Link to="/login" className="text-gray-700 hover:text-primary">Login</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-bold mb-6"
          >
            About Guardian Portal
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl max-w-3xl mx-auto"
          >
            A comprehensive anti-ragging solution designed to create safe educational environments
          </motion.p>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Mission */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            Guardian Portal is dedicated to eliminating ragging from educational institutions by providing a safe, 
            anonymous, and efficient platform for students to report incidents. We believe every student deserves 
            a harassment-free learning environment where they can focus on their education and personal growth.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Key Features</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="card">
              <h3 className="text-xl font-bold mb-3 text-primary">🔒 Complete Anonymity</h3>
              <p className="text-gray-700">
                Students can report incidents without revealing their identity, ensuring their safety and security.
              </p>
            </div>

            <div className="card">
              <h3 className="text-xl font-bold mb-3 text-primary">⚡ Swift Action</h3>
              <p className="text-gray-700">
                Dedicated anti-ragging squads respond immediately to complaints with real-time tracking and updates.
              </p>
            </div>

            <div className="card">
              <h3 className="text-xl font-bold mb-3 text-primary">📊 Transparent Process</h3>
              <p className="text-gray-700">
                Track your complaint status from submission to resolution with complete transparency.
              </p>
            </div>

            <div className="card">
              <h3 className="text-xl font-bold mb-3 text-primary">🎯 Multi-Role System</h3>
              <p className="text-gray-700">
                Separate dashboards for Students, Squad Members, Principals, and Administrators for efficient management.
              </p>
            </div>
          </div>
        </motion.div>

        {/* How It Works */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-6">How It Works</h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-bold text-xl">
                1
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Register & Login</h3>
                <p className="text-gray-700">Students create an account using their college credentials to access the portal.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-bold text-xl">
                2
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Submit Complaint</h3>
                <p className="text-gray-700">Report incidents anonymously with detailed descriptions and evidence if available.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-bold text-xl">
                3
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Assignment & Investigation</h3>
                <p className="text-gray-700">Principal assigns the complaint to anti-ragging squad who investigates the matter.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-bold text-xl">
                4
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">Resolution & Feedback</h3>
                <p className="text-gray-700">Case is resolved and students can provide feedback on the resolution process.</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Statistics */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="bg-primary text-white rounded-xl p-12 mb-16"
        >
          <h2 className="text-3xl font-bold mb-8 text-center">Our Impact</h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-5xl font-bold mb-2">500+</p>
              <p className="text-xl opacity-90">Cases Resolved</p>
            </div>
            <div>
              <p className="text-5xl font-bold mb-2">95%</p>
              <p className="text-xl opacity-90">Success Rate</p>
            </div>
            <div>
              <p className="text-5xl font-bold mb-2">24/7</p>
              <p className="text-xl opacity-90">Support Available</p>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Join Us in Creating Safer Campuses</h2>
          <p className="text-lg text-gray-700 mb-8 max-w-2xl mx-auto">
            Together, we can eliminate ragging and ensure every student feels safe and respected.
          </p>
          <Link to="/register">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary text-lg"
            >
              Get Started Now
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
