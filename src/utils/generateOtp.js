export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const generatePasswordResetToken = () => {
  return Math.random().toString(36).substr(2) + Date.now().toString(36);
}