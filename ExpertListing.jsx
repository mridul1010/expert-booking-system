import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, Star, Briefcase } from 'lucide-react';

const ExpertListing = ({ globalSearch, globalCategory }) => {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setPage(1); // Reset to first page when search or category changes
  }, [globalSearch, globalCategory]);

  useEffect(() => {
    fetchExperts();
  }, [globalSearch, globalCategory, page]);

  const fetchExperts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get('http://localhost:5001/experts', {
        params: { search: globalSearch, category: globalCategory, page, limit: 6 }
      });
      setExperts(res.data.experts);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      setError('Failed to load experts. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-24 text-center mt-8">
        <h1 className="text-2xl md:text-4xl font-bold mb-4 text-gradient">Find the Right Expert for You</h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">Book 1-on-1 sessions with top professionals across various fields. Elevate your career with personalized guidance.</p>
      </div>

      {/* States */}
      {loading ? (
        <div className="mt-8 mb-8">
          <div className="spinner"></div>
        </div>
      ) : error ? (
        <div className="text-center text-error mb-8 p-4 bg-red-50 rounded-lg border border-red-200">
          {error}
        </div>
      ) : experts.length === 0 ? (
        <div className="text-center text-gray-500 mt-8 mb-8 p-8 card">
          No experts found matching your criteria.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-stagger">
            {experts.map(expert => (
              <div key={expert._id} className="card flex flex-col justify-between">
                <div>
                  <div className="flex justify-end items-start mb-4">
                    <span className="badge">{expert.category}</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{expert.name}</h3>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
                    <Briefcase size={16} />
                    <span>{expert.experience} years experience</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                    <Star size={16} className="text-yellow-400" fill="currentColor" />
                    <span>{expert.rating} / 5.0</span>
                  </div>
                </div>
                <div className="flex justify-end mt-4 pt-4 border-t border-gray-100">
                  <Link to={`/expert/${expert._id}`} className="btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>
                    Book Session ➔
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <button 
                className="btn btn-secondary" 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                Previous
              </button>
              <span className="font-medium text-gray-500">
                Page {page} of {totalPages}
              </span>
              <button 
                className="btn btn-secondary" 
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ExpertListing;
