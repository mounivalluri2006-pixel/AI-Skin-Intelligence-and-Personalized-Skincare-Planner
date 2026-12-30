import { apiRequest } from './api';

export interface RelatedLink {
  label: string;
  url: string;
  description?: string;
}

export interface ChatResponse {
  reply: string;
  suggestions: string[];
  related_links: RelatedLink[];
  category?: string;
}

export interface PromptSuggestion {
  category: string;
  icon: string;
  description: string;
  prompts: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestions?: string[];
  relatedLinks?: RelatedLink[];
  category?: string;
}

// Client-side fallback responses in case backend is offline
const CLIENT_FALLBACK_REPLIES: Record<string, ChatResponse> = {
  gradcam: {
    reply: `### 🔬 AI Computer Vision & Grad-CAM Explainability

Our platform processes 300×300 RGB facial images using deep convolutional layers to detect micro-comedones, erythema, and pigment irregularities.

- **Explainable Heatmaps:** Using Gradient-weighted Class Activation Mapping (Grad-CAM), we compute localized gradient activations.
- **Visual Transparency:** Red/amber zones highlight active areas of concern, while cool cyan/blue areas indicate balanced barrier function.
- **Interactive Slider:** You can adjust the opacity slider in **[AI Skin Analysis](/skin-analysis)** to verify where the AI focused its diagnosis.`,
    suggestions: [
      "What is the 5-factor scoring formula?",
      "How does the allergy safety filter work?",
      "Can I switch demo accounts?"
    ],
    related_links: [
      { label: "Launch AI Skin Analysis", url: "/skin-analysis", description: "Upload face photo" }
    ],
    category: "ai_vision"
  },
  score: {
    reply: `### 📊 5-Factor Skin Health Score Algorithm

Your overall composite score (0–100) is calculated via:

$$\\text{Health Score} = 0.35(C) + 0.20(L) + 0.20(R) + 0.15(S) + 0.10(H)$$

1. **Skin Condition Assessment (35%):** AI lesion and erythema quantification.
2. **Lifestyle & Diet (20%):** Antioxidants, sun exposure, and stress balance.
3. **Routine Consistency (20%):** Adherence streaks in your **[Weekly Planner](/planner)**.
4. **Sleep Restorative Cycle (15%):** Overnight cellular regeneration (7–9 hrs).
5. **Hydration Level (10%):** Daily water intake balance.`,
    suggestions: [
      "How do I boost my routine consistency?",
      "Explain the Grad-CAM heatmaps",
      "Check my health score"
    ],
    related_links: [
      { label: "User Dashboard", url: "/dashboard", description: "View score breakdown" },
      { label: "Weekly Planner", url: "/planner", description: "Track rituals" }
    ],
    category: "scoring"
  },
  allergy: {
    reply: `### 🛡️ Allergy Safety Filter & Formulation Rules

1. **INCI Ingredient Cross-Check:** Every formula in our catalog is scanned against your declared sensitivities in **[My Profile](/profile)**.
2. **Strict Exclusions:** Any cosmetic product containing matching allergens (e.g. Fragrance, Salicylic Acid, Essential Oils) is strictly filtered out.
3. **Active Clashes:** The engine warns against incompatible combinations such as **Retinoids + AHAs/BHAs** in the same session.`,
    suggestions: [
      "Can Retinol and AHAs be used together?",
      "How do I update my allergies in My Profile?",
      "Search safe ingredients"
    ],
    related_links: [
      { label: "Update Profile", url: "/profile" },
      { label: "Browse Ingredients Library", url: "/ingredients" }
    ],
    category: "safety"
  }
};

