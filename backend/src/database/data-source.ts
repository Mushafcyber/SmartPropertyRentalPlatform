import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import {
  Amenity,
  AuditLog,
  Comment,
  CommunityPost,
  Favourite,
  Notification,
  Property,
  PropertyAmenity,
  PropertyImage,
  RentalEnquiry,
  Report,
  TenantPreference,
  User,
} from '../entities';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  ...(process.env.DATABASE_URL
    ? { url: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASS || 'postgres',
        database: process.env.DB_NAME || 'smart_rental',
      }),
  entities: [
    User,
    Property,
    PropertyImage,
    Amenity,
    PropertyAmenity,
    RentalEnquiry,
    Favourite,
    TenantPreference,
    CommunityPost,
    Comment,
    Notification,
    Report,
    AuditLog,
  ],
  synchronize: process.env.DB_SYNCHRONIZE !== 'false',
  logging: false,
};

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;
