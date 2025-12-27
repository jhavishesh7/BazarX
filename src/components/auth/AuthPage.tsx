import { useState } from 'react';
import { Building2, Store, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import SignInForm from './SignInForm';
import SignUpForm from './SignUpForm';

export default function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [selectedRole, setSelectedRole] = useState<'vendor' | 'buyer' | null>(null);

  const handleBackToRoleSelection = () => {
    setSelectedRole(null);
  };

  if (mode === 'signup' && !selectedRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <Building2 className="h-12 w-12 text-blue-600" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">B2B Nepal Marketplace</h1>
            <p className="text-lg text-gray-600">AI-Powered Multi-Vendor Platform</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-center mb-8">Choose Your Account Type</h2>

            <div className="grid md:grid-cols-2 gap-6">
              <button
                onClick={() => setSelectedRole('vendor')}
                className="group p-8 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-500 transition-colors">
                    <Store className="h-10 w-10 text-blue-600 group-hover:text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">I'm a Vendor</h3>
                  <p className="text-gray-600 text-sm">
                    Sell products in bulk, manage inventory, and fulfill B2B orders
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-left w-full">
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">✓</span>
                      <span>List products with bulk pricing</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">✓</span>
                      <span>Bid on procurement requests</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">✓</span>
                      <span>Manage multi-warehouse inventory</span>
                    </li>
                  </ul>
                </div>
              </button>

              <button
                onClick={() => setSelectedRole('buyer')}
                className="group p-8 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-green-500 transition-colors">
                    <ShoppingCart className="h-10 w-10 text-green-600 group-hover:text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">I'm a Buyer</h3>
                  <p className="text-gray-600 text-sm">
                    Purchase products in bulk, create custom requests, and negotiate deals
                  </p>
                  <ul className="mt-4 space-y-2 text-sm text-left w-full">
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>AI-assisted procurement requests</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Compare vendors and negotiate</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      <span>Bulk order management</span>
                    </li>
                  </ul>
                </div>
              </button>
            </div>
          </div>

          <div className="text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <button
                onClick={() => setMode('signin')}
                className="text-blue-600 font-semibold hover:underline"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Building2 className="h-12 w-12 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-gray-600">
            {mode === 'signin'
              ? 'Sign in to access your B2B account'
              : `Register as a ${selectedRole === 'vendor' ? 'Vendor' : 'Buyer'}`
            }
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {mode === 'signin' ? (
            <SignInForm />
          ) : (
            <SignUpForm role={selectedRole!} onBack={handleBackToRoleSelection} />
          )}

          <div className="mt-6 text-center">
            {mode === 'signin' ? (
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <button
                  onClick={() => setMode('signup')}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Sign Up
                </button>
              </p>
            ) : (
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <button
                  onClick={() => {
                    setMode('signin');
                    setSelectedRole(null);
                  }}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
