const cookieBaseOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
};

export const setSessionCookies = (res, { refreshToken, sessionId, expiresAt }) => {
  const cookieOptions = {
    ...cookieBaseOptions,
    expires: expiresAt,
  };

  res.cookie('refreshToken', refreshToken, cookieOptions);
  res.cookie('sessionId', sessionId, cookieOptions);
};

export const clearSessionCookies = (res) => {
  res.clearCookie('refreshToken', cookieBaseOptions);
  res.clearCookie('sessionId', cookieBaseOptions);
};
