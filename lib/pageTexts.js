// The words and photos that belong to a page itself. Every field is listed once, with the text the website
// starts with. The admin builds one form for each page from this, and the pages read the values with textOf().
const field = (type, extra) => (name, label, first, more) => ({ name, label, first, type, ...extra, ...more });
const title = field('text', { must: true, max: 90, full: true });
const text = field('long', { max: 300 }); // may be left empty
const long = field('long', { must: true, max: 600 });
const points = field('lines', { must: true, max: 200, most: 8, help: 'One on each line.' });
// Lines like "Round trips: The same car and driver stay with you". The part before the colon is shown bold.
const pairs = field('lines', { must: true, max: 200, most: 4, pair: true, help: 'One on each line, like this: Title: a few words about it' });
// A photo, and what is in it.
const photo = (name, label, first, alt) => [
  { name, label, first, type: 'pic' },
  { name: `${name}Alt`, label: 'What is in the photo', first: alt, type: 'text', must: true, max: 140, full: true, help: 'For people who cannot see it, and for Google.' },
];
// The first field of a part carries its heading in the form.
const part = (name, ...fields) => fields.flat(Infinity).map((f, i) => (i ? f : { ...f, part: name }));
const top = (first, about) => part('Top of the page', title('title', 'Title', first), text('text', 'Text under it', about));
const call = (first, about) => part('Yellow band at the end', title('callTitle', 'Title', first), text('callText', 'Text under it', about));
const CITY = '{city} becomes the name of the city.';
const CAR = '{car} becomes the name of the car with the lowest rate.';

// The pages the six tiles on the home page open.
export const tiles = ['/cabs', '/cabs/daily', '/packages', '/chardham', '/destinations/delhi', '/fleet'];
const firstTiles = [['road', 'Outstation cabs'], ['sukhna', 'Daily pick and drop'], ['manali', 'Tour packages'], ['kedarnath', 'Chardham Yatra'], ['delhi', 'Delhi and airport'], ['car-tempo', 'Group travel']];

