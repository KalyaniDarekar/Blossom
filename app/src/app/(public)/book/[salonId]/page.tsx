'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { publicApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, User, Scissors, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function BookingPage() {
  const params = useParams();
  const salonId = params.salonId as string;

  const [salon, setSalon] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<{time: string, staffId: string}[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Customer details
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    publicApi.getSalon(salonId)
      .then(res => setSalon(res.data.data))
      .catch(() => toast.error('Salon not found'))
      .finally(() => setLoading(false));
  }, [salonId]);

  useEffect(() => {
    if (step === 2 && selectedService && selectedDate) {
      setSlotsLoading(true);
      publicApi.getAvailability(salonId, { 
        date: selectedDate, 
        serviceId: selectedService.id, 
        staffId: selectedStaff?.id 
      })
      .then(res => setAvailableSlots(res.data.data))
      .catch(() => toast.error('Failed to load slots'))
      .finally(() => setSlotsLoading(false));
    }
  }, [step, selectedDate, selectedService, selectedStaff, salonId]);

  const handleBook = async () => {
    if (!name || !phone) return toast.error('Name and phone are required');
    try {
      // Find the staffId for the selected slot if 'Any' was selected
      const slot = availableSlots.find(s => s.time === selectedTime);
      const staffIdToBook = selectedStaff?.id || slot?.staffId;

      await publicApi.book(salonId, {
        serviceId: selectedService.id,
        staffId: staffIdToBook,
        date: selectedDate,
        time: selectedTime,
        customerName: name,
        customerPhone: phone,
        customerEmail: email
      });
      setStep(4);
    } catch (error) {
      toast.error('Booking failed. Please try again.');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-cream">Loading...</div>;
  if (!salon) return <div className="min-h-screen flex items-center justify-center bg-cream">Salon not found</div>;

  return (
    <div className="min-h-screen bg-cream selection:bg-gold-200">
      {/* Header */}
      <header className="bg-white border-b border-blush-100 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gold-400 flex items-center justify-center text-xl font-bold text-charcoal-700 overflow-hidden">
            {salon.logoUrl ? <img src={salon.logoUrl} alt="Logo" className="w-full h-full object-cover" /> : salon.name.charAt(0)}
          </div>
          <div>
            <h1 className="font-heading font-bold text-xl text-charcoal-700">{salon.name}</h1>
            <p className="text-charcoal-400 text-sm">{salon.address || 'Online Booking'}</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-12">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className="flex-1 h-1.5 rounded-full bg-blush-200 overflow-hidden">
              <motion.div 
                className="h-full bg-gold-400"
                initial={{ width: 0 }}
                animate={{ width: step >= s ? '100%' : '0%' }}
                transition={{ duration: 0.3 }}
              />
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1: Select Service */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-2xl font-heading font-bold text-charcoal-700 mb-6 flex items-center gap-3">
                <Scissors className="text-gold-400" /> Choose a Service
              </h2>
              <div className="grid gap-4">
                {salon.services.map((service: any) => (
                  <div 
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${selectedService?.id === service.id ? 'border-gold-400 bg-white shadow-lg' : 'border-transparent bg-white hover:border-blush-200 shadow-sm'}`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-charcoal-700 text-lg">{service.name}</h3>
                        <p className="text-charcoal-400 text-sm">{service.durationMins} mins</p>
                      </div>
                      <div className="text-xl font-heading font-bold text-gold-600">₹{service.price}</div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 flex justify-end">
                <button 
                  disabled={!selectedService}
                  onClick={() => setStep(2)}
                  className="bg-charcoal-700 text-white px-8 py-3 rounded-xl font-medium hover:bg-charcoal-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Date, Time & Staff */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <button onClick={() => setStep(1)} className="text-charcoal-400 hover:text-charcoal-700 mb-6 flex items-center gap-2 text-sm font-medium">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <h2 className="text-2xl font-heading font-bold text-charcoal-700 mb-6 flex items-center gap-3">
                <CalendarIcon className="text-gold-400" /> When would you like to come?
              </h2>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-blush-100 mb-8">
                <h3 className="font-semibold text-charcoal-700 mb-4 flex items-center gap-2"><User className="w-4 h-4 text-charcoal-400"/> Staff Preference</h3>
                <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                  <div 
                    onClick={() => { setSelectedStaff(null); setSelectedTime(null); }}
                    className={`shrink-0 px-6 py-3 rounded-xl border-2 cursor-pointer transition-all ${!selectedStaff ? 'border-gold-400 bg-gold-50 text-charcoal-700 font-medium' : 'border-blush-100 bg-white text-charcoal-400 hover:border-blush-200'}`}
                  >
                    Any Available
                  </div>
                  {salon.staff.map((staff: any) => (
                    <div 
                      key={staff.id}
                      onClick={() => { setSelectedStaff(staff); setSelectedTime(null); }}
                      className={`shrink-0 px-6 py-3 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${selectedStaff?.id === staff.id ? 'border-gold-400 bg-gold-50 text-charcoal-700 font-medium' : 'border-blush-100 bg-white text-charcoal-400 hover:border-blush-200'}`}
                    >
                      {staff.avatarUrl ? <img src={staff.avatarUrl} className="w-6 h-6 rounded-full" /> : <div className="w-6 h-6 rounded-full bg-blush-200 flex items-center justify-center text-xs">{staff.name[0]}</div>}
                      {staff.name}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-blush-100">
                <div className="flex items-center gap-4 mb-6">
                  <input 
                    type="date" 
                    value={selectedDate}
                    min={format(new Date(), 'yyyy-MM-dd')}
                    onChange={(e) => { setSelectedDate(e.target.value); setSelectedTime(null); }}
                    className="border-2 border-blush-200 rounded-xl px-4 py-2 font-medium text-charcoal-700 focus:border-gold-400 focus:outline-none"
                  />
                  {slotsLoading && <span className="text-sm text-charcoal-400">Loading slots...</span>}
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {!slotsLoading && availableSlots.length === 0 && (
                    <div className="col-span-full py-8 text-center text-charcoal-400">No availability on this date.</div>
                  )}
                  {!slotsLoading && availableSlots.map(slot => (
                    <button
                      key={slot.time}
                      onClick={() => setSelectedTime(slot.time)}
                      className={`py-3 rounded-xl font-medium border-2 transition-all ${selectedTime === slot.time ? 'border-gold-400 bg-gold-400 text-charcoal-900 shadow-md' : 'border-blush-100 text-charcoal-600 hover:border-gold-200 hover:bg-gold-50'}`}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button 
                  disabled={!selectedTime}
                  onClick={() => setStep(3)}
                  className="bg-charcoal-700 text-white px-8 py-3 rounded-xl font-medium hover:bg-charcoal-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Details */}
          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <button onClick={() => setStep(2)} className="text-charcoal-400 hover:text-charcoal-700 mb-6 flex items-center gap-2 text-sm font-medium">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <h2 className="text-2xl font-heading font-bold text-charcoal-700 mb-6">Your Details</h2>

              <div className="bg-white rounded-2xl p-8 shadow-sm border border-blush-100 mb-8">
                {/* Summary */}
                <div className="bg-blush-50 p-4 rounded-xl mb-8 flex flex-col gap-2 border border-blush-100">
                  <div className="flex justify-between items-center font-bold text-charcoal-700">
                    <span>{selectedService.name}</span>
                    <span>₹{selectedService.price}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-charcoal-500">
                    <span className="flex items-center gap-1"><CalendarIcon className="w-4 h-4" /> {format(new Date(selectedDate), 'MMM d, yyyy')}</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {selectedTime}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-charcoal-600 mb-1">Full Name *</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border-2 border-blush-200 rounded-xl px-4 py-3 focus:border-gold-400 focus:outline-none" placeholder="Jane Doe" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-charcoal-600 mb-1">Phone Number *</label>
                    <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full border-2 border-blush-200 rounded-xl px-4 py-3 focus:border-gold-400 focus:outline-none" placeholder="+91 98765 43210" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-charcoal-600 mb-1">Email Address (Optional)</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border-2 border-blush-200 rounded-xl px-4 py-3 focus:border-gold-400 focus:outline-none" placeholder="jane@example.com" />
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button 
                  disabled={!name || !phone}
                  onClick={handleBook}
                  className="bg-charcoal-700 text-white px-8 py-3 rounded-xl font-medium hover:bg-charcoal-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  Confirm Booking <CheckCircle className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Success */}
          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
              <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-heading font-bold text-charcoal-700 mb-4">Booking Confirmed!</h2>
              <p className="text-charcoal-400 mb-8 max-w-sm mx-auto">
                Thank you, {name.split(' ')[0]}. We've booked your appointment. We look forward to seeing you!
              </p>
              
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-blush-100 inline-block text-left mx-auto">
                <div className="font-bold text-charcoal-700 mb-2">{selectedService.name}</div>
                <div className="flex items-center gap-4 text-sm text-charcoal-500">
                  <span className="flex items-center gap-1"><CalendarIcon className="w-4 h-4" /> {format(new Date(selectedDate), 'MMM d, yyyy')}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {selectedTime}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
