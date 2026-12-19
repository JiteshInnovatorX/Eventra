
var ai = require("./configGemini");

async function readAadhaar(imageBuffer, mimeType) {
    const prompt =
        "Extract the visible information from this Aadhaar card image. " +
        "Do not guess or infer missing information. " +
        "If a value is not clearly visible, return an empty string.";

    const imageBase64 = imageBuffer.toString("base64");

    const result = await ai.models.generateContent({
        model: "gemini-3.8-flash",

        contents: [
            { text: prompt },
            {
                inlineData: {
                    mimeType: mimeType,
                    data: imageBase64
                }
            }
        ],

        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: "OBJECT",
                properties: {
                    aadhaar_number: { type: "STRING" },
                    name: { type: "STRING" },
                    dob: { type: "STRING" },
                    gender: { type: "STRING" },
                    address: { type: "STRING" },
                    city: { type: "STRING" }
                },
                required: [
                    "aadhaar_number",
                    "name",
                    "dob",
                    "gender",
                    "address",
                    "city"
                ]
            }
        }
    });

    const jsonData = JSON.parse(result.text);

    return jsonData;
}

module.exports = readAadhaar;
