import { useState, useEffect } from 'react';
import { FileText, MapPin, Clock, DollarSign, Package, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function AvailableRFQs() {
  const { profile } = useAuth();
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBidModal, setShowBidModal] = useState(false);
  const [selectedRFQ, setSelectedRFQ] = useState<any>(null);

  useEffect(() => {
    fetchRFQs();
  }, []);

  const fetchRFQs = async () => {
    const { data, error } = await supabase
      .from('rfqs')
      .select('*, buyer_profiles(user_id, profiles(business_name))')
      .in('status', ['published', 'in_bidding'])
      .eq('admin_approved', true)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!error && data) {
      setRfqs(data);
    }
    setLoading(false);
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
      <p className="text-gray-600 mb-6">Browse and bid on procurement requests from buyers</p>

      {rfqs.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-10 w-10 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No RFQs Available</h3>
          <p className="text-gray-600">
            Check back later for new procurement requests
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {rfqs.map((rfq) => (
            <div key={rfq.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{rfq.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{rfq.description}</p>
                  <p className="text-xs text-gray-500">
                    Posted by {rfq.buyer_profiles?.profiles?.business_name || 'Anonymous Buyer'}
                  </p>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                  Open for Bids
                </span>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="flex items-start gap-2">
                  <Package className="h-4 w-4 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Quantity</p>
                    <p className="font-semibold text-gray-900">{rfq.quantity.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <DollarSign className="h-4 w-4 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Budget</p>
                    <p className="font-semibold text-gray-900">
                      NPR {rfq.budget_min?.toLocaleString()}-{rfq.budget_max?.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="font-semibold text-gray-900">{rfq.delivery_city || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Deadline</p>
                    <p className="font-semibold text-gray-900">
                      {rfq.deadline ? new Date(rfq.deadline).toLocaleDateString() : 'Flexible'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  {rfq.bid_count || 0} bids • Posted {new Date(rfq.created_at).toLocaleDateString()}
                </p>
                <button
                  onClick={() => {
                    setSelectedRFQ(rfq);
                    setShowBidModal(true);
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Submit Bid
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showBidModal && selectedRFQ && (
        <BidForm
          rfq={selectedRFQ}
          onClose={() => {
            setShowBidModal(false);
            setSelectedRFQ(null);
          }}
          onSuccess={() => {
            setShowBidModal(false);
            setSelectedRFQ(null);
            fetchRFQs();
          }}
        />
      )}
    </div>
  );
}

function BidForm({ rfq, onClose, onSuccess }: { rfq: any; onClose: () => void; onSuccess: () => void }) {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    price_per_unit: '',
    delivery_timeline: '',
    delivery_cost: '0',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setLoading(true);
    try {
      const { data: vendorProfile } = await supabase
        .from('vendor_profiles')
        .select('id')
        .eq('user_id', profile.id)
        .maybeSingle();

      if (!vendorProfile) {
        alert('Error: Vendor profile not found.');
        setLoading(false);
        return;
      }

      const pricePerUnit = parseFloat(formData.price_per_unit);
      const totalPrice = pricePerUnit * rfq.quantity + parseFloat(formData.delivery_cost || '0');

      const { error } = await supabase
        .from('rfq_bids')
        .insert({
          rfq_id: rfq.id,
          vendor_id: vendorProfile.id,
          price_per_unit: pricePerUnit,
          total_price: totalPrice,
          delivery_timeline: formData.delivery_timeline,
          delivery_cost: parseFloat(formData.delivery_cost || '0'),
          message: formData.message || null,
          status: 'submitted',
        });

      if (error) {
        if (error.code === '23505') {
          alert('You have already submitted a bid for this RFQ.');
        } else {
          throw error;
        }
      } else {
        // Update bid count on RFQ
        const { data: currentRFQ } = await supabase
          .from('rfqs')
          .select('bid_count')
          .eq('id', rfq.id)
          .single();

        if (currentRFQ) {
          await supabase
            .from('rfqs')
            .update({ bid_count: (currentRFQ.bid_count || 0) + 1 })
            .eq('id', rfq.id);
        }
        onSuccess();
      }
    } catch (error: any) {
      alert(`Error submitting bid: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4">
        <div className="border-b border-gray-200 p-6 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-900">Submit Bid</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">{rfq.title}</h4>
            <p className="text-sm text-gray-600 mb-2">{rfq.description}</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-500">Quantity: </span>
                <span className="font-semibold">{rfq.quantity}</span>
              </div>
              <div>
                <span className="text-gray-500">Budget: </span>
                <span className="font-semibold">
                  NPR {rfq.budget_min?.toLocaleString()} - {rfq.budget_max?.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price per Unit (NPR) *
            </label>
            <input
              type="number"
              value={formData.price_per_unit}
              onChange={(e) => setFormData({ ...formData, price_per_unit: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              min="0"
              step="0.01"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Total: NPR {formData.price_per_unit ? (parseFloat(formData.price_per_unit) * rfq.quantity).toLocaleString() : '0'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Delivery Timeline *
            </label>
            <input
              type="text"
              value={formData.delivery_timeline}
              onChange={(e) => setFormData({ ...formData, delivery_timeline: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 7-10 days"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Delivery Cost (NPR)
            </label>
            <input
              type="number"
              value={formData.delivery_cost}
              onChange={(e) => setFormData({ ...formData, delivery_cost: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              min="0"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message (Optional)
            </label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Add any additional information about your bid..."
            />
          </div>

          <div className="flex gap-4 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Submitting...' : 'Submit Bid'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
