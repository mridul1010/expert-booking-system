import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Star, Briefcase, Calendar as CalendarIcon, Clock, ArrowLeft } from 'lucide-react';
import BookingModal from '../components/BookingModal';

// Generate slots for a day
const generateSlots = () => {
  const slots = [];
  for (let i = 9; i <= 16; i++) {
    slots.push(`${i.toString().padStart(2, '0')}:00`);
  }
  return slots;
};

const ALL_SLOTS = generateSlots();

const ExpertDetail = ({ socket }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  useEffect(() => {
    fetchExpert();
  }, [id]);

  useEffect(() => {
    if (expert && selectedDate) {
      fetchBookedSlots();
    }
  }, [expert, selectedDate]);

  useEffect(() => {
    // Socket.io Real-Time Updates
    const handleSlotBooked = (data) => {
      // If the booking is for the currently viewed expert and date, update the UI
      if (data.expertId === id && data.date === selectedDate) {
        setBookedSlots(prev => {
          if (!prev.includes(data.timeSlot)) {
            return [...prev, data.timeSlot];
          }
          return prev;
        });
      }
    };

    socket.on('slotBooked', handleSlotBooked);

    return () => {
      socket.off('slotBooked', handleSlotBooked);
    };
  }, [id, selectedDate, socket]);

  const fetchExpert = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5001/experts/${id}`);
      setExpert(res.data);
    } catch (err) {
      setError('Expert not found.');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookedSlots = async () => {
    try {
      setSlotsLoading(true);
      const res = await axios.get(`http://localhost:5001/bookings/expert/${id}/slots`, {
        params: { date: selectedDate }
      });
      setBookedSlots(res.data);
    } catch (err) {
      console.error('Error fetching slots', err);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleBookSlot = (slot) => {
    setSelectedSlot(slot);
    setIsModalOpen(true);
  };

  const handleBookingSuccess = () => {
    setIsModalOpen(false);
    // Note: The slot will disable automatically via Socket.io, 
    // but we can also manually add it here for immediate feedback if we want.
    setBookedSlots(prev => [...prev, selectedSlot]);
    // Show success alert or navigate
    alert('Booking successful! Redirecting to your bookings...');
    navigate('/my-bookings');
  };

  if (loading) return <div className="mt-8 text-center"><div className="spinner"></div></div>;
  if (error || !expert) return <div className="text-center text-error mt-8 p-4">{error}</div>;

  return (
    <div>
      <button onClick={() => navigate(-1)} className="btn btn-secondary mb-6">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="card mb-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-2xl font-bold">{expert.name}</h1>
              <span className="badge">{expert.category}</span>
            </div>
            
            <div className="flex flex-wrap gap-6 mb-4">
              <div className="flex items-center gap-2 text-gray-500">
                <Briefcase size={18} />
                <span>{expert.experience} years experience</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <Star size={18} className="text-yellow-400" fill="currentColor" />
                <span>{expert.rating} / 5.0 Rating</span>
              </div>
            </div>
            
            <p className="text-gray-500 max-w-2xl">
              Book a 1-on-1 session with {expert.name} to get expert advice, career guidance, and practical insights tailored to your goals. Select an available time slot below to secure your booking.
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <CalendarIcon size={20} className="text-primary" />
          Availability & Booking
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 border-r border-gray-200 pr-0 md:pr-8">
            <label className="form-label mb-2 block">Select Date</label>
            <input 
              type="date" 
              value={selectedDate}
              min={new Date().toISOString().split('T')[0]} // Cannot book in the past
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full p-3 border rounded-lg"
            />
            
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100 text-sm text-blue-800">
              <p><strong>Note:</strong> Slots are updated in real-time. If someone else books a slot while you are viewing this page, it will automatically become disabled.</p>
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Clock size={18} /> Available Times on {new Date(selectedDate).toLocaleDateString()}
            </h3>
            
            {slotsLoading ? (
              <div className="flex justify-center p-8"><div className="spinner"></div></div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {ALL_SLOTS.map(slot => {
                  const isBooked = bookedSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      className="slot-btn"
                      disabled={isBooked}
                      onClick={() => handleBookSlot(slot)}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            )}
            
            {!slotsLoading && ALL_SLOTS.every(slot => bookedSlots.includes(slot)) && (
              <div className="text-center p-6 bg-gray-50 rounded-lg text-gray-500 border mt-4">
                No slots available for this date. Please select another date.
              </div>
            )}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <BookingModal 
          expert={expert} 
          date={selectedDate} 
          timeSlot={selectedSlot} 
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
};

export default ExpertDetail;
