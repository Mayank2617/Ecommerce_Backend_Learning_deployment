const nodemailer = require('nodemailer');
const env = require('../config/env');

const transporter = nodemailer.createTransport({
  host: '192.178.211.108',
  port: 587,
  secure: false,
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASSWORD,
  },
  tls: {
    servername: 'smtp.gmail.com', 
  }
});

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: `"ShopEase Ecommerce" <${env.EMAIL_USER}>`,
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};

const sendOtpEmail = async (email, otp) => {
  await sendEmail({
    to: email,
    subject: 'Your OTP Code - ShopEase',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #1976d2;">OTP Verification</h2>
        <p>Your one-time password (OTP) is:</p>
        <div style="background: #f5f5f5; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${otp}</span>
        </div>
        <p>This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="color: #999; font-size: 12px;">If you did not request this OTP, please ignore this email.</p>
      </div>
    `,
  });
};

const sendOrderStatusEmail = async (email, orderId, status) => {
  const statusMessages = {
    confirmed: 'Your order has been confirmed and is being processed.',
    shipped: 'Your order has been shipped and is on its way!',
    out_for_delivery: 'Your order is out for delivery. It will arrive soon!',
    delivered: 'Your order has been delivered. Thank you for shopping with us!',
    cancelled: 'Your order has been cancelled.',
  };

  const message = statusMessages[status] || `Your order status has been updated to: ${status}`;

  await sendEmail({
    to: email,
    subject: `Order #${orderId} - ${status.replace(/_/g, ' ').toUpperCase()} - ShopEase`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #1976d2;">Order Update</h2>
        <p>Hello,</p>
        <p>${message}</p>
        <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Order ID:</strong> #${orderId}</p>
          <p><strong>Status:</strong> ${status.replace(/_/g, ' ').toUpperCase()}</p>
        </div>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="color: #999; font-size: 12px;">ShopEase Ecommerce</p>
      </div>
    `,
  });
};

module.exports = { sendEmail, sendOtpEmail, sendOrderStatusEmail };
