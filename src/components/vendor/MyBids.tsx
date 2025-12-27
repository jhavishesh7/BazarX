import { useState, useEffect } from 'react';
import { FileText, CheckCircle, Clock, XCircle, Eye } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function MyBids() {
  const { profile } = useAuth();
  const [bids, setBids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBids();
  }, []);

  const fetchBids = async () => {
    if (!profile) return;

    const { data: vendorProfile } = await supabase
      .from('vendor_profiles')
      .select('id')
      .eq('user_id', profile.id)
      .maybeSingle();

    if (vendorProfile) {
      const { data, error } = await supabase
        .from('rfq_bids')
        .select('*, rfqs(title, description, quantity, delivery_city, buyer_profiles(profiles(business_name)))')
        .eq('vendor_id', vendorProfile.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setBids(data);
      }
    }
    setLoading(false);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
      submitted: { color: 'bg-blue-100 text-blue-700', icon: Clock, label: 'Submitted' },
      shortlisted: { color: 'bg-yellow-100 text-yellow-700', icon: Clock, label: 'Shortlisted' },
      accepted: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Accepted' },
      rejected: { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Rejected' },
      withdrawn: { color: 'bg-gray-100 text-gray-700', icon: XCircle, label: 'Withdrawn' },
    };

    const config = statusConfig[status] || statusConfig.submitted;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="h-3.5 w-3.5" />
        {config.label}
      </span>
    );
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
        <p className="text-gray-600">Track your submitted bids and their status</p>
        <button
          onClick={() => window.location.reload()}
          className="text-blue-600 text-sm font-medium hover:underline"
        >
          Refresh
        </button>
      </div>

      {bids.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-10 w-10 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Bids Yet</h3>
          <p className="text-gray-600 mb-6">
            Start bidding on RFQs to win orders
          </p>
          <button
            onClick={() => {
              // Navigate to Available RFQs - this would need to be passed as prop or use router
              alert('Navigate to Available RFQs section');
            }}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Browse Available RFQs
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {bids.map((bid) => (
            <div key={bid.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {bid.rfqs?.title || 'RFQ Bid'}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {bid.rfqs?.description || 'No description'}
                  </p>
                  {bid.rfqs?.buyer_profiles?.profiles && (
                    <p className="text-xs text-gray-500">
                      Buyer: {bid.rfqs.buyer_profiles.profiles.business_name}
                    </p>
                  )}
                </div>
                {getStatusBadge(bid.status)}
              </div>

              <div className="grid grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Price per Unit</p>
                  <p className="font-semibold text-gray-900">NPR {Number(bid.price_per_unit).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Total Price</p>
                  <p className="font-semibold text-gray-900">NPR {Number(bid.total_price).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Delivery Timeline</p>
                  <p className="font-semibold text-gray-900">{bid.delivery_timeline || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Submitted</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(bid.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {bid.message && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Your Message:</p>
                  <p className="text-sm text-gray-700">{bid.message}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  Quantity: {bid.rfqs?.quantity || 'N/A'} • Location: {bid.rfqs?.delivery_city || 'N/A'}
                </p>
                <button className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
