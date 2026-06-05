import {
  loginUser,
  logoutSession,
  refreshSession,
  registerUser,
} from '../services/auth.js';
import { clearSessionCookies, setSessionCookies } from '../utils/sessionCookies.js';

const buildCookieResponse = (res, sessionData) => {
  setSessionCookies(res, {
    refreshToken: sessionData.refreshToken,
    sessionId: sessionData.sessionId,
    expiresAt: sessionData.refreshTokenValidUntil,
  });
};

export const registerController = async (req, res) => {
  const user = await registerUser(req.body);

  res.status(201).json({
    status: 201,
    message: 'Successfully registered a user!',
    data: user,
  });
};

export const loginController = async (req, res) => {
  const sessionData = await loginUser(req.body);
  buildCookieResponse(res, sessionData);

  res.status(200).json({
    status: 200,
    message: 'Successfully logged in an user!',
    data: {
      accessToken: sessionData.accessToken,
    },
  });
};

export const refreshController = async (req, res) => {
  const { refreshToken, sessionId } = req.cookies;
  const sessionData = await refreshSession({ refreshToken, sessionId });
  buildCookieResponse(res, sessionData);

  res.status(200).json({
    status: 200,
    message: 'Successfully refreshed a session!',
    data: {
      accessToken: sessionData.accessToken,
    },
  });
};

export const logoutController = async (req, res) => {
  const { refreshToken, sessionId } = req.cookies;
  await logoutSession({ refreshToken, sessionId });
  clearSessionCookies(res);

  res.status(204).send();
};
