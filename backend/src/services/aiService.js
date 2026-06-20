const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateFullItinerary = async ({
  destination,
  numberOfDays,
  budget,
  interests,
}) => {
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
  });

  const prompt = `
Generate a travel plan for:

Destination: ${destination}
Days: ${numberOfDays}
Budget: ${budget}
Interests: ${interests?.join(", ")}

Return ONLY valid JSON in this format:

{
  "itinerary": [
    {
      "dayNumber": 1,
      "title": "Day title",
      "theme": "Theme",
      "activities": [
        {
          "time": "09:00 AM",
          "title": "Activity",
          "description": "Description",
          "location": "Location",
          "estimatedCost": "$20",
          "type": "culture"
        }
      ],
      "notes": "Notes"
    }
  ],
  "budgetEstimate": {
    "flights": "$400",
    "accommodation": "$300",
    "food": "$150",
    "activities": "$100",
    "transport": "$50",
    "miscellaneous": "$50",
    "total": "$1050",
    "currency": "USD",
    "notes": "Estimated budget"
  },
  "hotels": [
    {
      "name": "Hotel Name",
      "category": "budget",
      "priceRange": "$40-$60",
      "rating": 4.2,
      "highlights": ["WiFi"],
      "location": "City",
      "bookingTip": "Book early"
    }
  ],
  "packingList": ["Passport", "Phone Charger"]
}
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  const cleanText = text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleanText);
};

const regenerateDay = async ({
  destination,
  dayNumber,
  interests,
}) => {
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
  });

  const prompt = `
Generate a new itinerary for:

Destination: ${destination}
Day: ${dayNumber}
Interests: ${interests?.join(", ")}

Return ONLY valid JSON:

{
  "dayNumber": ${dayNumber},
  "title": "Day Title",
  "theme": "Theme",
  "activities": [
    {
      "time": "10:00 AM",
      "title": "Activity",
      "description": "Description",
      "location": "${destination}",
      "estimatedCost": "$20",
      "type": "nature"
    }
  ],
  "notes": "Regenerated day"
}
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  const cleanText = text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleanText);
};

module.exports = {
  generateFullItinerary,
  regenerateDay,
};