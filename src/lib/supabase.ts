import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'admin' | 'vendor' | 'buyer';

export interface Profile {
  id: string;
  role: UserRole;
  business_name: string;
  email: string;
  phone: string | null;
  language_preference: string;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
