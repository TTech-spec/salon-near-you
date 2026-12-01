type ImageSourcePropType = number;

export type Salon = {
  id: string;
  name: string;
  address: string;
  distance: string;
  rating: number;
  reviews: number;
  image: ImageSourcePropType;
  about: string;
  hours: string;
  lat: number;
  lng: number;
  services: string[]; // category ids offered
  /** Price list. Registered salons have their own; sample salons use the shared `services` list. */
  menu?: Service[];
  ownerId?: string;
  phone?: string;
};

export type Service = { id: string; name: string; duration: number; price: number; category: string };
export type Stylist = { id: string; name: string; role: string; image?: ImageSourcePropType; topRated?: boolean };

const salon1 = require('../assets/figma/salon1.png');
const salon2 = require('../assets/figma/salon2.png');
const promo = require('../assets/figma/promo.png');

export const categories = [
  { id: 'haircut', label: 'Hair Cut', icon: require('../assets/figma/svc-haircut.png') },
  { id: 'styling', label: 'Hair Styling', icon: require('../assets/figma/svc-styling.png') },
  { id: 'nail', label: 'Nail Art', icon: require('../assets/figma/svc-nail.png') },
  { id: 'other', label: 'Hair Dryer', icon: require('../assets/figma/svc-other.png') },
];

// Seed data. The salon catalogue is bundled; user data (bookings, favourites) lives in Firestore.
export const salons: Salon[] = [
  { id: 'hair-avenue', name: 'Hair Avenue', address: 'Lakewood, California', distance: '2 km', rating: 4.7, reviews: 312, image: salon1,
    about: 'A modern salon offering precision cuts, colour and styling by an award-winning team.', hours: 'Mon - Sat, 9:00 AM - 8:00 PM', lat: 33.8536, lng: -118.1340, services: ['haircut', 'styling', 'nail'] },
  { id: 'central-salon', name: 'Central Salon', address: 'Moratuwa, Colombo', distance: '2.2 km', rating: 4.7, reviews: 312, image: salon2,
    about: 'Relaxed neighbourhood salon known for friendly stylists and great value.', hours: 'Mon - Sun, 10:00 AM - 7:00 PM', lat: 33.8600, lng: -118.1500, services: ['haircut', 'styling'] },
  { id: 'urban-cuts', name: 'Urban Cuts', address: 'Long Beach, California', distance: '3.1 km', rating: 4.5, reviews: 198, image: promo,
    about: 'Barbering and grooming studio specialising in fades, beards and hot towel shaves.', hours: 'Tue - Sun, 9:00 AM - 9:00 PM', lat: 33.7701, lng: -118.1937, services: ['haircut', 'other'] },
];

export const services: Service[] = [
  { id: 'cut', name: 'Hair Cut', duration: 45, price: 25, category: 'haircut' },
  { id: 'wash', name: 'Hair Wash & Blow Dry', duration: 30, price: 15, category: 'styling' },
  { id: 'color', name: 'Hair Coloring', duration: 90, price: 60, category: 'styling' },
  { id: 'beard', name: 'Beard Trim', duration: 20, price: 10, category: 'haircut' },
  { id: 'nails', name: 'Manicure & Nail Art', duration: 60, price: 35, category: 'nail' },
];

export const stylists: Stylist[] = [
  { id: 'john', name: 'John Doe', role: 'Hair Specialist', image: require('../assets/figma/stylist-john.png'), topRated: true },
  { id: 'anna', name: 'Anna Lee', role: 'Hair Dresser', image: require('../assets/figma/stylist-anna.png'), topRated: true },
  { id: 'ella', name: 'Ella Ford', role: 'Hair Specialist', image: require('../assets/figma/stylist-ella.png') },
  { id: 'marsh', name: 'Marsh Donnell', role: 'Hair Specialist', image: require('../assets/figma/stylist-marsh.png') },
];

export const timeSlots = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '01:00 PM', '02:00 PM', '03:30 PM', '05:00 PM'];

/** Cover photos a barber can choose from when registering (Firebase Storage uploads need the paid plan). */
export const coverPhotos = [salon1, salon2, promo];

export const menuOf = (salon?: Salon) => salon?.menu ?? services;
export const getStylist = (id?: string) => stylists.find((s) => s.id === id);

export const popularLocations = [
  'Lakewood, California', 'Long Beach, California', 'Bellflower, California', 'Cerritos, California',
  'Downey, California', 'Norwalk, California', 'Moratuwa, Colombo',
];
