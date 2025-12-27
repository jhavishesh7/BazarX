import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';

export default function PlatformAnalytics() {
  return (
    <div>
      <p className="text-gray-600 mb-6">View detailed platform metrics and trends</p>

      <div className="grid md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">User Growth</h3>
            <TrendingUp className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">0%</p>
          <p className="text-sm text-gray-500">vs last month</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Order Volume</h3>
            <TrendingUp className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">0</p>
          <p className="text-sm text-gray-500">Total orders</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Revenue</h3>
            <TrendingUp className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">NPR 0</p>
          <p className="text-sm text-gray-500">Commission earned</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
        <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 mb-2">Analytics Coming Soon</h3>
        <p className="text-gray-600">
          Detailed charts and insights will be available once there's data to analyze
        </p>
      </div>
    </div>
  );
}
