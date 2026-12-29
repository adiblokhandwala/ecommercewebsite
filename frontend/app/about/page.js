import React from "react";

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12 text-center">
      <h1 className="text-4xl font-bold mb-6">About Us</h1>

      <p className="text-lg text-gray-700 mb-4">
        Welcome to <span className="font-semibold">Aurum Attire</span> — your destination for modern
        luxury. We craft timeless garments for those who value sophistication,
        quality, and individuality.
      </p>

      <p className="text-lg text-gray-700 mb-4">
        Each piece is a reflection of art and attention to detail, built on the
        foundations of fine tailoring and sustainable luxury.
      </p>

      <p className="text-lg text-gray-700 mb-8">
        With global reach and bespoke collections, we blend tradition with innovation to
        serve the modern elite.
      </p>

      {/* VISION */}
      <div className="mt-10">
        <h2 className="text-2xl font-semibold mb-2">Our Vision</h2>
        <p className="text-gray-600">
          To redefine modern luxury through ethical craftsmanship, artistic excellence, and
          unmatched customer experience.
        </p>
      </div>

      {/* TEAM */}
      <div className="mt-16">
        <h2 className="text-3xl font-bold mb-4">Meet Our Team</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
          {[
            { name: "Aria Verma", title: "Creative Director" },
            { name: "Rohan Kapoor", title: "Founder & CEO" },
            { name: "Sana Mehta", title: "Head of Design" },
          ].map((member, index) => (
            <div key={index} className="bg-white shadow-md rounded-xl p-6">
              <div className="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-4" />
              <h3 className="text-xl font-semibold">{member.name}</h3>
              <p className="text-gray-500">{member.title}</p>
            </div>
          ))}
        </div>
      </div>

      {/* TIMELINE */}
      <div className="mt-16">
        <h2 className="text-3xl font-bold mb-4">Our Journey</h2>
        <div className="space-y-4 text-left">
          <div>
            <h4 className="font-semibold">2016</h4>
            <p className="text-gray-600">Founded in Mumbai with a small atelier and big dreams.</p>
          </div>
          <div>
            <h4 className="font-semibold">2019</h4>
            <p className="text-gray-600">Launched our first flagship store in Delhi.</p>
          </div>
          <div>
            <h4 className="font-semibold">2022</h4>
            <p className="text-gray-600">Expanded globally with online boutique & exclusive partnerships.</p>
          </div>
        </div>
      </div>

      {/* STORE LOCATIONS */}
      <div className="mt-16">
        <h2 className="text-3xl font-bold mb-4">Our Stores</h2>
        <p className="text-gray-700 mb-4">Visit us at one of our premium locations:</p>
        <ul className="text-gray-600 mb-6">
          <li>Mumbai – Bandra West</li>
          <li>Delhi – Connaught Place</li>
          <li>Dubai – Mall of the Emirates</li>
        </ul>
        <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500">
          [Map Placeholder]
        </div>
      </div>

      {/* CONTACT */}
      <div className="mt-16">
        <h2 className="text-2xl font-semibold mb-2">Contact Us</h2>
        <p className="text-gray-600">Email: contact@aurumattire.com</p>
        <p className="text-gray-600">Phone: +91 99999 88888</p>
      </div>
    </div>
  );
}
