var ai = require("./configGemini");

async function readAadhaar(imageBuffer, mimeType)
{
    let prompt =
        "Read the text from this Aadhaar card image. " +
        "Extract the information and return STRICTLY valid JSON. " +
        "Do not add markdown or any explanation. " +
        "Use exactly these keys: " +
        "aadhaar_number, name, dob, gender, address, city. " +
        "If any value is not visible or cannot be determined, return an empty string for that field.";

    let imageBase64 =
        imageBuffer.toString("base64");

    let result = await ai.models.generateContent({
        model: "gemini-3.8-flash",

        contents: [{text: prompt},
            {inlineData: {mimeType: mimeType,data: imageBase64}}
        ]
    });

    console.log("Gemini Response:");
    console.log(result.text);

    let cleaned =result.text.replace(/```json|```/g, "").trim();

    let jsonData =
        JSON.parse(cleaned);

    return jsonData;
}

module.exports = readAadhaar;