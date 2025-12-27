import { useState } from 'react';
import { BarChart3, Users, Store, FileText, ShoppingBag, Shield } from 'lucide-react';
import DashboardLayout from '../layout/DashboardLayout';
import AdminStats from '../admin/AdminStats';
import VendorManagement from '../admin/VendorManagement';
import BuyerManagement from '../admin/BuyerManagement';
import RFQModeration from '../admin/RFQModeration';
import OrderManagement from '../admin/OrderManagement';
import PlatformAnalytics from '../admin/PlatformAnalytics';

type View = 'dashboard' | 'vendors' | 'buyers' | 'rfqs' | 'orders' | 'analytics';

export default function AdminDashboard() {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const navigation = [
    {
      name: 'Dashboard',
      icon: <Shield className="h-5 w-5" />,
      onClick: () => setCurrentView('dashboard'),
      active: currentView === 'dashboard',
    },
    {
      name: 'Vendors',
      icon: <Store className="h-5 w-5" />,
      onClick: () => setCurrentView('vendors'),
      active: currentView === 'vendors',
    },
    {
      name: 'Buyers',
      icon: <Users className="h-5 w-5" />,
      onClick: () => setCurrentView('buyers'),
      active: currentView === 'buyers',
    },
    {
      name: 'RFQ Moderation',
      icon: <FileText className="h-5 w-5" />,
      onClick: () => setCurrentView('rfqs'),
      active: currentView === 'rfqs',
    },
    {
      name: 'Orders',
      icon: <ShoppingBag className="h-5 w-5" />,
      onClick: () => setCurrentView('orders'),
      active: currentView === 'orders',
    },
    {
      name: 'Analytics',
      icon: <BarChart3 className="h-5 w-5" />,
      onClick: () => setCurrentView('analytics'),
      active: currentView === 'analytics',
    },
  ];

  const getTitle = () => {
    switch (currentView) {
      case 'dashboard':
        return 'Admin Dashboard';
      case 'vendors':
        return 'Vendor Management';
      case 'buyers':
        return 'Buyer Management';
      case 'rfqs':
        return 'RFQ Moderation';
      case 'orders':
        return 'Order Management';
      case 'analytics':
        return 'Platform Analytics';
      default:
        return 'Admin Portal';
    }
  };

  return (
    <DashboardLayout navigation={navigation} title={getTitle()}>
      {currentView === 'dashboard' && <AdminStats />}
      {currentView === 'vendors' && <VendorManagement />}
      {currentView === 'buyers' && <BuyerManagement />}
      {currentView === 'rfqs' && <RFQModeration />}
      {currentView === 'orders' && <OrderManagement />}
      {currentView === 'analytics' && <PlatformAnalytics />}
    </DashboardLayout>
  );
}
