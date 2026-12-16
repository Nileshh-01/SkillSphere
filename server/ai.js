import "dotenv/config";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({});

const suggestionSchema = {
  type: Type.OBJECT,
  properties: {
    suggestions: {
      type: Type.ARRAY,
      description: "3 to 4 recommended next skills to learn in this field.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description:
              "Concise, standard skill or tool name (e.g. 'React Query', 'Indexing & Query Plans').",
          },
          tier: {
            type: Type.STRING,
            enum: ["foundation", "core", "advanced"],
            description:
              "Progression stage relative to the user's current skills.",
          },
          reason: {
            type: Type.STRING,
            description:
              "One crisp sentence explaining why this is the logical next step.",
          },
        },
        required: ["name", "tier", "reason"],
      },
    },
  },
  required: ["suggestions"],
};

export async function suggestNextSkills({ systemName, systemGoal, fieldName, siblingFields = [], existingSkills = [],}) {

  const formattedSkills = existingSkills.length > 0 ? existingSkills.map((s) => `${s.name} (${s.practice_count ?? 0} practice sessions)`).join(", "): "None yet";
    const formattedSiblings = siblingFields.length > 0 ? siblingFields.join(", ") : "None";

  const prompt = `You are a senior skill-roadmap advisor for an app called SkillSphere.
    Suggest 3 concrete next skills for the user to learn inside the "${fieldName}" planet.

    Context:
    - Solar System (Domain): ${systemName}
    - User's Goal: ${systemGoal || "General mastery in this domain"}
    - Target Planet (Field): ${fieldName}
    - Other Planets in this System (do NOT suggest skills that belong here instead): ${formattedSiblings}
    - Existing Skills on "${fieldName}": ${formattedSkills}

    Rules:
    - Build logically on the skills with higher practice counts, or provide strong starting fundamentals if none exist yet.
    - Do NOT repeat any skill already listed under Existing Skills.
    - Keep skill names short (1–2 words) and actionable so they fit cleanly as moon labels.
    - Keep each reason to one concise sentence (10 or less words preferred) tailored to the user's goal.
    `.trim();

  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen", 
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: suggestionSchema,
      temperature: 0.4,
    },
  });

  const parsed = JSON.parse(response.text);
  return parsed.suggestions || [];
}