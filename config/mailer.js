const nodemailer = require("nodemailer");

function getTransporter() {
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (!emailUser || !emailPass) {
        throw new Error("Email service is not configured. Set EMAIL_USER and EMAIL_PASS in server .env.");
    }

    if (process.env.EMAIL_HOST) {
        return nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: Number(process.env.EMAIL_PORT || 587),
            secure: process.env.EMAIL_SECURE === "true",
            auth: {
                user: emailUser,
                pass: emailPass
            }
        });
    }

    return nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || "gmail",
        auth: {
            user: emailUser,
            pass: emailPass
        }
    });
}

async function sendOtpEmail({ to, name, otp, utype }) {
    const transporter = getTransporter();
    const roleLabel = utype === "vendor" ? "Vendor" : "Citizen";
    const safeName = name ? String(name).trim() : "there";

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #faf8ff; border-radius: 14px; border: 1px solid #e7e1f5;">
            <div style="text-align: center; margin-bottom: 20px;">
                <span style="display: inline-block; padding: 6px 14px; background: #ede5ff; color: #5b21b6; border-radius: 999px; font-size: 12px; font-weight: 700; letter-spacing: 0.6px;">
                    EVENTRA VERIFICATION
                </span>
                <h2 style="margin: 14px 0 6px; color: #1e1633;">Verify Your Email Address</h2>
                <p style="margin: 0; color: #645c7a; font-size: 14px;">
                    ${roleLabel} Account Registration
                </p>
            </div>
            <div style="background: #ffffff; padding: 24px; border-radius: 10px; border: 1px solid #ece7f6;">
                <p style="margin-top: 0; color: #2b2340; font-size: 15px;">Hello ${safeName},</p>
                <p style="color: #534b68; font-size: 14px; line-height: 1.6;">
                    Use the 6-digit verification code below to verify your email address and continue your Eventra ${roleLabel.toLowerCase()} onboarding:
                </p>
                <div style="text-align: center; margin: 24px 0;">
                    <div style="display: inline-block; padding: 14px 28px; background: #5b21b6; color: #ffffff; font-size: 28px; font-weight: 800; letter-spacing: 8px; border-radius: 10px;">
                        ${otp}
                    </div>
                </div>
                <p style="color: #6b6380; font-size: 13px; line-height: 1.5; margin-bottom: 0;">
                    This code expires in <strong>10 minutes</strong>. Do not share this code with anyone. If you did not request this signup, you can safely ignore this email.
                </p>
            </div>
            <p style="text-align: center; color: #8c84a0; font-size: 12px; margin: 18px 0 0;">
                Eventra Event Management Platform
            </p>
        </div>
    `;

    await transporter.sendMail({
        from: `"Eventra" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Eventra Email Verification Code (OTP)",
        text: `Hello ${safeName}, your Eventra email verification OTP is ${otp}. It expires in 10 minutes.`,
        html
    });
}

module.exports = { sendOtpEmail };
