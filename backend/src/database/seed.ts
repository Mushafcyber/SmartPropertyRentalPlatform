import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import dataSource from './data-source';
import {
  Amenity,
  Comment,
  CommunityPost,
  Favourite,
  Notification,
  Property,
  PropertyAmenity,
  RentalEnquiry,
  Report,
  TenantPreference,
  User,
} from '../entities';

async function seed() {
  await dataSource.initialize();
  console.log('Connected to database. Checking seed state...');

  const countRepository = dataSource.getRepository(User);
  if ((await countRepository.count()) > 0) {
    console.log('Database already contains users. Seed skipped to avoid duplicates.');
    await dataSource.destroy();
    return;
  }

  const [adminHash, ownerHash, tenantHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Owner@123', 10),
    bcrypt.hash('Tenant@123', 10),
  ]);

  // Everything is written in one transaction. If any insert fails, the
  // database is left untouched instead of being half-seeded.
  await dataSource.transaction(async (manager) => {
    const usersRepository = manager.getRepository(User);

  const admin = await usersRepository.save(
    usersRepository.create({
      name: 'Platform Admin',
      email: 'admin@rental.test',
      passwordHash: adminHash,
      role: 'admin',
    }),
  );
  const owner1 = await usersRepository.save(
    usersRepository.create({
      name: 'Ali Raza',
      email: 'owner@rental.test',
      passwordHash: ownerHash,
      role: 'owner',
    }),
  );
  const owner2 = await usersRepository.save(
    usersRepository.create({
      name: 'Sara Khan',
      email: 'owner2@rental.test',
      passwordHash: ownerHash,
      role: 'owner',
    }),
  );
  const tenant1 = await usersRepository.save(
    usersRepository.create({
      name: 'Muhammad Abdullah',
      email: 'tenant@rental.test',
      passwordHash: tenantHash,
      role: 'tenant',
    }),
  );
  const tenant2 = await usersRepository.save(
    usersRepository.create({
      name: 'Ayesha Malik',
      email: 'tenant2@rental.test',
      passwordHash: tenantHash,
      role: 'tenant',
    }),
  );

  const amenitiesRepository = manager.getRepository(Amenity);
  const amenityNames = [
    'WiFi',
    'Parking',
    'Furnished',
    'Air Conditioning',
    'Security',
    'Elevator',
    'Garden',
    'Water Supply',
  ];
  const amenities = await amenitiesRepository.save(
    amenityNames.map((name) => amenitiesRepository.create({ name })),
  );
  const amenityByName = new Map(amenities.map((amenity) => [amenity.name, amenity]));

  const propertiesRepository = manager.getRepository(Property);
  const propertyRows = [
    {
      ownerId: owner1.id,
      title: 'Executive 2-Bed Apartment in F-11',
      description:
        'Bright and fully furnished apartment with a spacious lounge, modern kitchen and dedicated parking. Walking distance from shops and public transport.',
      rent: 55000,
      address: 'F-11 Markaz, Street 12',
      city: 'Islamabad',
      type: 'apartment' as const,
      bedrooms: 2,
      bathrooms: 2,
      status: 'available' as const,
      amenities: ['WiFi', 'Parking', 'Furnished', 'Security', 'Elevator'],
    },
    {
      ownerId: owner1.id,
      title: 'Family House in Bahria Town Phase 4',
      description:
        'Independent family house with a lawn, car porch and three bedrooms. Located in a secure gated community with nearby schools and markets.',
      rent: 85000,
      address: 'Bahria Town Phase 4, Safari Valley',
      city: 'Rawalpindi',
      type: 'house' as const,
      bedrooms: 4,
      bathrooms: 3,
      status: 'available' as const,
      amenities: ['Garden', 'Parking', 'Security', 'Water Supply'],
    },
    {
      ownerId: owner1.id,
      title: 'Affordable Room near NUST',
      description:
        'Single furnished room suitable for a student, with shared kitchen and reliable internet. Close to NUST and local transport routes.',
      rent: 18000,
      address: 'Sector H-13, Near NUST',
      city: 'Islamabad',
      type: 'room' as const,
      bedrooms: 1,
      bathrooms: 1,
      status: 'available' as const,
      amenities: ['WiFi', 'Water Supply'],
    },
    {
      ownerId: owner1.id,
      title: 'Ground Floor Shop in Blue Area',
      description:
        'High-visibility commercial shop on a main road with a glass front and customer parking. Suitable for retail or a small office.',
      rent: 120000,
      address: 'Blue Area, Jinnah Avenue',
      city: 'Islamabad',
      type: 'shop' as const,
      bedrooms: 0,
      bathrooms: 1,
      status: 'available' as const,
      amenities: ['Parking', 'Security'],
    },
    {
      ownerId: owner2.id,
      title: 'Modern 1-Bed Apartment in Gulberg',
      description:
        'Recently renovated apartment with air conditioning, a fitted kitchen and lift access. Ideal for a working professional or couple.',
      rent: 42000,
      address: 'Gulberg III, Main Boulevard',
      city: 'Lahore',
      type: 'apartment' as const,
      bedrooms: 1,
      bathrooms: 1,
      status: 'available' as const,
      amenities: ['WiFi', 'Furnished', 'Air Conditioning', 'Elevator'],
    },
    {
      ownerId: owner2.id,
      title: '3-Bed House in DHA Phase 2',
      description:
        'Well-maintained house with three bedrooms, a garden and covered parking. Gated security and a quiet residential street.',
      rent: 150000,
      address: 'DHA Phase 2, Sector F',
      city: 'Islamabad',
      type: 'house' as const,
      bedrooms: 3,
      bathrooms: 3,
      status: 'available' as const,
      amenities: ['Parking', 'Garden', 'Security', 'Air Conditioning'],
    },
    {
      ownerId: owner2.id,
      title: 'Cozy Room in Satellite Town',
      description:
        'Budget-friendly room with water supply and internet, close to markets and bus stops. Currently occupied by a long-term tenant.',
      rent: 15000,
      address: 'Satellite Town, Block B',
      city: 'Rawalpindi',
      type: 'room' as const,
      bedrooms: 1,
      bathrooms: 1,
      status: 'rented' as const,
      amenities: ['WiFi', 'Water Supply'],
    },
    {
      ownerId: owner2.id,
      title: 'Penthouse Apartment in Clifton',
      description:
        'Spacious penthouse with sea-facing windows, lift access and reserved parking. Listing is temporarily inactive while maintenance is completed.',
      rent: 200000,
      address: 'Clifton Block 5',
      city: 'Karachi',
      type: 'apartment' as const,
      bedrooms: 3,
      bathrooms: 3,
      status: 'inactive' as const,
      amenities: ['Furnished', 'Parking', 'Security', 'Elevator'],
    },
  ];

  const properties: Property[] = [];
  for (const row of propertyRows) {
    const property = await propertiesRepository.save(
      propertiesRepository.create({
        ownerId: row.ownerId,
        title: row.title,
        description: row.description,
        rent: row.rent,
        address: row.address,
        city: row.city,
        type: row.type,
        bedrooms: row.bedrooms,
        bathrooms: row.bathrooms,
        status: row.status,
      }),
    );
    properties.push(property);

    const links = row.amenities
      .map((name) => amenityByName.get(name))
      .filter((amenity): amenity is Amenity => !!amenity)
      .map((amenity) =>
        manager.getRepository(PropertyAmenity).create({
          propertyId: property.id,
          amenityId: amenity.id,
        }),
      );
    await manager.getRepository(PropertyAmenity).save(links);
  }

  const preferenceRepository = manager.getRepository(TenantPreference);
  await preferenceRepository.save(
    preferenceRepository.create({
      tenantId: tenant1.id,
      minBudget: 30000,
      maxBudget: 60000,
      city: 'Islamabad',
      type: 'apartment',
      bedrooms: 2,
      amenityIds: [
        amenityByName.get('WiFi').id,
        amenityByName.get('Parking').id,
        amenityByName.get('Furnished').id,
      ],
    }),
  );

  const favouritesRepository = manager.getRepository(Favourite);
  await favouritesRepository.save([
    favouritesRepository.create({ tenantId: tenant1.id, propertyId: properties[0].id }),
    favouritesRepository.create({ tenantId: tenant2.id, propertyId: properties[4].id }),
  ]);

  const enquiriesRepository = manager.getRepository(RentalEnquiry);
  await enquiriesRepository.save([
    enquiriesRepository.create({
      tenantId: tenant1.id,
      propertyId: properties[0].id,
      message:
        'Assalam-o-Alaikum, I would like to schedule a visit this weekend. Is the apartment still available?',
      status: 'pending',
    }),
    enquiriesRepository.create({
      tenantId: tenant2.id,
      propertyId: properties[4].id,
      message:
        'Is the rent negotiable for a 12-month lease, and is the security deposit one month?',
      status: 'accepted',
    }),
  ]);

  const postsRepository = manager.getRepository(CommunityPost);
  const post1 = await postsRepository.save(
    postsRepository.create({
      authorId: tenant1.id,
      title: 'Best areas to live near NUST',
      content:
        'I am moving to Islamabad for my final year and would like advice on affordable, safe areas within a reasonable commute of NUST. H-13 and G-11 have been suggested so far.',
    }),
  );
  const post2 = await postsRepository.save(
    postsRepository.create({
      authorId: owner1.id,
      title: 'Tips for landlords writing a clear listing',
      content:
        'Accurate rent, clear photos and an honest description of utilities reduce wasted visits. Always state whether bills are included and how many months of deposit are required.',
    }),
  );
  await postsRepository.save(
    postsRepository.create({
      authorId: tenant2.id,
      title: 'Water supply timings in F-11',
      content:
        'Residents in F-11/2 have been receiving water between 6 and 8 in the morning. Has anyone else noticed a change this week? A tanker may be needed.',
    }),
  );

  const commentsRepository = manager.getRepository(Comment);
  await commentsRepository.save([
    commentsRepository.create({
      postId: post1.id,
      authorId: tenant2.id,
      content: 'G-11 is well connected and has plenty of shared transport. Budget around 18-25k for a room.',
    }),
    commentsRepository.create({
      postId: post1.id,
      authorId: owner1.id,
      content: 'Check the H-13 area near the university; several owners list rooms with WiFi included.',
    }),
    commentsRepository.create({
      postId: post2.id,
      authorId: tenant1.id,
      content: 'Adding utility details really helps. I skip listings that hide the deposit amount.',
    }),
  ]);

  const notificationsRepository = manager.getRepository(Notification);
  await notificationsRepository.save([
    notificationsRepository.create({
      userId: owner1.id,
      type: 'enquiry',
      message: 'Muhammad Abdullah submitted an enquiry for "Executive 2-Bed Apartment in F-11".',
    }),
    notificationsRepository.create({
      userId: tenant1.id,
      type: 'welcome',
      message: 'Welcome to the Smart Property Rental and Community Platform.',
    }),
    notificationsRepository.create({
      userId: tenant1.id,
      type: 'enquiry_status',
      message: 'Your enquiry for "Executive 2-Bed Apartment in F-11" is pending owner review.',
      isRead: true,
    }),
  ]);

  const reportsRepository = manager.getRepository(Report);
  const report = await reportsRepository.save(
    reportsRepository.create({
      reporterId: tenant2.id,
      targetType: 'post',
      targetId: post2.id,
      reason:
        'The post includes advice that may be mistaken for legal guidance on security deposits. Please review it.',
      status: 'open',
    }),
  );
  await notificationsRepository.save(
    notificationsRepository.create({
      userId: admin.id,
      type: 'report',
      message: `New report #${report.id} submitted for post #${post2.id}.`,
    }),
  );

  });

  console.log('Seed complete.');
  console.log('Admin:  admin@rental.test  / Admin@123');
  console.log('Owner:  owner@rental.test  / Owner@123');
  console.log('Tenant: tenant@rental.test / Tenant@123');

  await dataSource.destroy();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error);
  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }
  process.exitCode = 1;
});
