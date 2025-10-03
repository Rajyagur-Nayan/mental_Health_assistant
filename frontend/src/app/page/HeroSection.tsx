"use client";

import { FC } from "react";
import { motion } from "framer-motion";
import { Headset, ShieldCheck, FileText } from "lucide-react";
import Link from "next/link";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring" as const, stiffness: 100 },
  },
};

const buttonVariants = {
  hover: {
    scale: 1.05,
    boxShadow: "0px 10px 30px -5px rgba(99, 102, 241, 0.5)",
    transition: { yoyo: Infinity, duration: 0.3 },
  },
  tap: { scale: 0.95 },
};

const HomePage: FC = () => {
  // Smooth scroll function
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-gray-50 text-gray-800 font-sans min-h-screen flex flex-col scroll-smooth">
      {/* Navbar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white/80 backdrop-blur-md shadow-sm w-full p-4 flex justify-between items-center sticky top-0 z-20"
      >
        <Link href="/" className="text-lg font-semibold text-gray-900">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-indigo-600">MediVoice AI</h1>
          </div>
        </Link>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => scrollToSection("about")}
            className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
          >
            About
          </button>
          <button
            onClick={() => scrollToSection("features")}
            className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection("contact")}
            className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
          >
            Contact
          </button>
          <a
            href="/dashboard"
            className="text-gray-700 hover:text-indigo-600 font-medium transition-colors"
          >
            Dashboard
          </a>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <main
        className="flex-1 flex items-center justify-center text-center p-8"
        id="home"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-3xl"
        >
          <motion.h1
            variants={itemVariants}
            className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-4"
          >
            Your Intelligent{" "}
            <span className="text-indigo-600">Health Companion</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto"
          >
            Experience the future of healthcare with our real-time AI assistant.
            Get instant, reliable answers to your medical questions, securely
            and confidentially.
          </motion.p>

          <motion.div variants={itemVariants}>
            <a href="/dashboard">
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 font-bold text-white bg-indigo-600 rounded-full shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300"
              >
                Start Conversation
              </motion.button>
            </a>
          </motion.div>
        </motion.div>
      </main>

      {/* About Section */}
      <section id="about" className="bg-white w-full py-16">
        <div className="max-w-6xl mx-auto px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">About MediVoice AI</h2>
          <p className="text-gray-600 text-lg md:text-xl max-w-3xl mx-auto">
            MediVoice AI is an intelligent healthcare assistant that uses
            advanced AI to provide real-time voice interaction, transcription,
            and guidance. Our goal is to make healthcare more accessible,
            interactive, and private for everyone.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <motion.section
        id="features"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-gray-50 w-full py-16"
      >
        <div className="max-w-6xl mx-auto px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Features</h2>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-10"
          >
            <motion.div
              variants={itemVariants}
              className="flex flex-col items-center text-center p-6 bg-white rounded-xl border shadow-sm"
            >
              <div className="p-4 bg-indigo-100 rounded-full mb-4">
                <Headset className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Real-Time Assistance
              </h3>
              <p className="text-gray-600">
                Advanced voice recognition provides instant transcription and
                AI-powered responses to your health queries.
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="flex flex-col items-center text-center p-6 bg-white rounded-xl border shadow-sm"
            >
              <div className="p-4 bg-indigo-100 rounded-full mb-4">
                <ShieldCheck className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Secure & Confidential
              </h3>
              <p className="text-gray-600">
                Conversations are encrypted, ensuring your data remains private
                and secure.
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="flex flex-col items-center text-center p-6 bg-white rounded-xl border shadow-sm"
            >
              <div className="p-4 bg-indigo-100 rounded-full mb-4">
                <FileText className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Session Logging</h3>
              <p className="text-gray-600">
                Optionally record and transcribe sessions for personal records
                or to share with your doctor.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Contact Section */}
      <section id="contact" className="bg-white w-full py-16">
        <div className="max-w-3xl mx-auto px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">Contact Us</h2>
          <p className="text-gray-600 mb-6">
            Have questions or need support? Reach out to us, and we&apos;ll be
            happy to assist you.
          </p>
          <form className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Your Name"
              className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="email"
              placeholder="Your Email"
              className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <textarea
              placeholder="Your Message"
              rows={4}
              className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Send Message
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white text-center p-4">
        <p>
          &copy; 2025 MediVoice AI. All rights reserved. For informational
          purposes only.
        </p>
      </footer>
    </div>
  );
};

export default HomePage;
