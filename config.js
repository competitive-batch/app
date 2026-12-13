// Competitive: 2027 Batch: app settings.
// Demo mode needs nothing. To go live, fill in the values from the setup guide and set mode to 'live'.
// Never put the Razorpay KEY SECRET or the Supabase SERVICE ROLE key in this file: it is public.
window.CA_CONFIG = {
  mode: 'live',                 // 'demo' or 'live'
  prelaunch: false,              // true until payments open: sign-in works, Subscribe shows the opening date
  launchLabel: '1 January',     // shown as "Opens 1 January"
  appName: 'Competitive: 2027 Batch',
  // Monthly plans. 'price' must match the Razorpay plan; 'mrp' is shown struck through.
  plans: {
    ca:    { label: 'CA',        mrp: 999,  price: 499 },
    smt:   { label: 'SMT',       mrp: 999,  price: 499 },
    combo: { label: 'CA + SMT',  mrp: 1998, price: 899 }
  },
  // One-time full-course pass: both subjects, all notes, until this date.
  pass: { label: 'Full course: CA + SMT', mrp: 8500, price: 5500, until: '2027-09-11' },
  // Subjects and the categories shown as filters (edit freely).
  subjects: {
    CA:  { name: 'Current Affairs', color: '#C55A11', cats: ['International', 'Domestic', 'Defence', 'Economy', 'Tech', 'Misc'] },
    SMT: { name: 'SMT', color: '#1E8449',
    groups: [
      { name: 'Precis I', cats: ['Approach to Study', 'I. Basic Communication Technology', 'II. Emerging Trends in Communication Systems', 'III. Data Processing Systems', 'IV. Information Technology', 'V. Emerging Concepts in Information Technologies', 'VI. Information Warfare', 'VII. Electronic Warfare', 'VIII. Cyber Security', 'IX. Laser and Surveillance Devices', 'X. Radar and Radar Devices', 'XI. Sound Ranging and Spectral Imagery'] },
      { name: 'Precis II', cats: ['XII. Armament Tech I (Small Arms, New Weapons, DEW, Non-lethal)', 'XIII. Armament Tech II (Artillery)', 'XIV. Artillery and Air Defence Weapons', 'XV. Ammunition, Grenades and Mines', 'XVI. Missiles', 'XVII. Combat Vehicle Technology', 'XVIII. Modern Concepts in AFVs and ICVs', 'XIX. B Vehicle Technology'] },
      { name: 'Precis III', cats: ['XX. CBRN Warfare I', 'XXI. CBRN Warfare II', 'XXII. UAVs, RPAS and Drones', 'XXIII. Counter-UAS', 'XXIV. Space Technology', 'XXV. Indian Space Program', 'XXVI. Military Tech: Naval and Air Power', 'XXVII. Emerging Innovative Technologies'] }
    ] }
  },
  supabaseUrl: 'https://czoxishvyknqfzdcmken.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6b3hpc2h2eWtucWZ6ZGNta2VuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwOTM3NjcsImV4cCI6MjExMjY2OTc2N30.wBI5WCXCRZuLgFhhWEkFvEl2X6TIS5PJ6LQa_FvSkC0',
  razorpayKeyId: 'rzp_test_UBU9bWiw56PEZw',            // Razorpay Key ID (starts rzp_test_ or rzp_live_)
  vapidPublicKey: 'BHsMfvPOgBPV5wcHmEJLjA34ZhE3MEbVSNNGGqmUuOVhO91yNcmfnSWP1FuQ0UnY2aqF34lmr8z-jy1DDt933iQ'
  supportEmail: 'batch.competitive@gmail.com'              // shown on the Account tab
};
