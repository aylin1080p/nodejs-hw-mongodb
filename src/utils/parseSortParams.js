const sortKeys = [
  'name',
  'phoneNumber',
  'email',
  'isFavourite',
  'contactType',
  'createdAt',
  'updatedAt',
  '_id',
];

export const parseSortParams = (query) => {
  const { sortBy, sortOrder } = query;

  const parsedSortBy = sortKeys.includes(sortBy) ? sortBy : 'name';
  const parsedSortOrder = ['asc', 'desc'].includes(sortOrder)
    ? sortOrder
    : 'asc';

  return {
    sortBy: parsedSortBy,
    sortOrder: parsedSortOrder,
  };
};
