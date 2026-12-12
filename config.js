// Competitive: 2027 Batch: app settings.
// Demo mode needs nothing. To go live, fill in the values from the setup guide and set mode to 'live'.
// Never put the Razorpay KEY SECRET or the Supabase SERVICE ROLE key in this file: it is public.
window.CA_CONFIG = {
  mode: 'demo',                 // 'demo' or 'live'
  appName: 'Competitive: 2027 Batch',
  // Monthly plans. 'price' must match the Razorpay plan; 'mrp' is shown struck through.
  plans: {
    ca:    { label: 'CA',        mrp: 1499, price: 999 },
    smt:   { label: 'SMT',       mrp: 1499, price: 999 },
    combo: { label: 'CA + SMT',  mrp: 1998, price: 1499 }
  },
  // Subjects and the categories shown as filters (edit freely).
  subjects: {
    CA:  { name: 'Current Affairs', color: '#C55A11', cats: ['International', 'Domestic', 'Defence', 'Economy', 'Tech', 'Misc'] },
    SMT: { name: 'SMT',             color: '#1E8449', cats: ['Weapons', 'Sensors', 'Comms & IT', 'Space', 'Emerging Tech', 'Misc'] }
  },
  supabaseUrl: '',              // e.g. https://abcd1234.supabase.co
  supabaseAnonKey: '',          // Supabase "anon public" key
  razorpayKeyId: '',            // Razorpay Key ID (starts rzp_test_ or rzp_live_)
  supportEmail: 'batch.competitive@gmail.com'              // shown on the Account tab
};
