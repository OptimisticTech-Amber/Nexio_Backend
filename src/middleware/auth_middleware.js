import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Safely extract userId - handle both string and object cases
    const userId =
      typeof decoded.userId === "string" ? decoded.userId : decoded.userId?.id;
    if (!userId) throw new Error("Invalid token format");
    req.user = { id: userId };
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
};
