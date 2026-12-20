import "dotenv/config";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({});

// first model that responds cleanly within TIMEOUT_MS wins.
const MODELS = [
  {
    id: "gemini-4-hydrogen",
    extraConfig: { thinkingConfig: { thinkingLevel: "minimal" } },
  },
  {
    id: "gemini-3.5-flash",
    extraConfig: { thinkingConfig: { thinkingLevel: "minimal" } },
  },
  {
    id: "gemini-3.5-flash-lite",
    extraConfig: { thinkingConfig: { thinkingBudget: 0 } },
  },
];

const TIMEOUT_MS = 12_000;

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
              "One crisp sentence explaining why this is the logical next step, under 10 words.",
          },
        },
        required: ["name", "tier", "reason"],
      },
    },
  },
  required: ["suggestions"],
};

const isRetryableError = (err) => {
  const status = err?.status || err?.statusCode;
  const msg = String(err?.message || "").toLowerCase();
  return (
    err?.name === "TimeoutError" ||
    err?.name === "AbortError" ||
    status === 429 ||
    status === 500 ||
    status === 503 ||
    status === 504 ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("unavailable") ||
    msg.includes("resource_exhausted") ||
    msg.includes("timed out")
  );
};

async function generateSuggestionsWithFallback(prompt) {
  let lastError;

  for (const { id: model, extraConfig = {} } of MODELS) {
    const controller = new AbortController();
    let timer;

    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        const err = new Error(`Model "${model}" timed out after ${TIMEOUT_MS}ms`);
        err.name = "TimeoutError";
        reject(err);
      }, TIMEOUT_MS);
    });

    const baseConfig = {
      abortSignal: controller.signal,
      responseMimeType: "application/json",
      responseSchema: suggestionSchema,
      temperature: 0.4,
    };

    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model,
          contents: prompt,
          config: { ...baseConfig, ...extraConfig },
        }),
        timeoutPromise,
      ]);

      const parsed = JSON.parse(response.text || "{}");
      if (!Array.isArray(parsed.suggestions) || parsed.suggestions.length === 0) {
        throw new Error(`Model "${model}" returned empty suggestions`);
      }

      return parsed.suggestions;
    } catch (err) {
      // If a model doesn't support thinkingLevel/thinkingBudget retry it once without thinkingConfig
      if (
        (err?.status === 400 || err?.statusCode === 400) &&
        extraConfig.thinkingConfig &&
        String(err?.message || "").toLowerCase().includes("thinking")
      ) {
        console.warn(`Model "${model}" rejected thinkingConfig, retrying without it...`);
        try {
          const response = await Promise.race([
            ai.models.generateContent({
              model,
              contents: prompt,
              config: baseConfig,
            }),
            timeoutPromise,
          ]);
          const parsed = JSON.parse(response.text || "{}");
          if (Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0) {
            return parsed.suggestions;
          }
        } catch (retryErr) {
          err = retryErr;
        }
      }

      lastError = err;
      const shouldFallback =
        isRetryableError(err) ||
        err instanceof SyntaxError ||
        err?.message?.includes("empty suggestions");

      if (!shouldFallback) throw err;

      console.warn(
        `Model "${model}" failed (${err.status || err.name}: ${err.message}). Trying next...`
      );
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError || new Error("All AI models failed.");
}

export async function suggestNextSkills({
  systemName,
  systemGoal,
  fieldName,
  siblingFields = [],
  existingSkills = [],
}) {
  const formattedSkills =
    existingSkills.length > 0
      ? existingSkills
          .map((s) => `${s.name} (${s.practice_count ?? 0} practice sessions)`)
          .join(", ")
      : "None yet";
  const formattedSiblings =
    siblingFields.length > 0 ? siblingFields.join(", ") : "None";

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
  - Do NOT give vague skills ever, like learn fundamentals. If no existing skills are present, read the field name and suggest skills.
  - Do NOT repeat any skill already listed under Existing Skills.
  - Keep skill names short (1–2 words) and actionable so they fit cleanly as moon labels.
  - Keep each reason to one concise sentence (10 or less words) tailored to the user's goal.`.trim();

  return generateSuggestionsWithFallback(prompt);
}