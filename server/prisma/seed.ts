import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123456', 12);
  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@kvartirant.uz' },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || 'admin@kvartirant.uz',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'Kvartirant',
      role: 'ADMIN',
      emailVerified: true,
      verifiedBadge: true,
    },
  });
  console.log(`Admin user created: ${admin.email}`);

  // Seed cities of Uzbekistan
  const cities = [
    { name: 'Tashkent', nameUz: 'Toshkent', nameRu: 'Ташкент', slug: 'tashkent', latitude: 41.2995, longitude: 69.2401, isPopular: true },
    { name: 'Samarkand', nameUz: 'Samarqand', nameRu: 'Самарканд', slug: 'samarkand', latitude: 39.6542, longitude: 66.9597, isPopular: true },
    { name: 'Bukhara', nameUz: 'Buxoro', nameRu: 'Бухара', slug: 'bukhara', latitude: 39.7747, longitude: 64.4286, isPopular: true },
    { name: 'Khiva', nameUz: 'Xiva', nameRu: 'Хива', slug: 'khiva', latitude: 41.3775, longitude: 60.3619, isPopular: true },
    { name: 'Fergana', nameUz: "Farg'ona", nameRu: 'Фергана', slug: 'fergana', latitude: 40.3842, longitude: 71.7890, isPopular: false },
    { name: 'Nukus', nameUz: 'Nukus', nameRu: 'Нукус', slug: 'nukus', latitude: 42.4628, longitude: 59.6031, isPopular: false },
    { name: 'Namangan', nameUz: 'Namangan', nameRu: 'Наманган', slug: 'namangan', latitude: 40.9983, longitude: 71.6726, isPopular: false },
    { name: 'Andijan', nameUz: 'Andijon', nameRu: 'Андижан', slug: 'andijan', latitude: 40.7821, longitude: 72.3442, isPopular: false },
    { name: 'Karshi', nameUz: 'Qarshi', nameRu: 'Карши', slug: 'karshi', latitude: 38.8606, longitude: 65.7982, isPopular: false },
    { name: 'Termez', nameUz: 'Termiz', nameRu: 'Термез', slug: 'termez', latitude: 37.2242, longitude: 67.2783, isPopular: false },
    { name: 'Navoi', nameUz: 'Navoiy', nameRu: 'Навои', slug: 'navoi', latitude: 40.1034, longitude: 65.3792, isPopular: false },
    { name: 'Jizzakh', nameUz: 'Jizzax', nameRu: 'Джизак', slug: 'jizzakh', latitude: 40.1158, longitude: 67.8422, isPopular: false },
    { name: 'Urgench', nameUz: 'Urganch', nameRu: 'Ургенч', slug: 'urgench', latitude: 41.5500, longitude: 60.6333, isPopular: false },
  ];

  for (const city of cities) {
    await prisma.city.upsert({
      where: { slug: city.slug },
      update: city,
      create: city,
    });
  }
  console.log(`${cities.length} cities seeded`);

  // Seed amenities
  const amenities = [
    { name: 'wifi', nameUz: 'Wi-Fi', nameRu: 'Wi-Fi', icon: 'Wifi', category: 'basic' },
    { name: 'air_conditioning', nameUz: 'Konditsioner', nameRu: 'Кондиционер', icon: 'Snowflake', category: 'basic' },
    { name: 'parking', nameUz: 'Parking', nameRu: 'Парковка', icon: 'Car', category: 'basic' },
    { name: 'kitchen', nameUz: 'Oshxona', nameRu: 'Кухня', icon: 'CookingPot', category: 'kitchen' },
    { name: 'washing_machine', nameUz: "Kir yuvish mashinasi", nameRu: 'Стиральная машина', icon: 'WashingMachine', category: 'basic' },
    { name: 'balcony', nameUz: 'Balkon', nameRu: 'Балкон', icon: 'DoorOpen', category: 'basic' },
    { name: 'tv', nameUz: 'Televizor', nameRu: 'Телевизор', icon: 'Tv', category: 'entertainment' },
    { name: 'refrigerator', nameUz: 'Muzlatgich', nameRu: 'Холодильник', icon: 'Refrigerator', category: 'kitchen' },
    { name: 'heating', nameUz: 'Isitish', nameRu: 'Отопление', icon: 'Flame', category: 'basic' },
    { name: 'hot_water', nameUz: "Issiq suv", nameRu: 'Горячая вода', icon: 'Droplets', category: 'basic' },
    { name: 'iron', nameUz: 'Dazmol', nameRu: 'Утюг', icon: 'Shirt', category: 'basic' },
    { name: 'hair_dryer', nameUz: 'Fen', nameRu: 'Фен', icon: 'Wind', category: 'basic' },
    { name: 'elevator', nameUz: 'Lift', nameRu: 'Лифт', icon: 'ArrowUpDown', category: 'building' },
    { name: 'security', nameUz: 'Qo\'riqchi', nameRu: 'Охрана', icon: 'Shield', category: 'safety' },
    { name: 'intercom', nameUz: 'Domofon', nameRu: 'Домофон', icon: 'Phone', category: 'safety' },
    { name: 'pool', nameUz: 'Basseyn', nameRu: 'Бассейн', icon: 'Waves', category: 'entertainment' },
    { name: 'gym', nameUz: 'Sport zal', nameRu: 'Спортзал', icon: 'Dumbbell', category: 'entertainment' },
    { name: 'pet_friendly', nameUz: 'Uy hayvonlari ruxsat', nameRu: 'Можно с животными', icon: 'PawPrint', category: 'rules' },
  ];

  for (const amenity of amenities) {
    await prisma.amenity.upsert({
      where: { name: amenity.name },
      update: amenity,
      create: amenity,
    });
  }
  console.log(`${amenities.length} amenities seeded`);

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
