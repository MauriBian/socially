const { createClient } = require('@supabase/supabase-js');

let instance = null;

const supabaseSingleton = () => {
  if (!instance) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;

    instance = createClient(supabaseUrl, supabaseKey);
  }
  return instance;
};

module.exports = supabaseSingleton();
