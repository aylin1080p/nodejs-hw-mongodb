import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Contact } from './src/db/models/Contact.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const contactsFilePath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, 'contacts.json');

const buildConnectionString = () => {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }

  const user = process.env.MONGODB_USER;
  const password = process.env.MONGODB_PASSWORD;
  const url = process.env.MONGODB_URL;
  const db = process.env.MONGODB_DB;

  return `mongodb+srv://${user}:${password}@${url}/${db}?retryWrites=true&w=majority`;
};

const normalizeContact = (contact) => ({
  name: contact.name,
  phoneNumber: contact.phoneNumber ?? contact.phone ?? contact.number,
  email: contact.email,
  userId: contact.userId ?? process.env.SEED_USER_ID ?? 'seed-user',
  isFavourite: contact.isFavourite ?? contact.isFavorite ?? contact.favorite ?? false,
  contactType: contact.contactType ?? contact.type ?? 'personal',
});

const seedContacts = async () => {
  const rawFile = await fs.readFile(contactsFilePath, 'utf8');
  const parsedContacts = JSON.parse(rawFile);
  const contacts = Array.isArray(parsedContacts) ? parsedContacts : parsedContacts.contacts;

  if (!Array.isArray(contacts) || contacts.length === 0) {
    throw new Error('contacts.json must contain a non-empty array of contacts');
  }

  await mongoose.connect(buildConnectionString());
  await Contact.deleteMany({});
  await Contact.insertMany(contacts.map(normalizeContact));

  console.log(`Inserted ${contacts.length} contacts from ${contactsFilePath}`);
};

seedContacts()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
