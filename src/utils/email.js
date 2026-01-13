const nodemailer = require("nodemailer");

// Configure SMTP transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "shopenex0@gmail.com",
    pass: "nguc iurk qxqn bhox",
  },
});

// Function to send order confirmation email
const sendOrderEmail = async (toEmail, orderDetails) => {
  try {
    const mailOptions = {
      from: "your-email@gmail.com",
      to: toEmail,
      subject: "ShopNex Order Confirmation",
      html: `
        <h2>Thank you for your order!</h2>
        <p>Your order has been confirmed. Here are the details:</p>
        <pre>${JSON.stringify(orderDetails, null, 2)}</pre>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: " + info.response);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};

module.exports = { sendOrderEmail };
