import { ReactNode, useState } from 'react';
import { LogOut, Building2, Bell } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ProfileModal from '../shared/ProfileModal';

interface DashboardLayoutProps {
  children: ReactNode;
  navigation: Array<{
    name: string;
    icon: ReactNode;
    onClick: () => void;
    active?: boolean;
  }>;
  title: string;
}

export default function DashboardLayout({ children, navigation, title }: DashboardLayoutProps) {
  const { profile, signOut } = useAuth();
  const [showProfile, setShowProfile] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200">
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="font-bold text-lg text-gray-900">B2B Nepal</h1>
                <p className="text-xs text-gray-500 capitalize">{profile?.role} Portal</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navigation.map((item, index) => (
              <button
                key={index}
                onClick={item.onClick}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  item.active
                    ? 'bg-blue-50 text-blue-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => setShowProfile(true)}
              className="w-full mb-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
            >
              <p className="text-sm font-medium text-gray-900">{profile?.business_name}</p>
              <p className="text-xs text-gray-500">{profile?.email}</p>
              <p className="text-xs text-blue-600 mt-1">View Profile →</p>
            </button>
            <button
              onClick={signOut}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="h-5 w-5" />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="ml-64">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
            </div>
            <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="h-6 w-6" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          </div>
        </header>

        <main className="p-8">
          {children}
        </main>
      </div>
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </div>
  );
}
