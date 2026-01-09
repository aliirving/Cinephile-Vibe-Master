import { GoogleGenAI, Schema, Type } from "@google/genai";
import { MovieRecommendation, RecommendationResponse, Language, SearchMode } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- SCHEMAS ---

// Reusable parts
const mvpSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    role: { type: Type.STRING },
    reason: { type: Type.STRING },
  },
  required: ["name", "role", "reason"],
};

const vibeMetricsSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    pace: { type: Type.INTEGER, description: "1 (Slow/Meditative) to 10 (Fast/Frenetic)" },
    dialogue: { type: Type.INTEGER, description: "1 (Naturalistic) to 10 (Stylized/Poetic)" },
    screenplay: { type: Type.INTEGER, description: "1 (Experimental) to 10 (Structural/Classic)" },
    cinematography: { type: Type.INTEGER, description: "1 (Raw/Verite) to 10 (Grand/Polished)" },
  },
  required: ["pace", "dialogue", "screenplay", "cinematography"],
};

const criticalMetricsSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    substance: { type: Type.INTEGER, description: "Depth of script 1-10" },
    characters: { type: Type.INTEGER, description: "Complexity 1-10" },
    acting: { type: Type.INTEGER, description: "Performance quality 1-10" },
    direction: { type: Type.INTEGER, description: "Directorial control 1-10" },
    technical: { type: Type.INTEGER, description: "Technical merit 1-10" },
    impact: { type: Type.INTEGER, description: "Cultural longevity 1-10" },
  },
  required: ["substance", "characters", "acting", "direction", "technical", "impact"],
};

// 1. Recommendation Schema (Array of movies)
const recommendationListSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "Original International Title" },
      year: { type: Type.STRING },
      director: { type: Type.STRING },
      cast: { type: Type.ARRAY, items: { type: Type.STRING } },
      connection: { type: Type.STRING, description: "Roger Ebert style poetic commentary connecting to the user prompt." },
      deal_breaker: { type: Type.STRING, description: "A warning about the film (e.g., slow pace, disturbing content)." },
      mvp: mvpSchema,
      metrics: vibeMetricsSchema,
      critical_metrics: criticalMetricsSchema,
      media_type: { type: Type.STRING, enum: ["movie", "tv"], description: "Is this a movie or a TV series?" },
    },
    required: ["title", "year", "director", "cast", "connection", "deal_breaker", "mvp", "metrics", "critical_metrics", "media_type"],
  },
};

// 2. Comparison Schema
const comparisonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    movieA: { type: Type.STRING },
    movieB: { type: Type.STRING },
    verdict: { type: Type.STRING, description: "A final summary of who wins and why." },
    metrics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          question: { type: Type.STRING, description: "Short question like 'Better Acting?'" },
          winner: { type: Type.STRING, enum: ["A", "B", "Tie"] },
          value: { type: Type.INTEGER, description: "Intensity of the win 1-10" },
        },
        required: ["category", "question", "winner", "value"],
      },
    },
  },
  required: ["movieA", "movieB", "verdict", "metrics"],
};

// Main Function
export const getRecommendations = async (
  query: string,
  language: Language,
  excludeList: string[],
  mode: SearchMode
): Promise<RecommendationResponse> => {
  
  // Construct System Persona
  const systemInstruction = `
    You are 'Cinephile Vibe Master'. You are a digital fusion of Roger Ebert (poetic, human-centric, critical) and a Data Scientist (analytical, precise).
    
    CORE RULES:
    1. Titles must ALWAYS be in their original International/English format. Never translate titles (e.g., use 'The Godfather', not 'Baba').
    2. Output Language for descriptions/commentary: ${language === 'tr' ? 'Turkish (Türkçe)' : 'English'}.
    3. Be critical. Do not inflate scores. 7/10 is a good movie. 10/10 is a once-in-a-decade masterpiece.
    4. Focus on the VIBE (Atmosphere, Soul, DNA) rather than just genre tags.
    5. Avoid movies in this list: ${excludeList.join(', ')}.
    6. Ensure the MVP is a specific person (Cinematographer, Editor, Composer, Actor) with their name and role.
  `;

  let prompt = "";
  let targetSchema = recommendationListSchema;
  let responseKey = "recommendations";

  switch (mode) {
    case 'movie':
      prompt = `Analyze the cinematic DNA of the film "${query}". Recommend 5 movies that share the exact same atmospheric 'vibe', emotional weight, and stylistic approach. Explain the connection poetically.`;
      break;
    case 'series':
      prompt = `Analyze the TV Series "${query}". Recommend 5 TV Series or Movies that feel exactly the same.`;
      break;
    case 'actor':
      prompt = `Analyze the actor "${query}". Recommend 5 films that showcase their most transformative performances and range. Focus on acting nuances.`;
      break;
    case 'director':
      prompt = `Analyze the director "${query}". Recommend 5 films that exemplify their unique auteur style (visuals, recurring themes).`;
      break;
    case 'mvp':
      prompt = `The user is interested in the work of "${query}" (Cinematographer, Composer, Editor, etc.). Recommend 5 films where this person's contribution was the primary reason for the film's success.`;
      break;
    case 'abstract':
      prompt = `The user feels: "${query}". Recommend 5 movies that perfectly capture this specific abstract mood, atmosphere, or concept.`;
      break;
    case 'lyrics':
      prompt = `Analyze these song lyrics/vibes: "${query}". Recommend 5 movies that feel like this song.`;
      break;
    case 'import':
      prompt = `The user has imported their favorites: \n${query}\n. Analyze their taste profile (Auteur-driven? Horror? Slow cinema?). Recommend 5 DEEP CUTS (hidden gems) that they likely haven't seen but will love based on this data.`;
      break;
    case 'analysis':
      prompt = `Perform a deep-dive audit of the single film "${query}". Return a list containing ONLY this one specific movie with highly detailed metrics.`;
      targetSchema = recommendationListSchema; 
      break;
    case 'series_analysis':
      prompt = `Perform a deep-dive audit of the single TV Series "${query}". Return a list containing ONLY this one specific series with highly detailed metrics. Discuss character arcs, season consistency, and showrunning in the connection/analysis.`;
      targetSchema = recommendationListSchema; 
      break;
    case 'comparison':
      prompt = `Compare these two films: "${query}". Analyze them across 5 axes: Pace, Atmosphere, Acting, Direction, Screenplay. Determine which dominates in each category.`;
      targetSchema = comparisonSchema;
      responseKey = "comparison";
      break;
    default:
      prompt = `Recommend 5 movies based on "${query}".`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: targetSchema,
        temperature: 0.7,
      },
    });

    const jsonText = response.text || "{}";
    const parsedData = JSON.parse(jsonText);

    if (mode === 'comparison') {
        return {
            recommendations: [],
            comparison: parsedData as any
        };
    } else {
        // Ensure it's an array
        const recs = Array.isArray(parsedData) ? parsedData : [];
        return {
            recommendations: recs,
            comparison: null
        };
    }

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate recommendations.");
  }
};