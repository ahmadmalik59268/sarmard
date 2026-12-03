import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://gozondthvwxughvxskuu.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_6TSCX_ZphW5J_d0ZvE33zQ_7Hlg0uPF';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
