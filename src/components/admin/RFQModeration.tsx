import { useState, useEffect } from 'react';
import { FileText, Check, X, Eye } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function RFQModeration() {
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    fetchRFQs();
  }, [filter]);

  const fetchRFQs = async () => {
    let query = supabase
      .from('rfqs')
      .select('*, buyer_profiles(profiles(business_name, email))')
      .order('created_at', { ascending: false });

    if (filter === 'pending') {
      query = query.eq('admin_approved', false).in('status', ['draft', 'published']);
    } else if (filter === 'approved') {
      query = query.eq('admin_approved', true);
    } else if (filter === 'rejected') {
      query = query.eq('status', 'cancelled');
    }

    const { data, error } = await query;

    if (!error && data) {
      setRfqs(data);
    }
    setLoading(false);
  };

  const handleApproval = async (rfqId: string, approve: boolean) => {
    const { error } = await supabase
      .from('rfqs')
      .update({
        admin_approved: approve,
        status: approve ? 'published' : 'cancelled',
      })
      .eq('id', rfqId);

    if (!error) {
      fetchRFQs();
    } else {
      alert(`Error: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600">Review and approve procurement requests</p>
        <div className="flex gap-3">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'pending' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'approved' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            Approved
          </button>
        </div>
      </div>

      {rfqs.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No RFQs to Review</h3>
          <p className="text-gray-600">
            {filter === 'pending' ? 'No pending RFQs for moderation' : 'No RFQs match the selected filter'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {rfqs.map((rfq) => (
            <div key={rfq.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{rfq.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{rfq.description}</p>
                  <p className="text-xs text-gray-500">
                    Buyer: {rfq.buyer_profiles?.profiles?.business_name || 'Unknown'}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  rfq.admin_approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {rfq.admin_approved ? 'Approved' : 'Pending'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Quantity</p>
                  <p className="font-semibold">{rfq.quantity}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Budget</p>
                  <p className="font-semibold">
                    NPR {rfq.budget_min?.toLocaleString()} - {rfq.budget_max?.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Location</p>
                  <p className="font-semibold">{rfq.delivery_city || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Created</p>
                  <p className="font-semibold">{new Date(rfq.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              {!rfq.admin_approved && (
                <div className="flex items-center justify-between pt-4 border-t">
                  <p className="text-sm text-gray-600">RFQ #{rfq.rfq_number}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApproval(rfq.id, true)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
                    >
                      <Check className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleApproval(rfq.id, false)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors flex items-center gap-2"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
