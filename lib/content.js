// Words and photos for the public pages. A `pic` is the name of a photo in /public/img.
export const places = [
  { id: 'manali', pic: 'manali', alt: 'Snow covered ridge above the forests near Manali', name: 'Manali', line: 'Snow, pine forests and the road to Lahaul', best: 'October to June', about: 'Manali sits at the head of the Kullu Valley, about eight hours from the tricity by road. In winter people come for snow at Solang. From March the days turn pleasant and the orchards bloom. The Atal Tunnel now links it to Lahaul in every season, while Rohtang Pass stays closed in winter.', see: [ 'Solang Valley', 'Hadimba Temple', 'Old Manali and its cafes', 'Atal Tunnel to Sissu', 'Vashisht hot springs' ], city: 'manali' },
  { id: 'shimla', pic: 'shimla', alt: 'Shimla town spread across a green hillside', name: 'Shimla', line: 'The closest big hill station', best: 'All year, snow in January', about: 'Shimla is the easiest hill trip from the tricity, about three hours by road. Walk the Ridge and Mall Road, ride up to Jakhoo Temple and add Kufri if you want to go higher. It works as a day trip, though a night there is far nicer.', see: [ 'The Ridge and Mall Road', 'Jakhoo Temple', 'Christ Church', 'Kufri', 'Kalka Shimla toy train' ], city: 'shimla' },
  { id: 'kasol', pic: 'kasol', alt: 'Snowy peaks of the Parvati Valley under a wide sky', name: 'Kasol', line: 'Riverside days in the Parvati Valley', best: 'March to June, September to November', about: 'Kasol is a small village on the Parvati river, about seven hours from the tricity. People come to slow down, walk along the river and visit Manikaran Sahib. Tosh, further up the valley, gets the snow in winter.', see: [ 'Manikaran Sahib', 'Chalal village walk', 'Tosh village', 'The Parvati riverside' ], city: 'kasol' },
  { id: 'kasauli', pic: 'kasauli', alt: 'Tall pine trees on a green hillside', name: 'Kasauli', line: 'A quiet hill town, ninety minutes away', best: 'All year', about: 'Kasauli is the shortest hill drive we do, about an hour and a half from Zirakpur. Leave after breakfast, walk the pine trails, have lunch on the Mall and be home for dinner.', see: [ 'Gilbert Trail', 'Mall Road', 'Christ Church', 'Sunset Point' ], city: 'kasauli' },
  { id: 'rishikesh', pic: 'rishikesh', alt: 'People on a ghat beside the Ganga in Rishikesh', name: 'Rishikesh', line: 'The Ganga, the ghats and the evening aarti', best: 'September to June', about: 'Rishikesh is where the Ganga leaves the mountains. Come for the evening aarti, a quiet morning on the ghats or rafting, which stops during the monsoon. It pairs easily with Haridwar, less than an hour away.', see: [ 'Evening Ganga aarti', 'Ram Jhula', 'River rafting', 'Neelkanth Mahadev Temple', 'Haridwar and Har Ki Pauri' ], city: 'rishikesh' },
  { id: 'delhi', pic: 'delhi', alt: 'India Gate in New Delhi at the end of a wide road', name: 'Delhi', line: 'City drops, airport runs and day trips', best: 'October to March', about: 'We drive to Delhi for flights, family visits, hospital appointments and shopping. It is about five hours by road. Book one way and you do not pay for an empty return.', see: [ 'India Gate', 'Red Fort', 'Qutub Minar', 'Humayun Tomb', 'Akshardham Temple' ], city: 'delhi' },
];

export const findPlace = (id) => places.find((p) => p.id === id);

