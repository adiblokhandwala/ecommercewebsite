import React from "react";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-100 flex items-center justify-center px-4 py-16">
      <div className="bg-white shadow-2xl rounded-2xl max-w-3xl w-full p-10 border border-gray-200">
        <h1 className="text-4xl font-bold text-center mb-6 text-gray-900 tracking-tight">
          Get in Touch
        </h1>
        <p className="text-gray-600 text-center mb-10 max-w-md mx-auto">
          Whether you have a question about our pieces, need styling advice, or want to
          book a private consultation — we’re here for you.
        </p>

        <form className="space-y-6">
          <div>
            <label className="block text-left text-gray-700 font-medium mb-1">Full Name</label>
            <input
              type="text"
              placeholder="Your name"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>

          <div>
            <label className="block text-left text-gray-700 font-medium mb-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>

          <div>
            <label className="block text-left text-gray-700 font-medium mb-1">Message</label>
            <textarea
              rows="5"
              placeholder="Write your message..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-900"
            ></textarea>
          </div>

          <div className="text-center">
            <button
              type="submit"
              className="bg-black text-white px-6 py-3 rounded-full shadow-lg hover:bg-gray-800 transition-all font-semibold tracking-wide"
            >
              Send Message
            </button>
          </div>
        </form>

        <div className="mt-12 text-center text-gray-500 text-sm">
          Or email us directly at{" "}
          <a href="mailto:owner@aurumattire.com" className="text-gray-800 underline hover:text-black">
            owner@aurumattire.com
          </a>
        </div>
      </div>
    </div>
  );
}
