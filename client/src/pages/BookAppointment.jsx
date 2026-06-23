import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import { Stethoscope, FlaskConical, FileCheck2, Landmark, Clock, Calendar, Check, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';

const getServiceIcon = (prefix) => {
  switch (prefix) {
    case 'GC': return Stethoscope;
    case 'BT': return FlaskConical;
    case 'DV': return FileCheck2;
    case 'AO': return Landmark;
    default: return Stethoscope;
  }
};

const formatDateLocal = (date) => {
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const BookAppointment = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  
  // Selection States
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Success State
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // 1. Fetch services on load
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get('/services');
        if (response.data.success) {
          setServices(response.data.data);
        }
      } catch (err) {
        toast.error('Failed to load services');
      } finally {
        setLoadingServices(false);
      }
    };
    fetchServices();
  }, []);

  // 2. Compute next 7 days dynamically
  const getNext7Days = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  };
  const availableDates = getNext7Days();

  // 3. Fetch slots whenever service or date selection changes
  useEffect(() => {
    if (!selectedService || !selectedDate) return;

    const fetchAvailableSlots = async () => {
      try {
        setLoadingSlots(true);
        setSelectedSlot(null); // Reset slot
        
        // Format YYYY-MM-DD
        const dateStr = formatDateLocal(selectedDate);
        
        const response = await api.get(`/appointments/available-slots?serviceId=${selectedService._id}&date=${dateStr}`);
        if (response.data.success) {
          setSlots(response.data.data);
        }
      } catch (err) {
        toast.error('Failed to fetch available slots');
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchAvailableSlots();
  }, [selectedService, selectedDate]);

  // 4. Handle final booking submit
  const handleConfirmBooking = async () => {
    if (!selectedService || !selectedDate || !selectedSlot) return;

    try {
      setSubmitting(true);
      setError('');
      
      const dateStr = formatDateLocal(selectedDate);
      const response = await api.post('/appointments/book', {
        serviceId: selectedService._id,
        date: dateStr,
        timeSlot: selectedSlot
      });

      if (response.data.success) {
        setConfirmedBooking(response.data.data);
        setStep(5); // Success step
        
        // Launch confetti animation
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to book slot. Please try again.';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => {
    setError('');
    setStep(prev => prev - 1);
  };

  const stepsHeader = [
    { num: 1, name: 'Service' },
    { num: 2, name: 'Date' },
    { num: 3, name: 'Time Slot' },
    { num: 4, name: 'Confirm' }
  ];

  // Framer Motion slide variants
  const slideVariants = {
    enter: { opacity: 0, x: 20 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  if (loadingServices) {
    return (
      <div className="flex items-center justify-center min-h-[75vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Step Indicators Header */}
      {step < 5 && (
        <div className="mb-10">
          <div className="flex items-center justify-between max-w-md mx-auto">
            {stepsHeader.map((s, idx) => (
              <div key={s.num} className="flex items-center flex-1 last:flex-initial">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 border ${
                      step >= s.num
                        ? 'bg-brand-primary border-brand-primary text-white'
                        : 'bg-transparent border-white/10 text-gray-500'
                    }`}
                  >
                    {step > s.num ? <Check className="w-4 h-4" /> : s.num}
                  </div>
                  <span className="text-[10px] text-gray-400 mt-2 font-medium">{s.name}</span>
                </div>
                {idx < stepsHeader.length - 1 && (
                  <div
                    className={`h-[1px] flex-1 mx-2 transition-all duration-300 ${
                      step > s.num ? 'bg-brand-primary' : 'bg-white/10'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Steps Content Canvas */}
      <div className="glass-card rounded-3xl border border-white/10 p-6 md:p-10 min-h-[400px] flex flex-col relative overflow-hidden">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col"
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">Select Service</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                {services.map(s => {
                  const Icon = getServiceIcon(s.prefix);
                  const isSelected = selectedService?._id === s._id;
                  return (
                    <div
                      key={s._id}
                      onClick={() => setSelectedService(s)}
                      className={`glass-card p-6 rounded-2xl border cursor-pointer text-left transition-all duration-300 flex items-start space-x-4 ${
                        isSelected 
                          ? 'border-brand-primary bg-brand-primary/5 shadow-lg shadow-brand-primary/5' 
                          : 'border-white/10 hover:border-white/20 hover:bg-white/3'
                      }`}
                    >
                      <div className={`p-3 rounded-xl border ${
                        isSelected 
                          ? 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary' 
                          : 'bg-white/5 border-white/10 text-gray-400'
                      }`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white mb-1">{s.name}</h3>
                        <p className="text-xs text-gray-400 leading-relaxed mb-3">{s.description}</p>
                        <div className="flex items-center space-x-1.5 text-xs text-gray-500">
                          <Clock className="w-3.5 h-3.5 text-brand-primary" />
                          <span>Avg Duration: {s.avgDuration} mins</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-auto flex justify-end">
                <Button
                  onClick={nextStep}
                  disabled={!selectedService}
                  size="lg"
                >
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col"
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">Select Date</h2>
              
              {/* Date slider list */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
                {availableDates.map((date, idx) => {
                  const isSelected = selectedDate?.toDateString() === date.toDateString();
                  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
                  const dayNum = date.getDate();
                  const monthName = date.toLocaleDateString('en-US', { month: 'short' });
                  
                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedDate(date)}
                      className={`glass-card p-4 rounded-xl border text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center ${
                        isSelected 
                          ? 'border-brand-primary bg-brand-primary/5 shadow-lg' 
                          : 'border-white/10 hover:border-white/20 hover:bg-white/3'
                      }`}
                    >
                      <span className="text-xs text-gray-500 font-medium">{weekday}</span>
                      <span className="text-2xl font-extrabold text-white my-1">{dayNum}</span>
                      <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{monthName}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-auto flex justify-between">
                <Button onClick={prevStep} variant="outline" size="lg">
                  Back
                </Button>
                <Button onClick={nextStep} disabled={!selectedDate} size="lg">
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col"
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">Select Time Slot</h2>
              
              {loadingSlots ? (
                <div className="flex-1 flex items-center justify-center">
                  <Spinner size="md" />
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-8">
                  {slots.map(s => {
                    const isSelected = selectedSlot === s.slot;
                    return (
                      <button
                        key={s.slot}
                        disabled={!s.available}
                        onClick={() => setSelectedSlot(s.slot)}
                        className={`p-3.5 rounded-xl border font-semibold text-xs transition-all duration-300 ${
                          isSelected
                            ? 'bg-brand-primary border-brand-primary text-white shadow-lg'
                            : s.available
                              ? 'bg-white/3 border-white/10 text-gray-300 hover:border-white/20 hover:bg-white/5'
                              : 'bg-white/1 border-white/5 text-gray-600 cursor-not-allowed opacity-30'
                        }`}
                      >
                        <span className="block font-mono mb-1">{s.slot}</span>
                        <span className="block text-[9px] text-gray-500">
                          {s.available 
                            ? `${s.maxCapacity - s.bookingsCount} slots left` 
                            : 'Fully booked'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-auto flex justify-between">
                <Button onClick={prevStep} variant="outline" size="lg">
                  Back
                </Button>
                <Button onClick={nextStep} disabled={!selectedSlot} size="lg">
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col"
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">Confirm Appointment</h2>
              
              <div className="glass-card rounded-2xl p-6 border border-white/5 space-y-4 mb-6">
                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                  <span className="text-sm text-gray-400">Service</span>
                  <span className="text-sm font-bold text-white">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                  <span className="text-sm text-gray-400">Date</span>
                  <span className="text-sm font-bold text-white">
                    {selectedDate?.toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                  <span className="text-sm text-gray-400">Time Slot</span>
                  <span className="text-sm font-bold text-brand-primary font-mono">{selectedSlot}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Est. Average Duration</span>
                  <span className="text-sm font-bold text-gray-300">{selectedService?.avgDuration} mins</span>
                </div>
              </div>

              {error && (
                <div className="flex items-center space-x-2 border border-brand-danger/10 bg-brand-danger/5 text-brand-danger text-xs p-3 rounded-lg mb-6">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="mt-auto flex justify-between">
                <Button onClick={prevStep} variant="outline" size="lg" disabled={submitting}>
                  Back
                </Button>
                <Button
                  onClick={handleConfirmBooking}
                  loading={submitting}
                  size="lg"
                >
                  Generate Ticket
                </Button>
              </div>
            </motion.div>
          )}

          {step === 5 && confirmedBooking && (
            <motion.div
              key="step5"
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col items-center justify-center text-center py-6"
            >
              <div className="w-16 h-16 bg-brand-accent/15 border border-brand-accent/30 rounded-full flex items-center justify-center text-brand-accent mb-6">
                <Check className="w-8 h-8" />
              </div>

              <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2">Booking Confirmed!</h2>
              <p className="text-sm text-gray-400 max-w-sm mb-6">
                Your ticket has been generated successfully. You can track your wait position live.
              </p>

              <div className="glass-card bg-brand-surfDark border border-white/10 rounded-2xl py-6 px-10 mb-8 max-w-xs w-full shadow-xl">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">
                  Ticket Token
                </span>
                <span className="text-4xl font-extrabold text-white tracking-widest font-mono">
                  {confirmedBooking.tokenNumber}
                </span>
              </div>

              <Button
                onClick={() => navigate('/dashboard')}
                size="lg"
                className="px-10"
              >
                Go to Dashboard
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default BookAppointment;