export const pageTexts = [
  {
    id: 'home', name: 'Home page', href: '/', about: 'The six tiles, the title of every part and the photos lower down',
    lead: 'The big title, its text and its photo are in Phone and text.',
    fields: [
      ...part('The six tiles', title('tilesTitle', 'Title', 'What do you need?'), firstTiles.map(([pic, name], i) => [
        { name: `tile${i + 1}`, label: `Name of tile ${i + 1}`, first: name, type: 'text', must: true, max: 40, full: true, help: `Opens ${['the cabs page', 'daily rides', 'tour packages', 'the Chardham page', 'the Delhi page', 'our cars'][i]}.` },
        { name: `tile${i + 1}Pic`, label: `Photo of tile ${i + 1}`, first: pic, type: 'pic' },
      ])),
      ...part('Popular routes', title('routesTitle', 'Title', 'Popular routes'), text('routesText', 'Text under it', 'One way in a {car}. Tap a stone to see every car.', { help: CAR })),
      ...part('Packages and offers', title('toursTitle', 'Title', 'Tour packages'), text('toursText', 'Text under it', 'Short hill trips with a price per person.'), title('offersTitle', 'Title while there is an offer', 'Tour offers'), text('offersText', 'Text while there is an offer', 'Lower prices on these tours for now.')),
      ...part('Where to go', title('picksTitle', 'Title', 'Where to go'), text('picksText', 'Text under it', 'Pick the month you are travelling.')),
      ...part('Plan the whole trip', title('planTitle', 'Title', 'Plan the whole trip in one go'), long('planText', 'Text', 'Choose the places, dates, people, car, hotel and budget. We send back a plan and one price.'), points('planPoints', 'Points', ['Four short steps, about a minute', 'Everything reaches us in one WhatsApp message', 'You get a booking number to follow up']), photo('planPic', 'Photo', 'road', 'A motorbike on an open mountain road')),
      ...part('Chardham Yatra', title('dhamTitle', 'Title', 'Chardham Yatra by road'), long('dhamText', 'Text', 'All four temples in one journey of 10 to 12 days, from your door and back. The season runs from late April or May until the temples close for winter.'), photo('dhamPic', 'Photo', 'kedarnath', 'Kedarnath temple with pilgrims in front of it')),
      ...part('Other titles', title('carTitle', 'Fare calculator', 'Which car do you need?'), text('carText', 'Text under it', 'Tell us how many people. We suggest the car and a rough fare.'), title('reviewsTitle', 'Reviews', 'What travellers say'), title('photosTitle', 'Trip photos', 'From our trips'), text('photosText', 'Text under it', 'Photos shared by people who travelled with us.'), title('faqTitle', 'Questions', 'Good to know')),
    ],
  },
  {
    id: 'shared', name: 'Parts on many pages', about: 'How booking works, the yellow band and the line in the footer',
    fields: [
      ...part('How booking works', title('stepsTitle', 'Title', 'How booking works'), pairs('steps', 'Steps', ['Search and choose a car: Enter your route and date. You see every car with its fare.', 'Send us the booking: Fill in your pickup details and send them on WhatsApp.', 'We confirm and arrive: We call to confirm the car and fare. The driver comes to your door.'])),
      ...call('Rather talk to someone?', 'Tell us where you are going. We suggest the car and share the fare.'),
      ...part('Footer', long('footer', 'Line under the logo', 'Cabs, tours and yatra trips from Zirakpur, Chandigarh, Mohali and Panchkula.', { max: 160 })),
    ],
  },
  {
    id: 'about', name: 'About us', href: '/about', about: 'The title, the big photo and what you do',
    fields: [
      ...top('A local taxi and tour company in Zirakpur', 'We drive families, pilgrims and office goers from the tricity to Delhi, Himachal and the Char Dham.'),
      ...photo('pic', 'Big photo', 'road', 'A road through dry hills with a sign that says Darling I like you but not so fast'),
      ...part('What we do', title('workTitle', 'Title', 'What we do'), pairs('work', 'What you offer', ['One way cabs: You do not pay for an empty return', 'Round trips: The same car and driver stay with you', 'Daily rides: Office and college runs in the tricity', 'Yatra and tours: Planned around your days'])),
      ...part('Lower down', title('photosTitle', 'Trip photos', 'From our trips'), text('photosText', 'Text under it', 'Photos shared by people who travelled with us.'), title('visitTitle', 'Map', 'Come and see us')),
    ],
  },
  {
    id: 'chardham', name: 'Chardham Yatra', href: '/chardham', about: 'The text, the facts, the tips and the three temples',
    lead: 'The photo at the top, the route and the price come from the Chardham package in Packages.',
    fields: [
      ...part('Top of the page', title('title', 'Title', 'Chardham Yatra by road'), long('text', 'Text under it', 'Yamunotri, Gangotri, Kedarnath and Badrinath in one journey, in a car built for long mountain drives. Tell us how many days you have and we plan the stops around your family.'), pairs('facts', 'Facts', ['10 to 12 days: for all four temples', 'About 1,600 km: from Haridwar and back', 'April or May: when the temples open', 'October or November: when they close for winter'])),
      ...part('Route and tips', title('routeTitle', 'Title of the route', 'The usual route'), title('tipsTitle', 'Title of the tips', 'Good to know'), points('tips', 'Tips', ['Yatra registration with the Uttarakhand government is needed before you travel.', 'Yamunotri and Kedarnath end in a walk, so pack good shoes and warm layers.', 'Rain and landslides can close roads. Keep a spare day.'])),
      ...part('Box with the button', title('boxTitle', 'Title', 'Plan your yatra'), long('boxText', 'Text', 'Opening dates change every year. We check them for you and share the fare.')),
      ...part('Places on the way', title('placesTitle', 'Title', 'Places on the way'), [
        ['gangotri', 'Gangotri town below a forested mountain', 'Gangotri', 'Reached by road from Uttarkashi.'],
        ['kedarnath', 'Kedarnath temple', 'Kedarnath', 'A long uphill walk from Gaurikund.'],
        ['badrinath', 'Hot springs below Badrinath temple', 'Badrinath', 'Reached by road, close to Mana village.'],
      ].map(([pic, alt, name, line], i) => [title(`place${i + 1}`, `Name of place ${i + 1}`, name), long(`place${i + 1}Text`, 'Text', line, { max: 160 }), ...photo(`place${i + 1}Pic`, 'Photo', pic, alt)]), text('placesText', 'Text below the places', 'Yamunotri is usually the first stop. The last stretch is a walk from Janki Chatti.')),
      ...part('Do Dham', title('shortTitle', 'Title', 'Short on time?'), text('shortText', 'Text under it', 'The Do Dham Yatra covers Kedarnath and Badrinath in 5 to 6 days.')),
    ],
  },
  {
    id: 'cabs', name: 'Cabs', href: '/cabs', about: 'The titles above the search and the list of routes',
    fields: [...top('Cabs from the tricity', 'One way, round trip and daily rides from Zirakpur, Chandigarh, Mohali and Panchkula.'), ...part('Routes', title('routesTitle', 'Title', 'Routes and fares'), text('routesText', 'Text under it', 'One way in a {car}. Every route shows more cars.', { help: CAR }), title('fareTitle', 'Fare calculator', 'Work out a fare')), ...call('Route not listed?', 'We cover every route. Send us your pickup and drop for a fare.')],
  },
  {
    id: 'route', name: 'Route pages', about: 'The same words on the page of every route, like Zirakpur to Delhi', lead: 'The km and the fares come from Cities and km and from Cars and rates.',
    fields: [
      ...part('Top of the page', title('title', 'Title', 'Zirakpur to {city} taxi', { help: CITY }), text('text', 'Text after the distance', 'One way or round trip, with pickup at your door in the tricity.', { help: CITY })),
      ...part('Lower down', title('faresTitle', 'Title of the fares', 'Fares to {city}', { help: CITY }), title('askTitle', 'Title of the questions', 'What people ask about this route', { help: CITY })),
      ...call('Want to talk about your trip?', 'Tell us your date and how many people. We suggest the car and share the fare.'),
    ],
  },
  { id: 'daily', name: 'Daily rides', href: '/cabs/daily', about: 'The title and text at the top', lead: 'The rest of this page is the same as on Cabs.', fields: top('Daily pick and drop', 'Regular rides to office, college or anywhere across Chandigarh, Mohali, Panchkula and Zirakpur.') },
  { id: 'packages', name: 'Tour packages', href: '/packages', about: 'The top and the yellow band', fields: [...top('Tour packages', 'Tours with a price per person, and yatra plans where we share the fare for your dates.'), ...call('Want a different trip?', 'Tell us where, when and how many people. We make a plan for you.')] },
  { id: 'destinations', name: 'Destinations', href: '/destinations', about: 'The top and the yellow band', fields: [...top('Places we drive to', 'How far they are, when to go and what to see.'), ...call('Going somewhere else?', 'We cover every route. Send us the place and your dates.')] },
  { id: 'fleet', name: 'Our cars', href: '/fleet', about: 'The top and the title of the fare calculator', fields: [...top('Our cars', 'Every car comes with a driver.'), ...part('Fare calculator', title('fareTitle', 'Title', 'Not sure which one?'), text('fareText', 'Text under it', 'Tell us how many people are travelling.'))] },
  {
    id: 'offers', name: 'Offers', href: '/offers', about: 'The top, the steps and what shows while there is no offer',
    fields: [
      ...part('Top of the page', title('title', 'Title', 'Offers'), text('text', 'Text while there is an offer', 'Lower prices on these tours for now.')),
      ...part('While there is no offer', title('emptyTitle', 'Title', 'No offers right now'), text('emptyText', 'Text under it', 'Our tour packages are always open.')),
      ...part('How to use an offer', title('stepsTitle', 'Title', 'How to use an offer'), pairs('steps', 'Steps', ['Open the tour: Check the days and what the price covers.', 'Message us: Tap Book this trip and add your dates and people.', 'Get it confirmed: We confirm the price and your seats.'])),
    ],
  },
  {
    id: 'plan', name: 'Plan a trip', href: '/plan', about: 'The question at the top of each step',
    fields: [['Where do you want to go?', 'Pick one place or many.'], ['When, and how many people?', 'A rough date is fine.'], ['Which car and stay?', 'Not sure? Leave the car to us.'], ['Your budget and number', 'We plan inside your budget and call you on this number.']]
      .flatMap(([first, about], i) => part(`Step ${i + 1}`, title(`title${i + 1}`, 'Title', first), text(`text${i + 1}`, 'Text under it', about))),
  },
  { id: 'contact', name: 'Contact', href: '/contact', about: 'The title and text at the top', fields: top('Contact us', 'Call, message or walk into our office in Baltana.') },
  { id: 'help', name: 'Help', href: '/help', about: 'The top and the yellow band', fields: [...top('Help', 'Answers to what people ask us most.'), ...call('Still have a question?', 'Call or message us. We reply on the same chat.')] },
];

// What the website starts with: [{ id: 'home', tilesTitle: 'What do you need?', … }, …]
export const firstTexts = pageTexts.map(({ id, fields }) => ({ id, ...Object.fromEntries(fields.map((f) => [f.name, f.first])) }));
