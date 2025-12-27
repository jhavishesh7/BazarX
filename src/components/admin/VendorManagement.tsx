import { useState, useEffect } from 'react';
import { Check, X, Eye, Shield } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function VendorManagement() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');

  useEffect(() => {
    fetchVendors();
  }, [filter]);

  const fetchVendors = async () => {
    let query = supabase
      .from('vendor_profiles')
      .select('*, profiles(business_name, email, created_at)')
      .order('created_at', { ascending: false });

    if (filter !== 'all') {
      query = query.eq('verification_status', filter);
    }

    const { data, error } = await query;

    if (!error && data) {
      setVendors(data);
    }
    setLoading(false);
  };

  const handleVerification = async (vendorId: string, status: 'verified' | 'rejected') => {
    const { error } = await supabase
      .from('vendor_profiles')
      .update({
        verification_status: status,
        verified_at: status === 'verified' ? new Date().toISOString() : null,
      })
      .eq('id', vendorId);

    if (!error) {
      fetchVendors();
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { color: string; label: string }> = {
      pending: { color: 'bg-yellow-100 text-yellow-700', label: 'Pending' },
      verified: { color: 'bg-green-100 text-green-700', label: 'Verified' },
      rejected: { color: 'bg-red-100 text-red-700', label: 'Rejected' },
    };

    const { color, label } = config[status] || config.pending;

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${color}`}>
        {label}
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
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          All Vendors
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
          onClick={() => setFilter('verified')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'verified' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          Verified
        </button>
        <button
          onClick={() => setFilter('rejected')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'rejected' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          Rejected
        </button>
      </div>

      {vendors.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Vendors Found</h3>
          <p className="text-gray-600">No vendors match the selected filter</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Business</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">PAN</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trust Score</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {vendors.map((vendor) => (
                <tr key={vendor.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{vendor.profiles?.business_name}</p>
                      <p className="text-sm text-gray-500">{vendor.profiles?.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{vendor.business_type}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{vendor.pan_number || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-gray-900">{vendor.trust_score}/100</span>
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(vendor.verification_status)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(vendor.profiles?.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {vendor.verification_status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleVerification(vendor.id, 'verified')}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                            title="Approve"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleVerification(vendor.id, 'rejected')}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Reject"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="View Details">
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
