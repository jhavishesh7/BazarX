import { useState } from 'react';
import { MessageSquare, FileText, ShoppingCart, Heart, BarChart3, Package } from 'lucide-react';
import DashboardLayout from '../layout/DashboardLayout';
import AIAssistant from '../buyer/AIAssistant';
import MyRFQs from '../buyer/MyRFQs';
import MyOrders from '../buyer/MyOrders';
import SavedSuppliers from '../buyer/SavedSuppliers';
import BuyerStats from '../buyer/BuyerStats';

type View = 'ai-assistant' | 'rfqs' | 'orders' | 'suppliers' | 'dashboard';

export default function BuyerDashboard() {
  const [currentView, setCurrentView] = useState<View>('ai-assistant');

  const navigation = [
    {
      name: 'AI Procurement',
      icon: <MessageSquare className="h-5 w-5" />,
      onClick: () => setCurrentView('ai-assistant'),
      active: currentView === 'ai-assistant',
    },
    {
      name: 'Dashboard',
      icon: <BarChart3 className="h-5 w-5" />,
      onClick: () => setCurrentView('dashboard'),
      active: currentView === 'dashboard',
    },
    {
      name: 'My RFQs',
      icon: <FileText className="h-5 w-5" />,
      onClick: () => setCurrentView('rfqs'),
      active: currentView === 'rfqs',
    },
    {
      name: 'My Orders',
      icon: <ShoppingCart className="h-5 w-5" />,
      onClick: () => setCurrentView('orders'),
      active: currentView === 'orders',
    },
    {
      name: 'Saved Suppliers',
      icon: <Heart className="h-5 w-5" />,
      onClick: () => setCurrentView('suppliers'),
      active: currentView === 'suppliers',
    },
  ];

  const getTitle = () => {
    switch (currentView) {
      case 'ai-assistant':
        return 'AI Procurement Assistant';
      case 'rfqs':
        return 'My RFQs';
      case 'orders':
        return 'My Orders';
      case 'suppliers':
        return 'Saved Suppliers';
      case 'dashboard':
        return 'Dashboard';
      default:
        return 'Buyer Portal';
    }
  };

  return (
    <DashboardLayout navigation={navigation} title={getTitle()}>
      {currentView === 'ai-assistant' && <AIAssistant />}
      {currentView === 'dashboard' && <BuyerStats />}
      {currentView === 'rfqs' && (
        <MyRFQs
          onCreateNew={() => {
            // The Create RFQ form is now handled within MyRFQs component
            // This callback is kept for compatibility but the form opens directly
          }}
          onViewDetails={(rfq) => {
            // RFQ details view is now handled within MyRFQs component
          }}
        />
      )}
      {currentView === 'orders' && <MyOrders />}
      {currentView === 'suppliers' && <SavedSuppliers />}
    </DashboardLayout>
  );
}
