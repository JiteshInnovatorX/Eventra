
const React = require("react");
const OtpEmail = require("../emails/OtpEmail");

async function sendOtpEmail({ to, name, otp, utype }) {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
        throw new Error("RESEND_API_KEY is missing in server environment.");
    }

    const fromEmail =
        process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

    // Load Resend and React Email renderer in CommonJS backend
    const { Resend } = await import("resend");
    const { render } = await import("@react-email/render");

    const resend = new Resend(apiKey);

    const roleLabel = utype === "vendor" ? "Vendor" : "Citizen";
    const safeName = name ? String(name).trim() : "there";

    // Create the React Email component
    const emailElement = React.createElement(OtpEmail, {
        name: safeName,
        otp: String(otp),
        utype: roleLabel
    });

    // Convert React Email component into HTML
    const html = await render(emailElement);

    // Send email through Resend HTTPS API
    const { data, error } = await resend.emails.send({
        from: `Eventra <${fromEmail}>`,
        to: [to],
        subject: "Eventra Email Verification Code (OTP)",
        html,
        text: `Hello ${safeName}, your Eventra email verification OTP is ${otp}. It expires in 10 minutes. Do not share this code with anyone.`
    });

    if (error) {
        console.error("Resend email error:", error.message);
        throw new Error("Unable to send verification email. Please try again.");
    }

    console.log("Eventra OTP email sent successfully:", data?.id);

    return data;
}

module.exports = { sendOtpEmail };
