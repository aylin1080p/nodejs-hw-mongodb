import { Contact } from '../db/models/Contact.js';

export const getAllContacts = async ({
  page = 1,
  perPage = 10,
  sortBy = 'name',
  sortOrder = 'asc',
  filter = {},
  userId,
} = {}) => {
  const limit = perPage;
  const skip = (page - 1) * perPage;

  const findQuery = {};
  if (filter.type) {
    findQuery.contactType = filter.type;
  }
  if (filter.isFavourite !== undefined) {
    findQuery.isFavourite = filter.isFavourite;
  }
  if (userId) {
    findQuery.userId = userId;
  }

  const query = Contact.find(findQuery);
  const totalItems = await Contact.countDocuments(findQuery);

  const data = await query
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit)
    .exec();

  const totalPages = Math.ceil(totalItems / perPage);
  const hasPreviousPage = page > 1;
  const hasNextPage = page < totalPages;

  return {
    data,
    page,
    perPage,
    totalItems,
    totalPages,
    hasPreviousPage,
    hasNextPage,
  };
};

export const getContactById = async (contactId, userId) => {
  return await Contact.findOne({ _id: contactId, userId });
};

export const createContact = async (payload, userId) => {
  return await Contact.create({
    ...payload,
    userId,
  });
};

export const updateContact = async (contactId, payload, userId) => {
  return await Contact.findOneAndUpdate({ _id: contactId, userId }, payload, {
    new: true,
  });
};

export const deleteContact = async (contactId, userId) => {
  return await Contact.findOneAndDelete({ _id: contactId, userId });
};
