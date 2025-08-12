import { createClient } from '@supabase/supabase-js'
import config from '../../config';
let instance = null;

const supabaseSingleton = () => {
  if (!instance) {
    const supabaseUrl = config.supabaseUrl;
    const supabaseKey = config.supabaseKey;

    instance = createClient(supabaseUrl, supabaseKey);
  }
  return instance;
};

export default supabaseSingleton
