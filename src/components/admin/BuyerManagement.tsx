import { useState, useEffect } from 'react';
import { Users, Eye, Shield } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function BuyerManagement() {
  const [buyers, setBuyers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBuyers();
  }, []);

  const fetchBuyers = async () => {
    const { data, error } = await supabase
      .from('buyer_profiles')
      .select('*, profiles(business_name, email, created_at, is_active)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setBuyers(data);
    }
    setLoading(false);
  };

  const toggleBuyerStatus = async (userId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from('profiles')
      .update({ is_active: !currentStatus })
      .eq('id', userId);

    if (!error) {
      fetchBuyers();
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
      <p className="text-gray-600 mb-6">Manage buyer accounts and activity</p>

      {buyers.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Buyers Yet</h3>
          <p className="text-gray-600">
            Buyer accounts will appear here once they register
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Business</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Credit Limit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Orders</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Spent</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {buyers.map((buyer) => (
                <tr key={buyer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{buyer.profiles?.business_name}</p>
                      <p className="text-sm text-gray-500">{buyer.profiles?.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 capitalize">{buyer.business_type || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">NPR {Number(buyer.credit_limit || 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{buyer.total_orders || 0}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">NPR {Number(buyer.total_spent || 0).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      buyer.profiles?.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {buyer.profiles?.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(buyer.profiles?.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleBuyerStatus(buyer.user_id, buyer.profiles?.is_active)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title={buyer.profiles?.is_active ? 'Deactivate' : 'Activate'}
                      >
                        <Shield className="h-4 w-4" />
                      </button>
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
