const crypto = require("crypto");
const UserColRef = require("../models/ModelUsers");

async function seedAdmin() {
    const adminEmail = process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.toLowerCase().trim() : "";
    const adminPassword = process.env.ADMIN_PASSWORD || "";
    const adminName = process.env.ADMIN_NAME || "Eventra Admin";

    if (!adminEmail || !adminPassword) {
        return;
    }

    try {
        const existing = await UserColRef.findOne({ emailid: adminEmail });
        if (!existing) {
            const hashedPassword = crypto.createHash("md5").update(adminPassword).digest("hex");
            await UserColRef.create({
                utype: "admin",
                name: adminName,
                emailid: adminEmail,
                pwd: hashedPassword,
                isEmailVerified: true,
                isActive: true
            });
            console.log(`Admin account initialized for ${adminEmail}`);
        } else if (existing.utype !== "admin") {
            console.warn(`ADMIN_EMAIL (${adminEmail}) already exists with role '${existing.utype}'. Skipping admin seed.`);
        }
    } catch (err) {
        console.error("Admin seed failed:", err.message);
    }
}

module.exports = { seedAdmin };
