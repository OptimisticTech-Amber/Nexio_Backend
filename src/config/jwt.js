import jwt from "jsonwebtoken";

// what is JWT? 
//“JWT stands for JSON Web Token. It is used for authentication. After login, the server generates a token and sends it to the client. The client includes this token in the request headers for future requests, allowing the server to verify the user without storing session data.

export const generateAccessToken = (userId) => {
  return jwt.sign({userId},process.env.JWT_SECRET, {expiresIn: "15m"});
}

export const generateRefreshToken = (userId) => {
    return jwt.sign({userId},process.env.JWT_SECRET, {expiresIn: "7d"}); 
}