import { useState, useEffect } from 'react';
import { X, Edit, Building2, Mail, Phone, MapPin } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function ProfileModal({ onClose }: { onClose: () => void }) {
  const { profile, user } = useAuth();
  const [vendorProfile, setVendorProfile] = useState<any>(null);
  const [buyerProfile, setBuyerProfile] = useState<any>(null);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    if (!profile) return;

    if (profile.role === 'vendor') {
      const { data } = await supabase
        .from('vendor_profiles')
        .select('*')
        .eq('user_id', profile.id)
        .maybeSingle();
      setVendorProfile(data);
    } else if (profile.role === 'buyer') {
      const { data } = await supabase
        .from('buyer_profiles')
        .select('*')
        .eq('user_id', profile.id)
        .maybeSingle();
      setBuyerProfile(data);
    }

    const { data: addressData } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', profile.id)
      .order('is_default', { ascending: false });

    if (addressData) setAddresses(addressData);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-900">My Profile</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
              <Building2 className="h-10 w-10 text-blue-600" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900">{profile?.business_name}</h4>
              <p className="text-gray-600 capitalize">{profile?.role}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">Email</p>
              <p className="font-semibold flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-400" />
                {profile?.email}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Phone</p>
              <p className="font-semibold flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400" />
                {profile?.phone || 'Not provided'}
              </p>
            </div>
          </div>

          {vendorProfile && (
            <div className="border-t pt-4">
              <h5 className="font-bold mb-3">Vendor Information</h5>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Business Type</p>
                  <p className="font-semibold">{vendorProfile.business_type || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">PAN Number</p>
                  <p className="font-semibold">{vendorProfile.pan_number || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Trust Score</p>
                  <p className="font-semibold">{vendorProfile.trust_score || 0}/100</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Verification Status</p>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    vendorProfile.verification_status === 'verified' ? 'bg-green-100 text-green-700' :
                    vendorProfile.verification_status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {vendorProfile.verification_status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Orders</p>
                  <p className="font-semibold">{vendorProfile.total_orders || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
                  <p className="font-semibold">NPR {Number(vendorProfile.total_revenue || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}

          {buyerProfile && (
            <div className="border-t pt-4">
              <h5 className="font-bold mb-3">Buyer Information</h5>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Business Type</p>
                  <p className="font-semibold capitalize">{buyerProfile.business_type || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Credit Limit</p>
                  <p className="font-semibold">NPR {Number(buyerProfile.credit_limit || 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Orders</p>
                  <p className="font-semibold">{buyerProfile.total_orders || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Spent</p>
                  <p className="font-semibold">NPR {Number(buyerProfile.total_spent || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}

          {addresses.length > 0 && (
            <div className="border-t pt-4">
              <h5 className="font-bold mb-3">Addresses</h5>
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div key={addr.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-gray-400 mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold capitalize">{addr.type}</p>
                          {addr.is_default && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">Default</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {addr.street_address && `${addr.street_address}, `}
                          {addr.area && `${addr.area}, `}
                          {addr.city}, {addr.district}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

