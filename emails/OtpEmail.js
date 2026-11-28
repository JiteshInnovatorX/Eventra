
const React = require("react");
const {
    Html,
    Head,
    Body,
    Container,
    Section,
    Text,
    Heading,
    Hr,
    Preview,
} = require("@react-email/components");

function OtpEmail({ name, otp, utype}) {
    return React.createElement(
        Html,
        null,
        React.createElement(Head),
        React.createElement(
            Preview,
            null,
            "Your Eventra email verification code"
        ),
        React.createElement(
            Body,
            {
                style: {
                    backgroundColor: "#f5f3ff",
                    fontFamily: "Arial, sans-serif",
                    padding: "30px 12px",
                },
            },
            React.createElement(
                Container,
                {
                    style: {
                        backgroundColor: "#ffffff",
                        borderRadius: "16px",
                        padding: "32px",
                        maxWidth: "480px",
                        margin: "0 auto",
                    },
                },
                React.createElement(
                    Heading,
                    {
                        style: {
                            color: "#6d28d9",
                            fontSize: "28px",
                            textAlign: "center",
                        },
                    },
                    "EVENTRA"
                ),
                React.createElement(
                    Heading,
                    {
                        style: {
                            color: "#111827",
                            fontSize: "22px",
                            textAlign: "center",
                        },
                    },
                    "Verify your email address"
                ),
                React.createElement(
                    Text,
                    { style: { color: "#4b5563", fontSize: "15px" } },
                    `Hello ${name || "there"},`
                ),
                React.createElement(
                    Text,
                    { style: { color: "#4b5563", fontSize: "15px" } },
                    "Thank you for joining Eventra. Use the verification code below to complete your registration."
                ),
                React.createElement(
                    Section,
                    {
                        style: {
                            backgroundColor: "#f3e8ff",
                            borderRadius: "12px",
                            padding: "20px",
                            textAlign: "center",
                        },
                    },
                    React.createElement(
                        Text,
                        {
                            style: {
                                color: "#6d28d9",
                                fontSize: "12px",
                                fontWeight: "bold",
                            },
                        },
                        "YOUR VERIFICATION CODE"
                    ),
                    React.createElement(
                        Heading,
                        {
                            style: {
                                color: "#6d28d9",
                                fontSize: "34px",
                                letterSpacing: "8px",
                                margin: "8px 0",
                            },
                        },
                        otp
                    )
                ),
                React.createElement(
                    Text,
                    { style: { color: "#4b5563", fontSize: "14px" } },
                    "This code expires in 10 minutes. Please do not share it with anyone."
                ),
                React.createElement(Hr, {
                    style: { borderColor: "#e5e7eb", margin: "24px 0" },
                }),
                React.createElement(
                    Text,
                    {
                        style: {
                            color: "#9ca3af",
                            fontSize: "12px",
                            textAlign: "center",
                        },
                    },
                    "© Eventra | Secure Event Management"
                )
            )
        )
    );
}

module.exports = OtpEmail;