import { Link } from 'react-router-dom';
import { MapPin, ShoppingBag, Languages, QrCode } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HomePage() {
  const features = [
    { icon: <MapPin />, title: "Live Map", desc: "Customers find you nearby instantly." },
    { icon: <Languages />, title: "Multilingual", desc: "Use the app in your local language." },
    { icon: <QrCode />, title: "UPI Ready", desc: "Auto-generate your business QR code." },
    { icon: <ShoppingBag />, title: "Digital Menu", desc: "Showcase your food with photos." }
  ];

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="bg-primary text-white py-20 px-6 text-center relative">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            Digitizing India's <span className="text-accent">Street Vendors</span>
          </h1>
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
            Zero cost. Zero commission. Your shop, your language, your future.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/map" className="bg-accent text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-lg transition active:scale-95">
              Find Vendors Near Me
            </Link>
            <Link to="/register" className="bg-white text-primary px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition active:scale-95">
              Register My Shop
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Feature Grid */}
      <section className="py-20 container mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-primary mb-12">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-8">
          {features.map((f, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center hover:shadow-md transition">
              <div className="text-accent mb-4 flex justify-center">{f.icon}</div>
              <h3 className="font-bold text-xl mb-2 text-primary">{f.title}</h3>
              <p className="text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}