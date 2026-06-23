import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Smartphone, Star, ShieldCheck, ArrowRight, Activity, Users, Percent } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Animated Counter Component triggered on scroll viewport entry
const StatCounter = ({ endValue, duration = 1500, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const end = parseInt(endValue);
    if (isNaN(end)) return;
    const stepTime = Math.max(Math.floor(duration / end), 15);
    
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [endValue, started]);

  return (
    <motion.span
      onViewportEnter={() => setStarted(true)}
      viewport={{ once: true }}
      className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary"
    >
      {count}
      {suffix}
    </motion.span>
  );
};

export const Landing = () => {
  const { user } = useAuth();

  // Hero sentence animation configuration
  const sentence = 'Skip the Wait. Save Your Time.';
  const words = sentence.split(' ');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 }
    }
  };

  const wordVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', damping: 15, stiffness: 100 } }
  };

  const features = [
    {
      icon: Smartphone,
      title: 'Book Online',
      description: 'Select your service and reserve a convenient time slot in under a minute from anywhere.'
    },
    {
      icon: Clock,
      title: 'Get Virtual Token',
      description: 'Receive an automated dynamic token and track queue position updates instantly.'
    },
    {
      icon: Activity,
      title: 'Track Live Progress',
      description: 'Monitor actual server times and get push warnings when it is time to walk up.'
    }
  ];

  const steps = [
    { num: '1', title: 'Choose Service', desc: 'Select department needs' },
    { num: '2', title: 'Select Date/Time', desc: 'Pick your slot vacancy' },
    { num: '3', title: 'Generate Token', desc: 'Unique digital ticket' },
    { num: '4', title: 'Arrive Just-in-time', desc: 'No queue wait times' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-brand-bgDark overflow-x-hidden">
      {/* 1. Hero Section */}
      <section className="relative flex flex-col items-center justify-center min-h-[85vh] px-4 text-center">
        {/* Abstract background blur shapes */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-primary/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-secondary/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-4xl mx-auto z-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap justify-center gap-x-3 text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6"
          >
            {words.map((word, idx) => (
              <motion.span key={idx} variants={wordVariants}>
                {word}
              </motion.span>
            ))}
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10"
          >
            QueueLess is a smart queue management ecosystem designed to sync customer arrivals with live service counters, removing wait times.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/register'}
              className="group bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold px-8 py-3 rounded-xl transition-all duration-300 shadow-xl shadow-brand-primary/30 flex items-center space-x-2"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-gray-400 hover:text-white border border-white/10 px-6 py-3 rounded-xl hover:bg-white/5 transition-all duration-300"
            >
              See How It Works
            </a>
          </motion.div>
        </div>
      </section>

      {/* 2. Stats Section */}
      <section className="py-12 bg-white/3 border-y border-white/5 relative">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center">
            <div className="flex items-baseline space-x-1">
              <StatCounter endValue="2" suffix="h+" />
            </div>
            <p className="text-sm text-gray-400 mt-2">Average saved per visit</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-baseline space-x-1">
              <StatCounter endValue="99" suffix="%" />
            </div>
            <p className="text-sm text-gray-400 mt-2">Active platform uptime</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-baseline space-x-1">
              <StatCounter endValue="500" suffix="+" />
            </div>
            <p className="text-sm text-gray-400 mt-2">Businesses skipping wait lines</p>
          </div>
        </div>
      </section>

      {/* 3. Features Section */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ecosystem Features</h2>
          <p className="text-gray-400 max-w-lg mx-auto text-sm">Everything you need to orchestrate crowds and appointments seamlessly.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ y: -5 }}
                className="glass-card p-8 rounded-2xl flex flex-col items-start transition-all"
              >
                <div className="p-3 bg-brand-primary/10 border border-brand-primary/20 text-brand-primary rounded-xl mb-6">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{feat.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feat.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. How it Works Section */}
      <section id="how-it-works" className="py-20 max-w-7xl mx-auto px-4 bg-brand-bgDark relative">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How QueueLess Works</h2>
          <p className="text-gray-400 max-w-lg mx-auto text-sm">Four steps to streamline your appointment workflow.</p>
        </div>

        {/* Step Flow Nodes */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Animated Connecting Line on Large Displays */}
          <div className="hidden lg:block absolute top-[44px] left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent -z-0 opacity-20" />

          {steps.map((step, idx) => (
            <div key={idx} className="flex flex-col items-center text-center relative z-10">
              <div className="w-16 h-16 rounded-full bg-brand-surfDark border border-white/10 flex items-center justify-center font-bold text-lg text-brand-primary shadow-lg mb-6 ring-4 ring-brand-bgDark">
                {step.num}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
              <p className="text-xs text-gray-500 max-w-[200px]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-brand-bgDark to-brand-surfDark border-t border-white/5 flex flex-col items-center justify-center">
        <div className="max-w-3xl text-center glass-card p-10 md:p-16 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-primary/5 to-brand-secondary/5 pointer-events-none" />
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to skip wait times?</h2>
          <p className="text-gray-400 max-w-lg mx-auto mb-10 text-sm md:text-base">Join thousands of users and organizations skipping waiting lines and managing flow dynamically.</p>
          <Link
            to={user ? '/dashboard' : '/register'}
            className="bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primary/90 hover:to-brand-secondary/90 text-white font-semibold px-8 py-3.5 rounded-xl transition-all shadow-xl shadow-brand-primary/20"
          >
            Get Free Token Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
