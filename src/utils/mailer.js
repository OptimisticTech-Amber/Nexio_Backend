import nodemailer from "nodemailer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const sendOTPEmail = async (email, code) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Nexio" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your Nexio OTP Code",
    html: `
  <div style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,sans-serif;">
    <table align="center" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">
      
      <!-- Header -->
      <tr>
        <td style="background:#ff7aa2;padding:20px;text-align:center;">
          <img src="cid:nexioLogo" alt="Nexio Logo" style="width:140px;margin-bottom:10px;" />
          <h1 style="color:#ffffff;margin:0;font-size:24px;">Nexio</h1>
          <p style="color:#ffe3ec;margin:5px 0 0;">Collaborative Workspace</p>
        </td>
      </tr>

      <!-- Body -->
      <tr>
        <td style="padding:30px;text-align:center;">
          <h2 style="color:#333;margin-bottom:10px;">Verify Your Email</h2>
          <p style="color:#555;font-size:14px;margin-bottom:25px;">
            Use the OTP below to complete your verification. This code is valid for a short time.
          </p>

          <!-- OTP Box -->
          <div style="display:inline-block;padding:15px 30px;background:#f1f3f5;border-radius:10px;font-size:28px;font-weight:bold;letter-spacing:5px;color:#ff4d6d;">
            ${code}
          </div>

          <p style="margin-top:25px;color:#777;font-size:12px;">
            If you didn’t request this, you can safely ignore this email.
          </p>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td style="background:#fafafa;padding:15px;text-align:center;font-size:12px;color:#999;">
          © ${new Date().getFullYear()} Nexio. All rights reserved.
        </td>
      </tr>

    </table>
  </div>
  `,
    attachments: [
      {
        filename: "nexio.png",
        path: path.join(__dirname, "../public/N.png"), // your uploaded image path
        cid: "nexioLogo", // same cid used in img src
      },
    ],
  });
};

export const sendPasswordResetEmail = async (email, token) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Nexio" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Password Reset Request",
    html: `
  <div style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,sans-serif;">
    <table align="center" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">
      
      <!-- Header -->
      <tr>
        <td style="background:#ff7aa2;padding:20px;text-align:center;">
          <img src="cid:nexioLogo" alt="Nexio Logo" style="width:140px;margin-bottom:10px;" />
          <h1 style="color:#ffffff;margin:0;font-size:24px;">Nexio</h1>
          <p style="color:#ffe3ec;margin:5px 0 0;">Collaborative Workspace</p>
        </td>
      </tr>

      <!-- Body -->
      <tr>
        <td style="padding:30px;text-align:center;">
          <h2 style="color:#333;margin-bottom:10px;">Reset Your Password</h2>
          <p style="color:#555;font-size:14px;margin-bottom:25px;">
            We received a request to reset your password. Use the code below to complete your reset. This code is valid for 10 minutes.
          </p>

          <!-- Reset Token Box -->
          <div style="display:inline-block;padding:15px 30px;background:#f1f3f5;border-radius:10px;font-size:20px;font-weight:bold;letter-spacing:2px;color:#ff4d6d;font-family:monospace;">
            ${token}
          </div>

          <p style="margin-top:25px;color:#777;font-size:12px;">
            If you didn't request this, you can safely ignore this email. Your password will remain unchanged.
          </p>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td style="background:#fafafa;padding:15px;text-align:center;font-size:12px;color:#999;">
          © ${new Date().getFullYear()} Nexio. All rights reserved.
        </td>
      </tr>

    </table>
  </div>
  `,
    attachments: [
      {
        filename: "nexio.png",
        path: path.join(__dirname, "../public/N.png"), // your uploaded image path
        cid: "nexioLogo", // same cid used in img src
      },
    ],
  });
};

export const inviteMemberEmail = async (email, inviteLink) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Nexio" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your Nexio OTP Code",
    html: `
  <div style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,sans-serif;">
    <table align="center" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">
      
      <!-- Header -->
      <tr>
        <td style="background:#ff7aa2;padding:20px;text-align:center;">
          <img src="cid:nexioLogo" alt="Nexio Logo" style="width:140px;margin-bottom:10px;" />
          <h1 style="color:#ffffff;margin:0;font-size:24px;">Nexio</h1>
          <p style="color:#ffe3ec;margin:5px 0 0;">Collaborative Workspace</p>
        </td>
      </tr>

      <!-- Body -->
      <tr>
        <td style="padding:30px;text-align:center;">
          <h2 style="color:#333;margin-bottom:10px;">Verify Your Email</h2>
          <p style="color:#555;font-size:14px;margin-bottom:25px;">
            Use the Button  below to be a member of the workspace. This link is valid for a short time.
          </p>

          <!-- Invite Link Button -->
          <a href="${inviteLink}" style="display:inline-block;padding:15px 30px;background:#ff4d6d;border-radius:10px;font-size:16px;font-weight:bold;letter-spacing:1px;color:#ffffff;text-decoration:none;cursor:pointer;">
            Accept Invitation
          </a>

          <p style="margin-top:25px;color:#777;font-size:12px;">
            If you didn’t request this, you can safely ignore this email.
          </p>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td style="background:#fafafa;padding:15px;text-align:center;font-size:12px;color:#999;">
          © ${new Date().getFullYear()} Nexio. All rights reserved.
        </td>
      </tr>

    </table>
  </div>
  `,
    attachments: [
      {
        filename: "nexio.png",
        path: path.join(__dirname, "../public/N.png"), // your uploaded image path
        cid: "nexioLogo", // same cid used in img src
      },
    ],
  });
};
