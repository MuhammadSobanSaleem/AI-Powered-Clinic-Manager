const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Symptom checker
const checkSymptoms = async ({ symptoms, age, gender, history }) => {
  try {
    const prompt = `
      You are a medical AI assistant helping a doctor.
      Patient Details:
      - Age: ${age}
      - Gender: ${gender}
      - Symptoms: ${symptoms.join(", ")}
      - Medical History: ${history || "None provided"}

      Respond in the following JSON format only, no extra text:
      {
        "possibleConditions": ["condition1", "condition2"],
        "riskLevel": "low" | "moderate" | "high",
        "suggestedTests": ["test1", "test2"],
        "summary": "brief summary"
      }
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleaned = text.replace(/```json|```/g, "").trim();
    return { success: true, data: JSON.parse(cleaned) };
  } catch (error) {
    console.error("AI symptom check failed:", error.message);
    return { success: false, data: null };
  }
};

// Prescription explanation
const explainPrescription = async ({ medicines, diagnosis, notes }) => {
  try {
    const medicineList = medicines
      .map((m) => `${m.name} - ${m.dosage}, ${m.frequency} for ${m.duration}`)
      .join("\n");

    const prompt = `
      You are a medical AI assistant explaining a prescription to a patient in simple language.
      Diagnosis: ${diagnosis || "Not specified"}
      Medicines:
      ${medicineList}
      Doctor Notes: ${notes || "None"}

      Respond in the following JSON format only, no extra text:
      {
        "explanation": "simple explanation of the prescription",
        "lifestyleRecommendations": ["tip1", "tip2"],
        "preventiveAdvice": ["advice1", "advice2"]
      }
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleaned = text.replace(/```json|```/g, "").trim();
    return { success: true, data: JSON.parse(cleaned) };
  } catch (error) {
    console.error("AI prescription explanation failed:", error.message);
    return { success: false, data: null };
  }
};

// Risk flagging
const flagRisks = async ({ symptoms, history }) => {
  try {
    const prompt = `
      You are a medical AI assistant analyzing patient risk patterns.
      Symptoms: ${symptoms.join(", ")}
      Medical History: ${history || "None provided"}

      Respond in the following JSON format only, no extra text:
      {
        "riskFlags": ["flag1", "flag2"],
        "riskLevel": "low" | "moderate" | "high",
        "recommendation": "brief recommendation"
      }
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleaned = text.replace(/```json|```/g, "").trim();
    return { success: true, data: JSON.parse(cleaned) };
  } catch (error) {
    console.error("AI risk flagging failed:", error.message);
    return { success: false, data: null };
  }
};

module.exports = { checkSymptoms, explainPrescription, flagRisks };