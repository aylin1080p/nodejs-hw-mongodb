const parseContactType = (type) => {
  const isString = typeof type === 'string';
  if (!isString) return;
  const validTypes = ['work', 'home', 'personal'];
  if (validTypes.includes(type)) return type;
};

const parseBoolean = (val) => {
  if (typeof val === 'string') {
    if (val.toLowerCase() === 'true') return true;
    if (val.toLowerCase() === 'false') return false;
  }
  if (typeof val === 'boolean') return val;
};

export const parseFilterParams = (query) => {
  const { type, isFavourite } = query;

  const parsedType = parseContactType(type);
  const parsedIsFavourite = parseBoolean(isFavourite);

  return {
    type: parsedType,
    isFavourite: parsedIsFavourite,
  };
};
