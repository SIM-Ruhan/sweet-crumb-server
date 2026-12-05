export const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '');
export const SHOP = process.env.NEXT_PUBLIC_SHOP_NAME || 'Sweet Crumb';
export const REGION = 'Dhaka';
export const CATEGORIES = ['Birthday', 'Wedding', 'Chocolate', 'Fruit', 'Cheesecake', 'Cupcakes'];
export const STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
export const PROMO = 'Free delivery at first order & 10% off for online payment';
export const CATEGORY_IMAGES = {
  Birthday: '/img/vanilla.svg', Wedding: '/img/wedding.svg', Chocolate: '/img/chocolate.svg',
  Fruit: '/img/mango.svg', Cheesecake: '/img/cheesecake.svg', Cupcakes: '/img/cupcake.svg',
};
export const SLIDES = [
  { kicker: 'Rich and Fudgy', left: 'BELGIAN', right: 'CHOCOLATE', image: '/img/fudge.svg', category: 'Chocolate' },
  { kicker: 'Fresh From The Orchard', left: 'FRESH', right: 'BERRY', image: '/img/strawberry.svg', category: 'Fruit' },
  { kicker: 'Made For Your Big Day', left: 'WEDDING', right: 'CAKES', image: '/img/wedding-pink.svg', category: 'Wedding' },
];
export const ARTICLES = [
  { slug: 'choosing-cake-size', tag: 'Guide', title: 'How to choose the right cake size', image: '/img/vanilla.svg',
    body: ['As a rough guide, a 1 lb cake gives 4 to 6 small slices, a 2 lb cake 8 to 12, and a 3 lb cake 14 to 18.', 'If cake is the main dessert, go one size up. For weddings and large parties, a tiered cake serves well and looks the part.'] },
  { slug: 'keeping-cake-fresh', tag: 'Tips', title: 'Keeping your cake fresh at home', image: '/img/strawberry.svg',
    body: ['Keep cream and fruit cakes in the fridge, boxed or covered, and enjoy them within a day or two.', 'Take the cake out 20 to 30 minutes before serving so the sponge and cream soften. Cut with a warm, clean knife.'] },
  { slug: 'cake-message-ideas', tag: 'Ideas', title: 'Short messages that look great on a cake', image: '/img/pink.svg',
    body: ['Short wins. "Happy Birthday, Nila" or "Together Forever" stays readable on a 1 lb cake.', 'You can type your message on the cake page before adding it to your cart.'] },
];
export const tk = (n) => `Tk ${Number(n || 0).toLocaleString('en-IN')}`;
export const safeNext = (n) => (n && /^\/(?![/\\])/.test(n) ? n : '/');
