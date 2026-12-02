// ─────────────────────────────────────────────────────────────
//  EDIT HERE — all names, dates, venues, phones & media live in this one object.
//  Source of truth: the printed invitation PDF "Sanju & Guddu".
// ─────────────────────────────────────────────────────────────
export const CONFIG = {
  groomEn: 'Sanju',
  brideEn: 'Guddu (Komal)',
  groomHi: 'संजू',
  brideHi: 'गुड्डू (कोमल)',
  weddingDateHi: 'शुक्रवार, 11 दिसम्बर 2026',
  weddingDateShort: '11 DECEMBER 2026',
  // Start of the wedding day in India (exact muhurat time is not printed on the card)
  countdownTarget: '2026-12-11T00:00:00+05:30',
  calendar: { start: '20261211', endExclusive: '20261212' },

  hostFamily: 'राजोरिया परिवार',

  // Optional media. Leave empty to hide. Put files in /public and use e.g. './music.mp3'
  audioSrc: '',
  // Real photos (e.g. ['./photos/1.jpg','./photos/2.jpg']). Empty → illustrations are shown.
  photos: [],

  venues: {
    wedding: {
      title: 'विवाह स्थल',
      name: 'रमा मैरिज गार्डन, मनोहरपुर',
      lines: [],
      when: '11 दिसम्बर 2026',
      mapQuery: 'Rama Marriage Garden, Manoharpur, Rajasthan',
    },
    reception: {
      title: 'समारोह स्थल',
      name: 'गणपति पैराडाइज',
      lines: ['दादी का फाटक, बी-9 बस स्टैण्ड,', 'गंगा जमुना कॉलोनी, मुरलीपुरा, जयपुर'],
      when: '15 दिसम्बर 2026, सायं 7:00 बजे से',
      mapQuery: 'Ganpati Paradise, Dadi Ka Phatak, B-9 Bus Stand, Ganga Jamuna Colony, Muralipura, Jaipur',
    },
  },

  events: [
    { id: 'pila', art: 'kalash', name: 'पीला चावल', date: 'गुरुवार, 3 दिसम्बर 2026', time: 'प्रातः 6:00 बजे' },
    { id: 'ban', art: 'mandala', name: 'बान सांकड़ी', date: 'बुधवार, 9 दिसम्बर 2026', time: 'प्रातः 11:30 बजे' },
    { id: 'haldi', art: 'mehndi', name: 'हल्दी-मेहंदी', date: 'बुधवार, 9 दिसम्बर 2026', time: 'दोपहर 2:15 बजे' },
    { id: 'sangeet', art: 'drum', name: 'महिला संगीत', date: 'बुधवार, 9 दिसम्बर 2026', time: 'सायं 4:15 बजे' },
    { id: 'chaak', art: 'kalash', name: 'चाक पूजन (भात)', date: 'गुरुवार, 10 दिसम्बर 2026', time: 'प्रातः 11:30 बजे' },
    { id: 'nikasi', art: 'horn', name: 'निकासी', date: 'शुक्रवार, 11 दिसम्बर 2026', time: 'सायं 3:15 बजे' },
    { id: 'phere', art: 'fire', name: 'पाणिग्रहण संस्कार', date: 'शुक्रवार, 11 दिसम्बर 2026', time: 'रात्रि शुभलग्नानुसार', place: 'विवाह स्थल: रमा मैरिज गार्डन, मनोहरपुर' },
    { id: 'reception', art: 'rings', name: 'आशीर्वाद समारोह एवं प्रीतिभोज', date: 'मंगलवार, 15 दिसम्बर 2026', time: 'सायं 7:00 बजे से आपके आगमन तक',
      place: 'स्थान: गणपति पैराडाइज', placeLines: ['दादी का फाटक, बी-9 बस स्टैण्ड,', 'गंगा जमुना कॉलोनी, मुरलीपुरा, जयपुर'] },
  ],

  groom: { label: 'आयुष्मान', name: 'संजू', parents: 'सुपुत्र श्रीमती ममता देवी एवं श्री भानुप्रकाश जी राजोरिया', residence: 'निवासी — शास्त्री नगर, जयपुर' },
  grandmother: ['श्रीमती रामप्यारी देवी', 'धर्मपत्नी स्व. श्री कल्याण सहाय जी राजोरिया', 'के सुपौत्र'],
  bride: { label: 'आयुष्मति', name: 'गुड्डू (कोमल)', parents: 'सुपुत्री श्रीमती सुशीला देवी एवं श्री रत्तीराम जी कुमावत', residence: 'निवासी — मनोहरपुर' },
  brideGrandparents: 'सुपौत्री स्व. श्रीमती फूली देवी एवं स्व. श्री सुआलाल जी कुमावत',

  // Extended family, copied from the printed card
  extended: [
    { h: 'उत्तराकांक्षी', l: ['योगेश कुमावत'] },
    { h: 'जंवाई पक्ष', l: ['मीना-विरेन्द्र जी', 'कविता-दिनेश जी'] },
    { h: 'विशेष आग्रह', l: ['स्व. ऋषि कुमार जी-चन्दा', 'योगेश जी-गुड़िया', 'राहुल जी-प्रीति'] },
    { h: 'दर्शनाभिलाषी', l: ['राहुल, करण', 'एवं समस्त राजोरिया परिवार'] },
    { h: 'ननिहाल पक्ष', l: ['स्व. श्रीमती शकुन्तला देवी-स्व. श्री रामदयाल जी होदकास्या', 'रामअवतार जी-कान्ता जी, बालकिशन जी-दिपिका जी', 'निखिल, मनोज, जान्हवी, हार्दिका एवं समस्त होदकास्या परिवार'] },
    { h: 'बाल मनुहार', l: ['हियांशी (हर्षी), वामिका, मानवी, प्रिया, यशवंत, विनिता, आकांशा'] },
  ],

  baraat: {
    note: 'बारात शुक्रवार, 11 दिसम्बर 2026 को निवास स्थान से बस द्वारा सायं 4:30 बजे रमा मैरिज गार्डन, मनोहरपुर के लिए प्रस्थान करेगी।',
    residence: ['मकान नं. 2-सी-17, विश्वकर्मा कॉलोनी,', 'शास्त्री नगर, जयपुर – 302016'],
  },

  contact: { name: 'श्री भानुप्रकाश राजोरिया', phones: ['7014098031', '9784811266', '9024317584'] },
  closing: ['आपकी उपस्थिति एवं आशीर्वाद ही हमारा सौभाग्य है।', 'सादर — समस्त राजोरिया परिवार'],
};
