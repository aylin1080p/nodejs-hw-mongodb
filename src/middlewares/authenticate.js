import jwt from 'jsonwebtoken';
import createHttpError from 'http-errors';

import { Session } from '../db/models/Session.js';
import { User } from '../db/models/User.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'secret';

export const authenticate = async (req, res, next) => {
  const authorizationHeader = req.get('Authorization');

  if (!authorizationHeader) {
    return next(createHttpError(401, 'Authorization header is required'));
  }

  const [bearer, token] = authorizationHeader.split(' ');

  if (bearer !== 'Bearer' || !token) {
    return next(createHttpError(401, 'Invalid authorization header'));
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());

    const session = await Session.findOne({
      _id: payload.sessionId,
      accessToken: token,
    });

    if (!session) {
      return next(createHttpError(401, 'Invalid access token'));
    }

    if (session.accessTokenValidUntil.getTime() <= Date.now()) {
      return next(createHttpError(401, 'Access token expired'));
    }

    const user = await User.findById(payload.userId);

    if (!user) {
      return next(createHttpError(401, 'User not found'));
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(createHttpError(401, 'Access token expired'));
    }

    next(createHttpError(401, 'Invalid access token'));
  }
};
