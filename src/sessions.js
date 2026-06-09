// In-memory session store (per WhatsApp number)
// Each session tracks: cart, awaiting state, pending item
const sessions = new Map();

function getSession(phone) {
  if (!sessions.has(phone)) {
    sessions.set(phone, {
      cart: [],
      awaitQty: false,
      awaitOrd: false,
      pendItem: null,
      bookingStep: null,
      bookingData: {},
      complaintStep: null,
      complaintData: {},
      lastActivity: Date.now()
    });
  }
  const session = sessions.get(phone);
  session.lastActivity = Date.now();
  return session;
}

function clearSession(phone) {
  sessions.delete(phone);
}

// Clean up sessions older than 24 hours
function cleanupSessions() {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const [phone, session] of sessions.entries()) {
    if (session.lastActivity < cutoff) {
      sessions.delete(phone);
    }
  }
}

setInterval(cleanupSessions, 60 * 60 * 1000); // run every hour

module.exports = { getSession, clearSession };
