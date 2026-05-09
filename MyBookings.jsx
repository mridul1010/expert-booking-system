import React, { useState } from 'react';
import axios from 'axios';
import { Search, Calendar as CalendarIcon, Clock, CheckCircle, Clock3 } from 'lucide-react';

const MyBookings = () => {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!email) return;

    try {
      setLoading(true);
      setError(null);
      setHasSearched(true);
      const res = await axios.get('http://localhost:5001/bookings', {
        params: { email }
      });
      setBookings(res.data);
    } catch (err) {
      setError('Failed to fetch bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return <span className="badge badge-success flex items-center gap-1"><CheckCircle size={12} /> Confirmed</span>;
      case 'Completed':
        return <span className="badge flex items-center gap-1" style={{ backgroundColor: '#e5e7eb', color: '#374151' }}><CheckCircle size={12} /> Completed</span>;
      case 'Pending':
      default:
        return <span className="badge badge-warning flex items-center gap-1"><Clock3 size={12} /> Pending</span>;
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-8">
      <div className="text-center mb-20">
        <h1 className="text-2xl md:text-4xl font-bold mb-4 text-gradient">My Bookings</h1>
        <p className="text-gray-500 text-lg">Enter your email address to view your past and upcoming sessions.</p>
      </div>

      <div className="card mb-16 border-0 shadow-lg">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-6">
          <input 
            type="email" 
            placeholder="Enter your email address..." 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-grow shadow-sm border-gray-200"
            style={{ height: '3.5rem', borderRadius: '12px' }}
          />
          <button type="submit" className="btn btn-primary px-8" style={{ height: '3.5rem', borderRadius: '12px' }} disabled={loading}>
            {loading ? 'Searching...' : <><Search size={20} /> Search</>}
          </button>
        </form>
      </div>

      {error && <div className="text-error p-4 bg-red-50 rounded-xl text-center mb-8 border border-red-200">{error}</div>}

      {hasSearched && !loading && !error && (
        <div className="animate-fade-in">
          <h2 className="text-xl font-bold mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">Your Sessions</h2>
          
          {bookings.length === 0 ? (
            <div className="text-center p-12 bg-gray-50 dark:bg-gray-800 rounded-xl text-gray-500 border border-gray-100 dark:border-gray-700">
              No bookings found for this email address.
            </div>
          ) : (
            <div className="grid gap-6 animate-stagger">
              {bookings.map(booking => (
                <div key={booking._id} className="card flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-l-4" style={{ borderLeftColor: 'var(--primary-color)' }}>
                  <div>
                    <h3 className="text-lg font-semibold mb-1">Session with {booking.expertId?.name || 'Unknown Expert'}</h3>
                    <div className="text-sm text-gray-500 mb-2">{booking.expertId?.category}</div>
                    
                    <div className="flex flex-wrap gap-4 text-sm font-medium">
                      <div className="flex items-center gap-1">
                        <CalendarIcon size={16} className="text-primary" />
                        {new Date(booking.date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={16} className="text-primary" />
                        {booking.timeSlot}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                    {getStatusBadge(booking.status)}
                    <span className="text-xs text-gray-400">Booked on {new Date(booking.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
