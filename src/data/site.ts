/** Every fact about the business lives here. Change it once and the whole site follows. */
export const site = {
  name: 'Villa Grande',
  tagline: 'Luxury Accommodation',
  phoneDisplay: '076 104 7284',
  phoneIntl: '27761047284',
  email: 'welkomvillagrande@gmail.com',
  street: '281 Stateway',
  suburb: 'Jim Fouchepark',
  town: 'Welkom',
  postcode: '9459',
  province: 'Free State',
  checkIn: '14:00 to 19:00',
  checkOut: '10:00',
  facebook: 'https://www.facebook.com/p/Villa-Grande-Luxury-Accomodation-61565723038737/',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Villa+Grande+Luxury+Accommodation+281+Stateway+Welkom',
} as const;

export const nav = [
  { label: 'About', href: '#about' },
  { label: 'Rooms', href: '/rooms/' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Location', href: '#location' },
  { label: 'Contact', href: '#contact' },
];
