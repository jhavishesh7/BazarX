import { useState, useEffect } from 'react';
import { Heart, Store, Star, Trash2, Package } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export default function SavedSuppliers() {
  const { profile } = useAuth();
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    if (!profile) return;

    const { data: buyerProfile } = await supabase
      .from('buyer_profiles')
      .select('id')
      .eq('user_id', profile.id)
      .maybeSingle();

    if (buyerProfile) {
      const { data, error } = await supabase
        .from('saved_suppliers')
        .select('*, vendor_profiles(profiles(business_name), trust_score, total_orders, is_featured)')
        .eq('buyer_id', buyerProfile.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setSuppliers(data);
      }
    }
    setLoading(false);
  };

  const handleRemove = async (supplierId: string) => {
    if (!confirm('Remove this supplier from your saved list?')) return;

    const { error } = await supabase
      .from('saved_suppliers')
      .delete()
      .eq('id', supplierId);

    if (!error) {
      fetchSuppliers();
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
      <p className="text-gray-600 mb-6">Your trusted vendors for quick reorders</p>

      {suppliers.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="h-10 w-10 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Saved Suppliers</h3>
          <p className="text-gray-600 mb-6">
            Save your favorite suppliers for easier collaboration. Browse vendors and click the heart icon to save them.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.map((supplier) => {
            const vendor = supplier.vendor_profiles;
            return (
              <div key={supplier.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Store className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">
                        {vendor?.profiles?.business_name || 'Unknown Vendor'}
                      </h3>
                      {vendor?.is_featured && (
                        <span className="text-xs text-blue-600 font-medium">Featured</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemove(supplier.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm text-gray-700">
                      Trust Score: {vendor?.trust_score || 0}/100
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">
                      {vendor?.total_orders || 0} orders completed
                    </span>
                  </div>
                </div>

                {supplier.notes && (
                  <p className="text-sm text-gray-600 mb-4 italic">"{supplier.notes}"</p>
                )}

                <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                  View Profile
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
