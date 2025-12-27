import { TrendingUp, FileText, ShoppingCart, DollarSign } from 'lucide-react';

export default function BuyerStats() {
  const stats = [
    { label: 'Active RFQs', value: '0', icon: FileText, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    { label: 'Total Orders', value: '0', icon: ShoppingCart, color: 'text-green-600', bgColor: 'bg-green-50' },
    { label: 'Total Spent', value: 'NPR 0', icon: DollarSign, color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
    { label: 'Savings', value: 'NPR 0', icon: TrendingUp, color: 'text-purple-600', bgColor: 'bg-purple-50' },
  ];

  return (
    <div>
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h3>
          <p className="text-gray-500 text-center py-8">No recent activity</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
              <p className="font-medium text-blue-900">Create New RFQ</p>
              <p className="text-sm text-blue-600">Start a new procurement request</p>
            </button>
            <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
              <p className="font-medium text-gray-900">Browse Products</p>
              <p className="text-sm text-gray-600">Explore vendor catalogs</p>
            </button>
            <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
              <p className="font-medium text-gray-900">View Suppliers</p>
              <p className="text-sm text-gray-600">Find trusted vendors</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
