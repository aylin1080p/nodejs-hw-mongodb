import bcrypt from 'bcrypt';
import createHttpError from 'http-errors';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

import { User } from '../db/models/User.js';
import { Session } from '../db/models/Session.js';

const ACCESS_TOKEN_TTL = 15 * 60 * 1000;
const REFRESH_TOKEN_TTL = 30 * 24 * 60 * 60 * 1000;

const getJwtSecret = () => process.env.JWT_SECRET || 'secret';

const createTokens = ({ userId, sessionId }) => {
  const payload = { userId, sessionId };
  const accessTokenValidUntil = new Date(Date.now() + ACCESS_TOKEN_TTL);
  const refreshTokenValidUntil = new Date(Date.now() + REFRESH_TOKEN_TTL);

  return {
    accessToken: jwt.sign(payload, getJwtSecret(), { expiresIn: '15m' }),
    refreshToken: jwt.sign(payload, getJwtSecret(), { expiresIn: '30d' }),
    accessTokenValidUntil,
    refreshTokenValidUntil,
  };
};

const sanitizeUser = (user) => {
  const userData = user.toObject();
  delete userData.password;
  return userData;
};

const createSession = async ({ userId, sessionId, tokens }) => {
  await Session.create({
    _id: sessionId,
    userId,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    accessTokenValidUntil: tokens.accessTokenValidUntil,
    refreshTokenValidUntil: tokens.refreshTokenValidUntil,
  });
};

export const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw createHttpError(409, 'Email in use');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
  });

  return sanitizeUser(user);
};

export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw createHttpError(401, 'Invalid email or password');
  }

  await Session.deleteMany({ userId: user._id.toString() });

  const sessionId = new mongoose.Types.ObjectId();
  const tokens = createTokens({
    userId: user._id.toString(),
    sessionId: sessionId.toString(),
  });

  await createSession({
    userId: user._id.toString(),
    sessionId,
    tokens,
  });

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    refreshTokenValidUntil: tokens.refreshTokenValidUntil,
    sessionId: sessionId.toString(),
  };
};

export const refreshSession = async ({ refreshToken, sessionId }) => {
  if (!refreshToken || !sessionId) {
    throw createHttpError(401, 'Session not found');
  }

  let payload;

  try {
    payload = jwt.verify(refreshToken, getJwtSecret());
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw createHttpError(401, 'Refresh token expired');
    }

    throw createHttpError(401, 'Invalid refresh token');
  }

  const existingSession = await Session.findOne({
    _id: sessionId,
    refreshToken,
  });

  if (!existingSession) {
    throw createHttpError(401, 'Session not found');
  }

  if (existingSession.refreshTokenValidUntil.getTime() <= Date.now()) {
    throw createHttpError(401, 'Refresh token expired');
  }

  const user = await User.findById(payload.userId);

  if (!user) {
    throw createHttpError(401, 'User not found');
  }

  await Session.deleteMany({ userId: user._id.toString() });

  const nextSessionId = new mongoose.Types.ObjectId();
  const tokens = createTokens({
    userId: user._id.toString(),
    sessionId: nextSessionId.toString(),
  });

  await createSession({
    userId: user._id.toString(),
    sessionId: nextSessionId,
    tokens,
  });

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    refreshTokenValidUntil: tokens.refreshTokenValidUntil,
    sessionId: nextSessionId.toString(),
  };
};

export const logoutSession = async ({ refreshToken, sessionId }) => {
  if (!refreshToken || !sessionId) {
    return;
  }

  await Session.findOneAndDelete({
    _id: sessionId,
    refreshToken,
  });
};
