// ─────────────────────────────────────────────────────────────
//  EDIT HERE — all names, dates, venues, phones & media live in this one object.
//  Source of truth: the printed invitation PDF "Sanju & Guddu".
// ─────────────────────────────────────────────────────────────
export const CONFIG = {
  groomEn: 'Sanju',
  brideEn: 'Guddu (Komal)',
  // Text shown on the page is Hinglish (Hindi in Latin script)
  groomHi: 'Sanju',
  brideHi: 'Guddu (Komal)',
  weddingDateHi: 'Shukravaar, 11 December 2026',
  weddingDateShort: '11 DECEMBER 2026',
  // Start of the wedding day in India (exact muhurat time is not printed on the card)
  countdownTarget: '2026-12-11T00:00:00+05:30',

  hostFamily: 'Rajoriya Parivaar',

  // Optional media. Leave empty to hide. Put files in /public and use e.g. './music.mp3'
  audioSrc: '',
  // Real photos (e.g. ['./photos/1.jpg','./photos/2.jpg']). Empty → illustrations are shown.
  photos: [],

  venues: {
    wedding: {
      title: 'Vivah Sthal',
      name: 'Rama Marriage Garden, Manoharpur',
      lines: [],
      when: '11 December 2026',
      mapQuery: 'Rama Marriage Garden, Manoharpur, Rajasthan',
    },
    reception: {
      title: 'Samaroh Sthal',
      name: 'Ganpati Paradise',
      lines: ['Dadi Ka Phatak, B-9 Bus Stand,', 'Ganga Jamuna Colony, Muralipura, Jaipur'],
      when: '15 December 2026, shaam 7:00 baje se',
      mapQuery: 'Ganpati Paradise, Dadi Ka Phatak, B-9 Bus Stand, Ganga Jamuna Colony, Muralipura, Jaipur',
    },
  },

  events: [
    { id: 'pila', art: 'kalash', name: 'Peela Chawal', date: 'Guruvaar, 3 December 2026', time: 'Subah 6:00 baje' },
    { id: 'ban', art: 'mandala', name: 'Baan Saankdi', date: 'Budhvaar, 9 December 2026', time: 'Subah 11:30 baje' },
    { id: 'haldi', art: 'mehndi', name: 'Haldi-Mehndi', date: 'Budhvaar, 9 December 2026', time: 'Dopahar 2:15 baje' },
    { id: 'sangeet', art: 'drum', name: 'Mahila Sangeet', date: 'Budhvaar, 9 December 2026', time: 'Shaam 4:15 baje' },
    { id: 'chaak', art: 'kalash', name: 'Chaak Poojan (Bhaat)', date: 'Guruvaar, 10 December 2026', time: 'Subah 11:30 baje' },
    { id: 'nikasi', art: 'horn', name: 'Nikasi', date: 'Shukravaar, 11 December 2026', time: 'Shaam 3:15 baje' },
    { id: 'phere', art: 'fire', name: 'Panigrahan Sanskar', date: 'Shukravaar, 11 December 2026', time: 'Raat, shubh lagn anusaar', place: 'Vivah Sthal: Rama Marriage Garden, Manoharpur' },
    { id: 'reception', art: 'rings', name: 'Aashirwad Samaroh evam Preetibhoj', date: 'Mangalvaar, 15 December 2026', time: 'Shaam 7:00 baje se aapke aagman tak',
      place: 'Sthaan: Ganpati Paradise', placeLines: ['Dadi Ka Phatak, B-9 Bus Stand,', 'Ganga Jamuna Colony, Muralipura, Jaipur'] },
  ],

  // Main card: groom & his parents, bride & her parents
  groom: { label: 'Aayushman', name: 'Sanju', parents: 'Suputra Shrimati Mamta Devi evam Shri Bhanuprakash Ji Rajoriya', residence: 'Niwasi — Shastri Nagar, Jaipur' },
  bride: { label: 'Aayushmati', name: 'Guddu (Komal)', parents: 'Suputri Shrimati Sushila Devi evam Shri Rattiram Ji Kumawat', residence: 'Niwasi — Manoharpur' },

  baraat: {
    note: 'Baraat Shukravaar, 11 December 2026 ko niwas sthaan se bus dwara shaam 4:30 baje Rama Marriage Garden, Manoharpur ke liye prasthaan karegi.',
    residence: ['Makaan No. 2-C-17, Vishwakarma Colony,', 'Shastri Nagar, Jaipur – 302016'],
  },

  contact: { name: 'Shri Bhanuprakash Rajoriya', phones: ['7014098031', '9784811266', '9024317584'] },
  closing: ['Aapki upasthiti evam aashirwad hi hamara saubhagya hai.', 'Saadar — Samast Rajoriya Parivaar'],
};
