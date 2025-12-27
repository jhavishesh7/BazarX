import { useState } from 'react';
import { Package, FileText, ShoppingBag, BarChart3, Settings } from 'lucide-react';
import DashboardLayout from '../layout/DashboardLayout';
import VendorStats from '../vendor/VendorStats';
import MyProducts from '../vendor/MyProducts';
import AvailableRFQs from '../vendor/AvailableRFQs';
import MyBids from '../vendor/MyBids';
import VendorOrders from '../vendor/VendorOrders';

type View = 'dashboard' | 'products' | 'rfqs' | 'bids' | 'orders';

export default function VendorDashboard() {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const navigation = [
    {
      name: 'Dashboard',
      icon: <BarChart3 className="h-5 w-5" />,
      onClick: () => setCurrentView('dashboard'),
      active: currentView === 'dashboard',
    },
    {
      name: 'My Products',
      icon: <Package className="h-5 w-5" />,
      onClick: () => setCurrentView('products'),
      active: currentView === 'products',
    },
    {
      name: 'Available RFQs',
      icon: <FileText className="h-5 w-5" />,
      onClick: () => setCurrentView('rfqs'),
      active: currentView === 'rfqs',
    },
    {
      name: 'My Bids',
      icon: <FileText className="h-5 w-5" />,
      onClick: () => setCurrentView('bids'),
      active: currentView === 'bids',
    },
    {
      name: 'Orders',
      icon: <ShoppingBag className="h-5 w-5" />,
      onClick: () => setCurrentView('orders'),
      active: currentView === 'orders',
    },
  ];

  const getTitle = () => {
    switch (currentView) {
      case 'dashboard':
        return 'Vendor Dashboard';
      case 'products':
        return 'My Products';
      case 'rfqs':
        return 'Available RFQs';
      case 'bids':
        return 'My Bids';
      case 'orders':
        return 'Orders';
      default:
        return 'Vendor Portal';
    }
  };

  return (
    <DashboardLayout navigation={navigation} title={getTitle()}>
      {currentView === 'dashboard' && <VendorStats />}
      {currentView === 'products' && <MyProducts />}
      {currentView === 'rfqs' && <AvailableRFQs />}
      {currentView === 'bids' && <MyBids />}
      {currentView === 'orders' && <VendorOrders />}
    </DashboardLayout>
  );
}