export const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Where to go, by month (0 is January).
export const picks = [
  { name: 'Manali and Solang', line: 'Snow at Solang and warm cafes in Old Manali. Rohtang Pass stays closed.', months: [ 10, 11, 0, 1 ], pic: 'snow', alt: 'People skiing on the snow slopes near Manali', href: '/destinations/manali' },
  { name: 'Shimla and Kufri', line: 'The shortest drive to snow. Easy for a weekend.', months: [ 10, 11, 0, 1 ], pic: 'shimla', alt: 'Shimla town spread across a hillside', href: '/destinations/shimla' },
  { name: 'Rishikesh', line: 'Cool, sunny days by the river and the evening aarti.', months: [ 10, 11, 0, 1 ], pic: 'rishikesh', alt: 'A ghat beside the Ganga in Rishikesh', href: '/destinations/rishikesh' },
  { name: 'Chardham Yatra', line: 'The temples open for the season. Book your car early for May and June.', months: [ 2, 3, 4, 5 ], pic: 'kedarnath', alt: 'Kedarnath temple', href: '/chardham' },
  { name: 'Manali and Solang', line: 'Green valleys below, snow higher up, and paragliding at Solang.', months: [ 2, 3, 4, 5 ], pic: 'solang', alt: 'A paraglider over Solang Valley', href: '/destinations/manali' },
  { name: 'Kasol', line: 'Long riverside walks before the rains.', months: [ 2, 3, 4, 5 ], pic: 'kasol', alt: 'Peaks of the Parvati Valley', href: '/destinations/kasol' },
  { name: 'Kasauli', line: 'Mist, pine trails and home by dinner.', months: [ 6, 7 ], pic: 'kasauli', alt: 'Pine trees on a green hillside', href: '/destinations/kasauli' },
  { name: 'Shimla', line: 'Cloud over the Ridge and a short drive back if the weather turns.', months: [ 6, 7 ], pic: 'shimla', alt: 'Shimla town spread across a hillside', href: '/destinations/shimla' },
  { name: 'Delhi', line: 'A highway drive for flights, family and shopping.', months: [ 6, 7 ], pic: 'delhi', alt: 'India Gate in New Delhi', href: '/destinations/delhi' },
  { name: 'Chardham Yatra', line: 'Cool and calm before the temples close for winter.', months: [ 8, 9 ], pic: 'gangotri', alt: 'Gangotri town below a forested mountain', href: '/chardham' },
  { name: 'Kasol', line: 'Clear views and quiet trails.', months: [ 8, 9 ], pic: 'kasol', alt: 'Peaks of the Parvati Valley', href: '/destinations/kasol' },
  { name: 'Rishikesh', line: 'Rafting starts again after the monsoon.', months: [ 8, 9 ], pic: 'ganga', alt: 'The green Ganga at Rishikesh', href: '/destinations/rishikesh' },
];

// `home: true` also shows on the home page.
export const faqs = [
  { group: 'Booking', q: 'How do I book a cab?', a: 'Search your route, choose a car and fill in your pickup details. Send the booking to us on WhatsApp and we call you to confirm. You can also call us directly.', home: false },
  { group: 'Booking', q: 'Is my booking confirmed as soon as I send it?', a: 'Not yet. We check the car for your date and confirm the fare with you on call or WhatsApp. After that your booking is confirmed.', home: true },
  { group: 'Booking', q: 'Can I book a one way taxi?', a: 'Yes. One way is one of our main services, and you do not pay for an empty return.', home: false },
  { group: 'Booking', q: 'Where is your office?', a: '65 Phase 1, Ravindra Enclave, Baltana, Zirakpur, Dist. SAS Nagar (Mohali), Punjab. You can walk in.', home: false },
  { group: 'Fares', q: 'How is the fare worked out?', a: 'We multiply the distance by the rate of the car and add a driver allowance for each day. One way trips are billed for at least 100 km. Round trips are billed for at least 250 km a day.', home: true },
  { group: 'Fares', q: 'What is not included in the fare?', a: 'Tolls, parking and state entry tax are paid on the way.', home: true },
  { group: 'Fares', q: 'Will the fare change after I book?', a: 'We tell you the final fare on call or WhatsApp before you confirm the trip.', home: false },
  { group: 'Trips and cars', q: 'Which cars can I choose?', a: 'Swift Dzire, Toyota Etios, Maruti Ertiga, Toyota Innova Crysta and a Tempo Traveller for groups. The search shows the seats and bags for each one.', home: false },
  { group: 'Trips and cars', q: 'Do you go on the Chardham Yatra?', a: 'Yes. We drive the full Chardham Yatra and the shorter Do Dham Yatra to Kedarnath and Badrinath.', home: true },
  { group: 'Trips and cars', q: 'Do you offer daily pick and drop?', a: 'Yes, for office, college or any regular trip across Chandigarh, Mohali, Panchkula and Zirakpur.', home: false },
  { group: 'Trips and cars', q: 'Can you plan the whole trip for us?', a: 'Yes. Tell us where, when and how many people. We suggest a car and a plan.', home: false },
];

// Trip photos shared by customers (from the client, 2026-11-07). Alt text says only what is in the photo.
export const guestPhotos = [
  { pic: 'guest-06', alt: 'Three women on a mountain road during their trip' },
  { pic: 'guest-01', alt: 'A couple standing on a bridge in the hills' },
  { pic: 'guest-08', alt: 'A man sitting in an old open jeep' },
  { pic: 'guest-05', alt: 'A traveller at a hilltop viewpoint with mountains behind' },
  { pic: 'guest-07', alt: 'A man sitting at an outdoor cafe in the hills' },
];
