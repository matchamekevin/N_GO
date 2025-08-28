import { createClient } from '@supabase/supabase-js';

// Configuration Supabase avec vos clés
const supabaseUrl = 'https://ivjvdnhyoexkdcxwhyyn.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml2anZkbmh5b2V4a2RjeHdoeXluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzNzIxMjAsImV4cCI6MjA3MTk0ODEyMH0.7fZNZCMVPf1ZzI9rDw2ZWx-n9ooO9iNvR_alIxCqm2U';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
