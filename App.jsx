import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Search, Filter } from 'lucide-react';
import ExpertListing from './pages/ExpertListing';
import ExpertDetail from './pages/ExpertDetail';
import MyBookings from './pages/MyBookings';

// Connect to backend socket
const socket = io('http://localhost:5001');

const Navigation = ({ search, setSearch, category, setCategory }) => {
  const location = useLocation();
  const categories = ['All', 'Medical', 'Finance', 'Technology', 'Legal', 'Fitness'];
  
  return (
    <header className="flex items-center justify-between">
      <Link to="/" className="logo">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-calendar-clock"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/></svg>
        ExpertConnect
      </Link>

      {location.pathname === '/' && (
        <div className="flex items-center gap-4 animate-fade-in mx-auto">
          <div className="relative flex items-center">
            <Search className="text-gray-500 absolute left-3" size={16} />
            <input
              type="text"
              placeholder="Search experts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 text-sm border-gray-700 bg-gray-800/50 focus:bg-gray-800"
              style={{ width: '250px', borderRadius: '10px' }}
            />
          </div>
          
          <div className="relative flex items-center">
            <Filter className="text-gray-500 absolute left-3" size={16} />
            <select 
              value={category} 
              onChange={(e) => setCategory(e.target.value)}
              className="pl-10 pr-4 py-2 text-sm border-gray-700 bg-gray-800/50 focus:bg-gray-800 appearance-none"
              style={{ width: '150px', borderRadius: '10px' }}
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      )}
      
      <div className={location.pathname !== '/' ? 'ml-auto' : ''}>
        <nav className="nav-links">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Find Experts</Link>
          <Link to="/my-bookings" className={location.pathname === '/my-bookings' ? 'active' : ''}>My Bookings</Link>
        </nav>
      </div>
    </header>
  );
};

function App() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  return (
    <Router>
      <div className="app-container">
        <Navigation 
          search={search} 
          setSearch={setSearch} 
          category={category} 
          setCategory={setCategory} 
        />
        <main className="animate-fade-in">
          <Routes>
            <Route path="/" element={<ExpertListing globalSearch={search} globalCategory={category} />} />
            <Route path="/expert/:id" element={<ExpertDetail socket={socket} />} />
            <Route path="/my-bookings" element={<MyBookings />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
