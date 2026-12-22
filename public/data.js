// Demo places use made-up names, so no real restaurant is shown with details it has not agreed to.
window.DATA = {
  campuses: [
    { name: 'IIT Bombay', area: 'Powai, Mumbai', lat: 19.1334, lng: 72.9133, open: true },
    { name: 'KJ Somaiya', area: 'Vidyavihar, Mumbai' }, { name: 'Fergusson College', area: 'FC Road, Pune' },
    { name: 'Symbiosis', area: 'Viman Nagar, Pune' }, { name: 'IIM Ahmedabad', area: 'Vastrapur, Ahmedabad' },
    { name: 'Ahmedabad University', area: 'Navrangpura, Ahmedabad' }, { name: 'IISc', area: 'Malleshwaram, Bengaluru' },
    { name: 'Christ University', area: 'Hosur Road, Bengaluru' }, { name: 'IIT Delhi', area: 'Hauz Khas, Delhi' },
    { name: 'DU North Campus', area: 'Kamla Nagar, Delhi' },
  ],
  plans: {
    snack: { name: 'Snack plan', price: 149, gives: 'One snack and one drink' },
    meal: { name: 'Meal plan', price: 199, gives: 'One meal and one drink' },
  },
  places: [
    { id: 'p1', name: 'Lakeside Café', kind: 'Café', area: 'Near Main Gate', walk: 8, rating: 4.3, count: 212, plans: ['snack', 'meal'], plugs: 7, wifi: 46, noise: 'Quiet', seats: 18, offered: 3, taken: 0, checked: '2 days ago', tone: 18, snack: ['Veg sandwich', 'Masala fries', 'Banana bread'], meal: ['Pasta bowl', 'Paneer wrap', 'Egg and toast'] },
    { id: 'p2', name: 'Hillview Family Restaurant', kind: 'Multi-cuisine', area: 'Hiranandani side', walk: 12, rating: 4.6, count: 840, plans: ['meal'], plugs: 4, wifi: 22, noise: 'Moderate', seats: 24, offered: 3, taken: 1, checked: '5 days ago', tone: 350, meal: ['Veg thali', 'Chicken rice bowl', 'Chole kulche'] },
    { id: 'p3', name: 'Corner Crust Bakery', kind: 'Bakery', area: 'Market Gate', walk: 10, rating: 4.1, count: 156, plans: ['snack'], plugs: 2, wifi: 18, noise: 'Moderate', seats: 10, offered: 2, taken: 0, checked: '1 week ago', tone: 40, snack: ['Veg puff', 'Cheese roll', 'Chocolate muffin'] },
    { id: 'p4', name: 'Terrace Kitchen', kind: 'North Indian', area: 'Near Lake Side Gate', walk: 14, rating: 4.4, count: 390, plans: ['snack', 'meal'], plugs: 5, wifi: 35, noise: 'Quiet', seats: 20, offered: 3, taken: 2, checked: '3 days ago', tone: 150, snack: ['Aloo tikki', 'Paneer pakoda', 'Sprout chaat'], meal: ['Rajma rice', 'Dal khichdi', 'Butter chicken rice'] },
    { id: 'p5', name: 'Green Leaf Pure Veg', kind: 'South Indian', area: 'Near Main Gate', walk: 6, rating: 4.0, count: 518, plans: ['snack', 'meal'], plugs: 1, wifi: 9, noise: 'Lively', seats: 16, offered: 2, taken: 0, checked: '4 days ago', tone: 120, snack: ['Idli vada', 'Upma', 'Onion uttapam'], meal: ['Mini meals', 'Masala dosa', 'Curd rice'] },
  ],
};
