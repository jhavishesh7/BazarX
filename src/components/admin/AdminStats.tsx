import { useState, useEffect } from 'react';
import { Users, Store, FileText, ShoppingBag, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function AdminStats() {
  const [stats, setStats] = useState({
    vendors: 0,
    buyers: 0,
    rfqs: 0,
    orders: 0,
    revenue: 0,
    pendingReviews: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [vendors, buyers, rfqs, orders, pendingVendors] = await Promise.all([
        supabase.from('vendor_profiles').select('id', { count: 'exact', head: true }),
        supabase.from('buyer_profiles').select('id', { count: 'exact', head: true }),
        supabase.from('rfqs').select('id', { count: 'exact', head: true }).in('status', ['published', 'in_bidding']),
        supabase.from('orders').select('id, total_amount', { count: 'exact' }),
        supabase.from('vendor_profiles').select('id', { count: 'exact', head: true }).eq('verification_status', 'pending'),
      ]);

      const totalRevenue = orders.data?.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0) || 0;

      setStats({
        vendors: vendors.count || 0,
        buyers: buyers.count || 0,
        rfqs: rfqs.count || 0,
        orders: orders.count || 0,
        revenue: totalRevenue,
        pendingReviews: pendingVendors.count || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    { label: 'Total Vendors', value: stats.vendors.toString(), change: '', icon: Store, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    { label: 'Total Buyers', value: stats.buyers.toString(), change: '', icon: Users, color: 'text-green-600', bgColor: 'bg-green-50' },
    { label: 'Active RFQs', value: stats.rfqs.toString(), change: '', icon: FileText, color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
    { label: 'Total Orders', value: stats.orders.toString(), change: '', icon: ShoppingBag, color: 'text-purple-600', bgColor: 'bg-purple-50' },
    { label: 'Platform Revenue', value: `NPR ${stats.revenue.toLocaleString()}`, change: '', icon: DollarSign, color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
    { label: 'Pending Reviews', value: stats.pendingReviews.toString(), change: '', icon: AlertCircle, color: 'text-red-600', bgColor: 'bg-red-50' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                {stat.change && (
                  <span className="text-xs font-medium text-green-600">{stat.change}</span>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Pending Approvals</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">Vendor Verifications</p>
                <p className="text-sm text-gray-600">{stats.pendingReviews} pending</p>
              </div>
              <a href="#vendors" className="text-blue-600 text-sm font-medium hover:underline">
                Review
              </a>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">RFQ Approvals</p>
                <p className="text-sm text-gray-600">Check RFQ Moderation</p>
              </div>
              <a href="#rfqs" className="text-blue-600 text-sm font-medium hover:underline">
                Review
              </a>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h3>
          <p className="text-gray-500 text-center py-8">No recent activity</p>
        </div>
      </div>
    </div>
  );
}
