const crypto = require("crypto");

function getAdminSecret() {
  const secret = process.env.ADMIN_SECRET;

  if (!secret) {
    throw new Error("ADMIN_SECRET is not set in the environment.");
  }

  return secret;
}

function createAdminToken(username) {
  const payload = Buffer.from(
    JSON.stringify({
      username,
      exp: Date.now() + 1000 * 60 * 60 * 12
    })
  ).toString("base64url");

  const signature = crypto.createHmac("sha256", getAdminSecret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function verifyAdminToken(token) {
  if (!token || !token.includes(".")) {
    return null;
  }

  const [payload, signature] = token.split(".");
  const expectedSignature = crypto.createHmac("sha256", getAdminSecret()).update(payload).digest("base64url");

  if (signature !== expectedSignature) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));

    if (!parsed.exp || parsed.exp < Date.now()) {
      return null;
    }

    return parsed;
  } catch (_error) {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const authHeader = req.header("authorization");
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const admin = verifyAdminToken(token);

  if (!admin) {
    return res.status(401).json({ message: "Unauthorized." });
  }

  req.admin = admin;
  next();
}

module.exports = {
  createAdminToken,
  requireAdmin
};
