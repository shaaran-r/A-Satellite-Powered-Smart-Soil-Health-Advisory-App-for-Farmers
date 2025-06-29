import dotenv from 'dotenv';
dotenv.config();
const Weather_apikey = process.env.API_KEY;
const gemini_apikey = process.env.GEMINI_KEY;
import { GoogleGenerativeAI } from '@google/generative-ai';
const genAI = new GoogleGenerativeAI(gemini_apikey);
//console.log('Gemini key:', process.env.GEMINI_API_KEY);
import prompt from './prompt.js';

export default async function weatherhandler(req, res) {
  const { lat, lon, ndvi, ndwi, bsi } = req.body;
  console.log('Received coordinates:', { lat, lon });
  if (!lat || !lon) {
    return res.status(400).json({ error: 'Latitude and longitude are required' });
  }

  try {
    const response = await fetch(
      `https://weather.googleapis.com/v1/forecast/days:lookup?key=${Weather_apikey}&location.latitude=${lat}&location.longitude=${lon}&days=5`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch weather data');
    }
    const data = await response.json();

    const aiInput = {
      forecastDays: data.forecastDays,
      timeZone: data.timeZone
    };

    const systemPrompt = prompt;
    const scores= `Use this scores to give contextual answer NDVI: ${ndvi}, NDWI: ${ndwi}, BSI: ${bsi}`;
    const userMessage = `5-day weather forecast data: ${JSON.stringify(aiInput)}`;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent({
    contents: [
        {
        role: "user",
        parts: [{ text: `${systemPrompt}\n\n${scores}\n\n${userMessage}` }]
        }
    ]
});
    const aiText = result.response.candidates?.[0]?.content?.parts?.[0]?.text || "";
    let aiJson;
    try {
      aiJson = JSON.parse(aiText);
    } catch (e) {
      aiJson = { detailedForecast: aiText, insight: "No insight available." };
    }
    console.log('AI Response:', aiJson);
    res.status(200).json({ forecast: aiInput, ...aiJson });
  } catch (error) {
    console.error('Error fetching weather data or AI analysis:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}