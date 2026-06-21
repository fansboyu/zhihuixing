async function requireLogin(page) {
  const user = await getApp().ensureLogin({ silent: true });
  if (user) return user;

  const sheet = page.selectComponent && page.selectComponent("#loginSheet");
  if (sheet) sheet.open();
  return null;
}

module.exports = {
  requireLogin
};
