import { useState, useEffect } from 'react';
import { Plus, Eye, Clock, CheckCircle, XCircle, MessageSquare, X, Send } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface MyRFQsProps {
  onCreateNew?: () => void;
  onViewDetails?: (rfq: any) => void;
}

export default function MyRFQs({ onCreateNew, onViewDetails }: MyRFQsProps) {
  const { profile } = useAuth();
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRFQ, setSelectedRFQ] = useState<any>(null);

  useEffect(() => {
    fetchRFQs();
  }, []);

  const fetchRFQs = async () => {
    const { data: buyerProfile } = await supabase
      .from('buyer_profiles')
      .select('id')
      .eq('user_id', profile?.id)
      .maybeSingle();

    if (buyerProfile) {
      const { data, error } = await supabase
        .from('rfqs')
        .select('*, rfq_bids(*, vendor_profiles(profiles(business_name)))')
        .eq('buyer_id', buyerProfile.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setRfqs(data);
      }
    }
    setLoading(false);
  };

  const handlePublish = async (rfqId: string) => {
    const { error } = await supabase
      .from('rfqs')
      .update({ 
        status: 'published',
        published_at: new Date().toISOString(),
        admin_approved: false // Needs admin approval
      })
      .eq('id', rfqId);

    if (!error) {
      fetchRFQs();
      alert('RFQ submitted for admin approval');
    } else {
      alert(`Error: ${error.message}`);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
      draft: { color: 'bg-gray-100 text-gray-700', icon: Clock, label: 'Draft' },
      published: { color: 'bg-blue-100 text-blue-700', icon: Eye, label: 'Published' },
      in_bidding: { color: 'bg-yellow-100 text-yellow-700', icon: Clock, label: 'In Bidding' },
      negotiating: { color: 'bg-orange-100 text-orange-700', icon: MessageSquare, label: 'Negotiating' },
      awarded: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Awarded' },
      cancelled: { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Cancelled' },
      completed: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Completed' },
    };

    const config = statusConfig[status] || statusConfig.draft;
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
        <p className="text-gray-600">Track and manage your procurement requests</p>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Create New RFQ
        </button>
      </div>

      {rfqs.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="h-10 w-10 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No RFQs Yet</h3>
          <p className="text-gray-600 mb-6">
            Create your first Request for Quotation
          </p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Create Your First RFQ
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {rfqs.map((rfq) => (
            <div key={rfq.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">{rfq.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{rfq.description}</p>
                </div>
                {getStatusBadge(rfq.status)}
              </div>

              <div className="grid grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Quantity</p>
                  <p className="font-semibold text-gray-900">{rfq.quantity.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Budget Range</p>
                  <p className="font-semibold text-gray-900">
                    NPR {rfq.budget_min?.toLocaleString()} - {rfq.budget_max?.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Location</p>
                  <p className="font-semibold text-gray-900">{rfq.delivery_city || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Bids Received</p>
                  <p className="font-semibold text-gray-900">{rfq.bid_count || rfq.rfq_bids?.length || 0} bids</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  Created {new Date(rfq.created_at).toLocaleDateString()}
                </p>
                <div className="flex gap-2">
                  {rfq.status === 'draft' && (
                    <button
                      onClick={() => handlePublish(rfq.id)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                    >
                      Publish
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setSelectedRFQ(rfq);
                      setShowDetailsModal(true);
                    }}
                    className="text-blue-600 text-sm font-medium hover:underline"
                  >
                    View Details →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateForm && (
        <CreateRFQForm
          onClose={() => setShowCreateForm(false)}
          onSuccess={() => {
            setShowCreateForm(false);
            fetchRFQs();
          }}
        />
      )}

      {showDetailsModal && selectedRFQ && (
        <RFQDetailsModal
          rfq={selectedRFQ}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedRFQ(null);
          }}
          onRefresh={fetchRFQs}
        />
      )}
    </div>
  );
}

// Create RFQ Form Component
function CreateRFQForm({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    quantity: 1,
    budget_min: '',
    budget_max: '',
    delivery_city: '',
    delivery_district: '',
    deadline: '',
    quality_requirements: '',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order');
    if (data) setCategories(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setLoading(true);
    try {
      const { data: buyerProfile } = await supabase
        .from('buyer_profiles')
        .select('id')
        .eq('user_id', profile.id)
        .maybeSingle();

      if (!buyerProfile) {
        alert('Error: Buyer profile not found.');
        setLoading(false);
        return;
      }

      const rfqNumber = `RFQ-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      const { error } = await supabase
        .from('rfqs')
        .insert({
          buyer_id: buyerProfile.id,
          rfq_number: rfqNumber,
          title: formData.title,
          description: formData.description,
          category_id: formData.category_id || null,
          quantity: formData.quantity,
          budget_min: formData.budget_min ? parseFloat(formData.budget_min) : null,
          budget_max: formData.budget_max ? parseFloat(formData.budget_max) : null,
          delivery_city: formData.delivery_city || null,
          delivery_district: formData.delivery_district || null,
          deadline: formData.deadline || null,
          quality_requirements: formData.quality_requirements || null,
          status: 'draft',
          admin_approved: false,
        });

      if (error) throw error;
      onSuccess();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-900">Create New RFQ</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name_en}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Quantity *</label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min="1"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Min Budget (NPR)</label>
              <input
                type="number"
                value={formData.budget_min}
                onChange={(e) => setFormData({ ...formData, budget_min: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max Budget (NPR)</label>
              <input
                type="number"
                value={formData.budget_max}
                onChange={(e) => setFormData({ ...formData, budget_max: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min="0"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Delivery City</label>
              <input
                type="text"
                value={formData.delivery_city}
                onChange={(e) => setFormData({ ...formData, delivery_city: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Deadline</label>
              <input
                type="datetime-local"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quality Requirements</label>
            <textarea
              value={formData.quality_requirements}
              onChange={(e) => setFormData({ ...formData, quality_requirements: e.target.value })}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
              {loading ? 'Creating...' : 'Create RFQ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// RFQ Details Modal
function RFQDetailsModal({ rfq, onClose, onRefresh }: { rfq: any; onClose: () => void; onRefresh: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-900">RFQ Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <h4 className="font-bold text-lg mb-2">{rfq.title}</h4>
            <p className="text-gray-600">{rfq.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Quantity</p>
              <p className="font-semibold">{rfq.quantity}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Budget Range</p>
              <p className="font-semibold">NPR {rfq.budget_min?.toLocaleString()} - {rfq.budget_max?.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Location</p>
              <p className="font-semibold">{rfq.delivery_city || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Deadline</p>
              <p className="font-semibold">{rfq.deadline ? new Date(rfq.deadline).toLocaleString() : 'Flexible'}</p>
            </div>
          </div>
          {rfq.rfq_bids && rfq.rfq_bids.length > 0 && (
            <div>
              <h5 className="font-bold mb-3">Bids Received ({rfq.rfq_bids.length})</h5>
              <div className="space-y-3">
                {rfq.rfq_bids.map((bid: any) => (
                  <div key={bid.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold">{bid.vendor_profiles?.profiles?.business_name || 'Unknown Vendor'}</p>
                        <p className="text-sm text-gray-600">Price: NPR {Number(bid.price_per_unit).toLocaleString()}/unit</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs ${
                        bid.status === 'accepted' ? 'bg-green-100 text-green-700' :
                        bid.status === 'shortlisted' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {bid.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">Total: NPR {Number(bid.total_price).toLocaleString()}</p>
                    <p className="text-sm text-gray-600">Delivery: {bid.delivery_timeline}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