export async function sendChatMessage(
  message: string,
  history: Array<{ role: string; content: string }> = [],
  userRole?: string
): Promise<ChatResponse> {
  try {
    const res = await apiRequest<ChatResponse>('/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        conversation_history: history,
        user_role: userRole,
        current_page: window.location.pathname,
      }),
    });
    return res;
  } catch (err) {
    console.warn('Backend chat service unreachable, using intelligent client fallback:', err);
    
    // Client-side semantic fallback matching
    const lower = message.toLowerCase();
    if (lower.includes('grad-cam') || lower.includes('heatmap') || lower.includes('vision') || lower.includes('model')) {
      return CLIENT_FALLBACK_REPLIES.gradcam;
    }
    if (lower.includes('score') || lower.includes('formula') || lower.includes('algorithm') || lower.includes('points')) {
      return CLIENT_FALLBACK_REPLIES.score;
    }
    if (lower.includes('allergy') || lower.includes('retinol') || lower.includes('clash') || lower.includes('safe')) {
      return CLIENT_FALLBACK_REPLIES.allergy;
    }

    return {
      reply: `### 🌿 SkinIntelligence AI Assistant

I am here to guide you across all features of the platform:

- **AI Skin Analysis:** Upload a photo for instant computer vision scoring and Grad-CAM explainability heatmaps at **[Skin Analysis](/skin-analysis)**.
- **Personalized Routines:** Check customized AM/PM rituals and ingredient wait times at **[Personalized Routine](/routine)**.
- **Safety & Allergies:** Verify contraindications and safe ingredients at **[Ingredients Library](/ingredients)**.
- **Interactive Planner:** Track daily adherence streaks at **[Weekly Planner](/planner)**.

Feel free to ask a specific question about any feature or skin concern!`,
      suggestions: [
        "How does the Grad-CAM visualizer work?",
        "What is the 5-factor scoring formula?",
        "How does the allergy safety filter work?",
        "Show demo accounts"
      ],
      related_links: [
        { label: "Skin Analysis", url: "/skin-analysis" },
        { label: "Personalized Routine", url: "/routine" },
        { label: "Ingredients Library", url: "/ingredients" }
      ],
      category: "general"
    };
  }
}

export async function fetchStarterPrompts(): Promise<PromptSuggestion[]> {
  try {
    return await apiRequest<PromptSuggestion[]>('/chat/starter-prompts');
  } catch (err) {
    console.warn('Failed to load starter prompts from backend, using defaults:', err);
    return [
      {
        category: "AI & Grad-CAM Heatmaps",
        icon: "Sparkles",
        description: "Explore computer vision models and explainable attention maps",
        prompts: [
          "How does the Grad-CAM visualizer explain AI skin diagnosis?",
          "What facial image format and resolution is required for analysis?",
          "What skin conditions can the computer vision model detect?",
          "What happens if AI model weights are still loading?"
        ]
      },
      {
        category: "Routines & Safety",
        icon: "ShieldCheck",
        description: "Formulation rules, ingredient clashes, and allergy filtering",
        prompts: [
          "How does the allergy safety filter cross-reference INCI ingredients?",
          "Can I use Retinol and AHA/BHA chemical exfoliants together?",
          "What is the recommended AM and PM skincare order?",
          "How does the weekly routine adherence planner work?"
        ]
      },
      {
        category: "Health Scoring & Science",
        icon: "Activity",
        description: "Explore the 5-factor composite score calculation",
        prompts: [
          "How is my 5-factor Skin Health Score calculated?",
          "How much does sleep and hydration affect my skin score?",
          "What are comedogenic ratings and how are ingredients scored?",
          "How does the budget planner find affordable product dupes?"
        ]
      },
      {
        category: "Roles & Platform Guidance",
        icon: "Users",
        description: "Explore multi-role dashboards, instant demo logins, and clinical privacy",
        prompts: [
          "How do I switch between User, Consultant, and Dermatologist demo accounts?",
          "Are my uploaded facial photos private and encrypted?",
          "Does this AI platform replace a board-certified dermatologist?",
          "How do I generate and export clinical skin reports?"
        ]
      }
    ];
  }
}
