
const React = require("react");
const OtpEmail = require("../emails/OtpEmail");

async function sendOtpEmail({ to, name, otp, utype }) {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    const senderName = process.env.BREVO_SENDER_NAME || "Eventra";

    if (!apiKey || !senderEmail) {
        throw new Error("Brevo email configuration is missing.");
    }

    const { render } = await import("@react-email/render");

    const safeName = name ? String(name).trim() : "there";
    const roleLabel = utype === "vendor" ? "Vendor" : "Citizen";

    const emailElement = React.createElement(OtpEmail, {
        name: safeName,
        otp: String(otp),
        utype: roleLabel
    });

    const html = await render(emailElement);

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "accept": "application/json",
            "api-key": apiKey,
            "content-type": "application/json"
        },
        body: JSON.stringify({
            sender: {
                name: senderName,
                email: senderEmail
            },
            to: [{ email: to, name: safeName }],
            subject: "Eventra Email Verification Code (OTP)",
            htmlContent: html,
            textContent: `Hello ${safeName}, your Eventra email verification OTP is ${otp}. It expires in 10 minutes. Do not share this code with anyone.`
        })
    });

    const result = await response.json();

    if (!response.ok) {
        console.error("Brevo email error:", result);
        throw new Error("Unable to send verification email. Please try again.");
    }

    console.log("Eventra OTP email sent successfully:", result.messageId);

    return result;
}

module.exports = { sendOtpEmail };
