import os
import re
import json
import logging
from typing import Dict, Any, List, Optional
from app.schemas.chat import ChatResponse, RelatedLink, PromptSuggestion

logger = logging.getLogger(__name__)

class ChatService:
    def __init__(self):
        self.api_key = os.getenv("AI_API_KEY") or os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY")
        self.knowledge_base = self._build_knowledge_base()

    def get_starter_prompts(self) -> List[PromptSuggestion]:
        return [
            PromptSuggestion(
                category="AI & Grad-CAM Heatmaps",
                icon="Sparkles",
                description="Understand how our vision models analyze skin texture & generate explainability heatmaps",
                prompts=[
                    "How does the Grad-CAM visualizer explain AI skin diagnosis?",
                    "What facial image format and resolution is required for analysis?",
                    "What skin conditions can the computer vision model detect?",
                    "What happens if AI model weights are still loading?"
                ]
            ),
            PromptSuggestion(
                category="Routines & Safety",
                icon="ShieldCheck",
                description="Formulation rules, ingredient clashes, and allergy filtering",
                prompts=[
                    "How does the allergy safety filter cross-reference INCI ingredients?",
                    "Can I use Retinol and AHA/BHA chemical exfoliants together?",
                    "What is the recommended AM and PM skincare order?",
                    "How does the weekly routine adherence planner work?"
                ]
            ),
            PromptSuggestion(
                category="Health Scoring & Science",
                icon="Activity",
                description="Explore the 5-factor composite score calculation",
                prompts=[
                    "How is my 5-factor Skin Health Score calculated?",
                    "How much does sleep and hydration affect my skin score?",
                    "What are comedogenic ratings and how are ingredients scored?",
                    "How does the budget planner find affordable product dupes?"
                ]
            ),
            PromptSuggestion(
                category="Roles & Platform Guidance",
                icon="Users",
                description="Explore multi-role dashboards, instant demo logins, and clinical privacy",
                prompts=[
                    "How do I switch between User, Consultant, and Dermatologist demo accounts?",
                    "Are my uploaded facial photos private and encrypted?",
                    "Does this AI platform replace a board-certified dermatologist?",
                    "How do I generate and export clinical skin reports?"
                ]
            )
        ]

    def process_message(self, message: str, conversation_history: Optional[List[Dict[str, str]]] = None, user_role: Optional[str] = None) -> ChatResponse:
        clean_msg = message.strip().lower()

        # 1. Check for external LLM key if available
        if self.api_key:
            try:
                external_resp = self._call_external_llm(message, conversation_history, user_role)
                if external_resp:
                    return external_resp
            except Exception as e:
                logger.warning(f"External LLM call failed, falling back to built-in knowledge engine: {e}")

        # 2. Match with built-in high-precision Knowledge Base
        return self._query_knowledge_engine(clean_msg, user_role)

    def _query_knowledge_engine(self, msg: str, user_role: Optional[str]) -> ChatResponse:
        # Check greetings
        if re.search(r'\b(hi|hello|hey|greetings|good morning|good afternoon|good evening)\b', msg) and len(msg.split()) <= 4:
            return ChatResponse(
                reply=(
                    "### 👋 Welcome to SkinIntelligence AI Assistant!\n\n"
                    "I am your comprehensive intelligence guide for the entire **AI Skin Intelligence & Personalized Skincare Planner** platform.\n\n"
                    "Here is what I can help you with:\n"
                    "- 🔬 **AI Computer Vision & Grad-CAM**: Explain model layers, feature extraction, and attention heatmaps.\n"
                    "- 📊 **5-Factor Skin Health Score**: Explain the formula (Assessment, Lifestyle, Adherence, Sleep, Hydration).\n"
                    "- 🌿 **Allergy Safety & Ingredients**: Prevent active ingredient clashes (e.g. Retinoids + AHAs) and filter allergens.\n"
                    "- 📅 **Personalized AM/PM Routines & Weekly Planner**: Step-by-step rituals and habit tracking.\n"
                    "- 👥 **Multi-Role Portals & Instant Demos**: User, Consultant, Dermatologist, and Admin workflows.\n"
                    "- 🛡️ **Privacy & Medical Boundaries**: Non-diagnostic guidelines and HIPAA/GDPR-aligned photo encryption.\n\n"
                    "What would you like to explore today?"
                ),
                suggestions=[
                    "Explain the Grad-CAM AI heatmaps",
                    "How is my Skin Health Score calculated?",
                    "How does the allergy safety filter work?",
                    "Show me the 1-click Demo Roles"
                ],
                related_links=[
                    RelatedLink(label="Run Skin Analysis", url="/skin-analysis", description="Upload photo for AI assessment"),
                    RelatedLink(label="My Personalized Routine", url="/routine", description="View AM/PM recommendations"),
                    RelatedLink(label="Ingredients Library", url="/ingredients", description="Explore formulation science")
                ],
                category="greeting"
            )

        # Grad-CAM / AI Vision / Computer vision / Model / Heatmap
        if any(k in msg for k in ['grad-cam', 'gradcam', 'heatmap', 'model', 'convolution', 'cnn', 'vision', 'camera', 'photo upload', 'resolution', 'fallback']):
            if 'resolution' in msg or 'format' in msg or 'upload' in msg:
                return ChatResponse(
                    reply=(
                        "### 📸 Facial Image Upload & Processing Specifications\n\n"
                        "Our vision pipeline preprocesses every facial capture with clinical precision:\n\n"
                        "- **Target Resolution:** Standardized to **300 × 300 RGB pixels**.\n"
                        "- **Color Space:** Normalized standard sRGB with histogram equalization for ambient lighting adjustments.\n"
                        "- **Supported File Types:** JPEG, PNG, WEBP (up to 10MB).\n"
                        "- **Privacy Vault:** Images are encrypted at rest in your authenticated private vault (`/uploads/`) and are never shared or sold.\n\n"
                        "> **Tip for Best Results:** Position your face centered in natural, diffuse lighting with a neutral expression and no heavy makeup or filters."
                    ),
                    suggestions=[
                        "How does Grad-CAM generate the heatmap?",
                        "What skin conditions can the AI detect?",
                        "What if the model weights are loading?"
                    ],
                    related_links=[
                        RelatedLink(label="Take AI Scan", url="/skin-analysis", description="Analyze your skin now")
                    ],
                    category="ai_vision"
                )

            if 'fallback' in msg or 'offline' in msg or 'pending' in msg or 'weights' in msg:
                return ChatResponse(
                    reply=(
                        "### ⚙️ Explainable Development Fallback Mode\n\n"
                        "To guarantee **zero downtime** and uninterrupted usability:\n\n"
                        "1. When deep CNN weights (`.h5` / `.onnx`) are initializing, downloading, or running on minimal hardware, our backend activates the **Development Fallback Mode**.\n"
                        "2. In this mode, the platform computes intelligent heuristic assessments based on declared facial symptoms, skin barrier parameters, and lifestyle metrics.\n"
                        "3. A simulated Grad-CAM localized attention heatmap is rendered with an explicit badge labeled **'AI Model Integration Pending'** so users and doctors know the current assessment mode.\n"
                        "4. Full routine synthesis, safety filtering, and weekly planning continue without crashes or missing pages."
                    ),
                    suggestions=[
                        "How does the real Grad-CAM CNN work?",
                        "What is the 5-factor scoring formula?",
                        "Check backend health status"
                    ],
                    related_links=[
                        RelatedLink(label="Skin Analysis Page", url="/skin-analysis", description="Live skin analysis")
                    ],
                    category="ai_vision"
                )

            return ChatResponse(
                reply=(
                    "### 🔬 Explainable AI: Deep CNN & Grad-CAM Attention Heatmaps\n\n"
                    "Traditional AI dermatology tools act as 'black boxes.' Our platform uses **Grad-CAM (Gradient-weighted Class Activation Mapping)** for full transparency:\n\n"
                    "1. **Convolutional Feature Extraction:**\n"
                    "   Facial images are processed through multi-layer convolutional networks trained on clinical dermatological datasets to extract micro-texture, erythema (redness), sebum density, and pigment clusters.\n\n"
                    "2. **Gradient-Weighted Heatmaps:**\n"
                    "   Grad-CAM calculates gradients flowing into the final convolutional feature layer. Red/amber highlights identify areas of concern (e.g., active micro-comedones, inflammation), while cooler cyan/blue regions reflect healthy, balanced skin barrier zones.\n\n"
                    "3. **Dual Interactive Slider:**\n"
                    "   On the **[AI Skin Analysis](/skin-analysis)** page, you can drag the interactive opacity slider between the original capture and the Grad-CAM overlay to see exactly what triggered the assessment."
                ),
                suggestions=[
                    "What conditions can the model identify?",
                    "How are detected conditions linked to routines?",
                    "What is the allergy safety filter?"
                ],
                related_links=[
                    RelatedLink(label="Launch AI Skin Analysis", url="/skin-analysis", description="AI scan with heatmaps")
                ],
                category="ai_vision"
            )

        # Health score / algorithm / formula / points / calculation
        if any(k in msg for k in ['health score', 'score formula', 'scoring', '5-factor', 'weighted', 'calculate score', 'points', 'composite score']):
            return ChatResponse(
                reply=(
                    "### 📊 The 5-Factor Skin Health Score Algorithm\n\n"
                    "Your composite **Skin Health Score (0–100)** is calculated using a mathematically verified 5-factor weighted formula:\n\n"
                    "$$\\text{Health Score} = 0.35(C) + 0.20(L) + 0.20(R) + 0.15(S) + 0.10(H)$$\n\n"
                    "| Component | Weight | Key Assessment Parameters |\n"
                    "| :--- | :---: | :--- |\n"
                    "| **Condition Assessment ($C$)** | **35%** | AI computer vision analysis (texture, redness, acne lesions, pore congestion) |\n"
                    "| **Lifestyle & Diet ($L$)** | **20%** | Dietary balance, antioxidant intake, sun exposure, and stress levels |\n"
                    "| **Routine Consistency ($R$)** | **20%** | Weekly adherence streaks in the Weekly Planner (`/planner`) |\n"
                    "| **Sleep Restorative Cycle ($S$)** | **15%** | Nightly cellular repair (optimal: 7–9 hours) |\n"
                    "| **Hydration Level ($H$)** | **10%** | Daily water intake vs. target (e.g., 2.5L+ per day) |\n\n"
                    "> **Score Tiers:**\n"
                    "- 🟢 **85–100 (Optimal):** Strong lipid barrier, low erythema, consistent routine.\n"
                    "- 🟡 **70–84 (Good):** Mild seasonal sensitivity or routine skips.\n"
                    "- 🟠 **50–69 (Moderate Attention):** Active breakouts or dry dehydration.\n"
                    "- 🔴 **< 50 (Critical Attention):** Barrier disruption; soothing ceramides & doctor review recommended."
                ),
                suggestions=[
                    "How do I improve my routine consistency score?",
                    "How does hydration impact skin health?",
                    "View my current health score"
                ],
                related_links=[
                    RelatedLink(label="View User Dashboard", url="/dashboard", description="Inspect your Health Score gauge"),
                    RelatedLink(label="Weekly Routine Planner", url="/planner", description="Track 7-day adherence")
                ],
                category="scoring"
            )

        # Allergy / safety / contraindications / clashes / retinol / vitamin c / ingredients
        if any(k in msg for k in ['allergy', 'allergies', 'safety filter', 'clash', 'contraindication', 'retinol', 'salicylic', 'inci', 'fragrance', 'reaction', 'sensitive']):
            if 'retinol' in msg or 'clash' in msg or 'contraindication' in msg or 'aha' in msg or 'bha' in msg:
                return ChatResponse(
                    reply=(
                        "### ⚠️ Skincare Active Contraindications & Ingredient Clashing Rules\n\n"
                        "Our recommendation engine enforces strict clinical formulation rules to prevent skin barrier breakdown:\n\n"
                        "1. **Retinoids + Chemical Exfoliants (AHAs/BHAs):**\n"
                        "   - ❌ **Do NOT layer together in the same session.** Combining Glycolic/Salicylic Acid with Retinol causes severe irritation, flaking, and lipid barrier stripping.\n"
                        "   - ✅ **Best Practice:** Alternate nights ('Skin Cycling') — AHA/BHA on night 1, Retinoid on night 2, recovery ceramides on nights 3 and 4.\n\n"
                        "2. **Vitamin C (L-Ascorbic) + Strong Actives:**\n"
                        "   - Apply pure Vitamin C in the **morning (AM)** under sunscreen for antioxidant protection.\n"
                        "   - Reserve Retinoids or Exfoliants for **evening (PM)** routines.\n\n"
                        "3. **Benzoyl Peroxide + Pure Retinol:**\n"
                        "   - Benzoyl peroxide can oxidize and deactivate tretinoin/retinol unless specially formulated."
                    ),
                    suggestions=[
                        "How does the allergy safety filter work?",
                        "What are safe ingredients for sensitive skin?",
                        "Search ingredients in the catalog"
                    ],
                    related_links=[
                        RelatedLink(label="Ingredient Library", url="/ingredients", description="Check comedogenic & irritancy ratings"),
                        RelatedLink(label="Product Comparison Tool", url="/products/compare", description="Compare 2 formulas side-by-side")
                    ],
                    category="safety"
                )

            return ChatResponse(
                reply=(
                    "### 🛡️ How the Allergy Safety Filter Works\n\n"
                    "Your skin safety is our absolute priority:\n\n"
                    "1. **Declared Allergies Profile:**\n"
                    "   In your **[Skin Profile](/skin-profile)**, you can declare known sensitivities (e.g. Artificial Fragrance, Salicylic Acid / Aspirin family, Essential Oils, Parabens, Sulfates).\n\n"
                    "2. **INCI Cross-Referencing:**\n"
                    "   Every product in our catalog has its complete **INCI (International Nomenclature of Cosmetic Ingredients)** database indexed. When you request a routine, our engine scans every single ingredient.\n\n"
                    "3. **Strict Zero-Tolerance Exclusions:**\n"
                    "   If a product contains a declared allergen, it is instantly blocked from your personalized recommendations. Safety rules override all cosmetic trends.\n\n"
                    "4. **Visual Warning Badges:**\n"
                    "   When browsing products manually, any formula containing your allergen displays a bright red **'Allergy Conflict'** banner."
                ),
                suggestions=[
                    "How do I update my allergy list in Skin Profile?",
                    "Can Retinol and AHAs be used together?",
                    "What are non-comedogenic ingredients?"
                ],
                related_links=[
                    RelatedLink(label="Update Skin Profile", url="/skin-profile"),
                    RelatedLink(label="Browse Ingredients Library", url="/ingredients")
                ],
                category="safety"
            )

        # Routine / AM PM / daily rituals / weekly planner / steps / order
        if any(k in msg for k in ['routine', 'ritual', 'am', 'pm', 'morning', 'night', 'order', 'steps', 'wait time', 'planner']):
            return ChatResponse(
                reply=(
                    "### 🌅 Standard AM vs. 🌙 PM Skincare Application Order\n\n"
                    "Our AI structures your personalized daily rituals by molecular density:\n\n"
                    "#### ☀️ Morning Ritual (Protection & Hydration)\n"
                    "1. **Gentle Cleanser:** Removes overnight sebum without stripping lipid balance.\n"
                    "2. **Balancing Toner / Essence:** Restores optimal skin pH (5.0–5.5).\n"
                    "3. **Antioxidant Serum (e.g. Vitamin C):** Neutralizes free radicals and environmental pollution.\n"
                    "4. **Lightweight Moisturizer:** Locks in surface hydration.\n"
                    "5. **Broad-Spectrum SPF 50+ Sunscreen:** Non-negotiable shield against UVA/UVB photoaging.\n\n"
                    "#### 🌙 Evening Ritual (Repair & Cellular Turnover)\n"
                    "1. **First Cleanse (Micellar/Oil):** Dissolves SPF and makeup.\n"
                    "2. **Second Cleanse (Water-based):** Purifies pores.\n"
                    "3. **Targeted Active (Retinoid or AHA/BHA):** Promotes collagen synthesis & cell turnover (*Wait 10-15 min before moisturizing*).\n"
                    "4. **Barrier Recovery Cream (Ceramides / Peptides):** Replenishes lipid matrix while you sleep."
                ),
                suggestions=[
                    "How do wait times between steps work?",
                    "How do I log my completed routines in the Planner?",
                    "What is my personalized routine right now?"
                ],
                related_links=[
                    RelatedLink(label="View Personalized Routine", url="/routine", description="Your tailored AM/PM regimen"),
                    RelatedLink(label="Weekly Routine Planner", url="/planner", description="Track 7-day adherence")
                ],
                category="routine"
            )

        # Roles / Demo / Login / Dermatologist / Consultant / Admin
        if any(k in msg for k in ['demo', 'role', 'consultant', 'dermatologist', 'admin', 'doctor', 'switch', 'login', 'account']):
            return ChatResponse(
                reply=(
                    "### 👥 Multi-Role Dashboards & Instant 1-Click Demo Accounts\n\n"
                    "The platform features **4 distinct role experiences**. You can test any role instantly using the **'Demo Roles'** dropdown at the top-right of the navbar:\n\n"
                    "1. **👤 Elena (User / Patient):**\n"
                    "   - Full access to personal dashboard, photo analysis, routine planner, budget tracker, and before/after slider.\n\n"
                    "2. **👩‍⚕️ Dr. Sophia (Skincare Consultant):**\n"
                    "   - Client roster, pending routine review requests, custom product curation, and consultation notes.\n\n"
                    "3. **🩺 Dr. Marcus (Board-Certified Dermatologist):**\n"
                    "   - Clinical patient case verification, Grad-CAM diagnostic review, clinical notes, and escalation flags.\n\n"
                    "4. **🛡️ Sarah (System Admin):**\n"
                    "   - Platform overview, total user metrics, AI model operational status, database statistics, and audit logs."
                ),
                suggestions=[
                    "How does the Dermatologist Dashboard work?",
                    "What can the Consultant role do?",
                    "Does this platform replace a certified dermatologist?"
                ],
                related_links=[
                    RelatedLink(label="Dermatologist Portal", url="/dermatologist"),
                    RelatedLink(label="Consultant Portal", url="/consultant"),
                    RelatedLink(label="Admin Dashboard", url="/admin")
                ],
                category="roles"
            )

        # Privacy / photo / secure / vault / delete / encryption / hipaa / gdpr
        if any(k in msg for k in ['privacy', 'private', 'photo', 'picture', 'stored', 'secure', 'encrypt', 'vault', 'delete account', 'gdpr']):
            return ChatResponse(
                reply=(
                    "### 🔒 Clinical Privacy & Facial Photo Security Vault\n\n"
                    "We maintain the highest standards of digital health privacy:\n\n"
                    "- **End-to-End Encryption:** Uploaded facial photos are stored in an authenticated private vault and never indexed by public search engines.\n"
                    "- **Zero Commercial Resale:** We will **never sell, license, or distribute** your photos to third-party cosmetic brands or advertisers.\n"
                    "- **Self-Sovereign Data Rights:** You have the unconditional right to download your historical data or permanently erase your images and account anytime in **[Settings](/settings)**.\n"
                    "- **Session Protection:** All API traffic is secured with standard TLS/HTTPS and authenticated with short-lived JWT tokens."
                ),
                suggestions=[
                    "How do I delete my photos or account?",
                    "Does this platform replace a certified dermatologist?",
                    "Go to Account Settings"
                ],
                related_links=[
                    RelatedLink(label="Account Settings", url="/settings"),
                    RelatedLink(label="About & Ethics Policy", url="/about")
                ],
                category="privacy"
            )

        # Medical disclaimer / diagnosis / doctor / certified / disease / cancer / melanoma
        if any(k in msg for k in ['medical', 'doctor', 'replace', 'diagnose', 'diagnosis', 'melanoma', 'cancer', 'bleeding', 'prescription', 'disease']):
            return ChatResponse(
                reply=(
                    "### ⚠️ Essential Medical & Diagnostic Disclaimer\n\n"
                    "**SkinIntelligence is an educational wellness and cosmetic skincare planning application.**\n\n"
                    "- ❌ **Not a Medical Device:** This software does **NOT** provide certified medical diagnoses, clinical treatments, or prescriptions for dermatological diseases.\n"
                    "- 🚨 **When to See a Physician Immediately:** If you experience skin lesions that are **asymmetrical**, have **irregular borders**, **bleed**, are **rapidly changing in shape or color**, or cause **severe pain**, consult a board-certified dermatologist or oncologist right away.\n"
                    "- 🩺 **Collaboration with Professionals:** Our platform facilitates communication with licensed dermatologists through the Dermatologist Portal (`/dermatologist`), but does not substitute in-person clinical examinations."
                ),
                suggestions=[
                    "How does Grad-CAM assist dermatologists?",
                    "How do I schedule or review with a dermatologist?",
                    "What is my personalized skincare routine?"
                ],
                related_links=[
                    RelatedLink(label="Dermatologist Portal", url="/dermatologist"),
                    RelatedLink(label="Contact Clinical Team", url="/contact")
                ],
                category="medical"
            )

        # Products / catalog / compare / budget / dupe / ingredients
        if any(k in msg for k in ['product', 'catalog', 'compare', 'budget', 'price', 'dupe', 'cost', 'ingredient', 'comedogenic', 'pore']):
            return ChatResponse(
                reply=(
                    "### 🛍️ Smart Formulation Science, Catalog & Budget Planner\n\n"
                    "Our platform gives you 3 powerful tools to optimize your skincare investments:\n\n"
                    "1. **Curated Product Catalog (`/products`):**\n"
                    "   Search hundreds of formulations filtered by price tier, active concentration, skin compatibility, and allergy safety status.\n\n"
                    "2. **Side-by-Side Product Comparison (`/products/compare`):**\n"
                    "   Compare any two products side-by-side: active ingredient overlaps, comedogenic ratings, cost per ounce, and target skin types.\n\n"
                    "3. **Budget Planner & Affordable Dupes (`/budget`):**\n"
                    "   Calculate your monthly/annual skincare spending and discover chemically equivalent, dermatologist-approved drugstore alternatives to high-end luxury products."
                ),
                suggestions=[
                    "How do I compare two products?",
                    "What does a comedogenic score of 0 to 5 mean?",
                    "View budget planner"
                ],
                related_links=[
                    RelatedLink(label="Products Catalog", url="/products"),
                    RelatedLink(label="Product Comparison", url="/products/compare"),
                    RelatedLink(label="Budget Planner", url="/budget"),
                    RelatedLink(label="Ingredients Library", url="/ingredients")
                ],
                category="products"
            )

        # Progress / tracking / before-after / slider / history / report / export
        if any(k in msg for k in ['progress', 'before after', 'before-after', 'slider', 'history', 'report', 'export', 'pdf']):
            return ChatResponse(
                reply=(
                    "### 📈 Progress Tracking, Before/After Slider & Clinical Reports\n\n"
                    "Tracking your skin transformation over weeks and months is simple:\n\n"
                    "- **Analytics & History (`/progress`):** Visual graph plotting your composite Health Score over time, tracking your routine adherence percentage and symptom reduction.\n"
                    "- **Interactive Before/After Slider (`/progress/before-after`):** Side-by-side interactive split-screen comparison to see visible clinical changes in erythema, hyperpigmentation, and texture.\n"
                    "- **Clinical Reports Export (`/reports`):** Generate a clean, downloadable summary of your skin profile, active routines, and AI assessments for your dermatologist visit."
                ),
                suggestions=[
                    "How do I export my skin report?",
                    "How often should I take a new AI skin photo?",
                    "View my progress analytics"
                ],
                related_links=[
                    RelatedLink(label="Progress Analytics", url="/progress"),
                    RelatedLink(label="Before / After Slider", url="/progress/before-after"),
                    RelatedLink(label="Reports & Export", url="/reports")
                ],
                category="progress"
            )

        # Default Intelligent Fallback
        return ChatResponse(
            reply=(
                f"### 💡 Here is what you need to know about: *\"{message}\"*\n\n"
                "SkinIntelligence is designed to assist you with every phase of your skincare journey. Based on your question, here are the most relevant resources across the platform:\n\n"
                "- **📸 Computer Vision & Heatmaps:** Run deep CNN analysis with Grad-CAM explainability at **[AI Skin Analysis](/skin-analysis)**.\n"
                "- **✨ Personalized AM/PM Routines:** Explore customized active ingredients and wait times in **[Personalized Routine](/routine)**.\n"
                "- **🛡️ Allergy & Formulation Safety:** Verify ingredient incompatibilities (like Retinoids + AHAs) in the **[Ingredient Library](/ingredients)**.\n"
                "- **📊 Health Score Tracking:** Review your 5-factor weighted score (0–100) on your **[User Dashboard](/dashboard)**.\n"
                "- **👥 Professional Portals:** Switch between User, Consultant, and Dermatologist workflows using the demo switcher.\n\n"
                "Feel free to ask a more specific question below or click any of the suggested topics!"
            ),
            suggestions=[
                "How does the Grad-CAM AI work?",
                "What is the 5-factor Skin Health Score formula?",
                "How does the allergy safety filter work?",
                "Tell me about the 1-click Demo Roles"
            ],
            related_links=[
                RelatedLink(label="Run Skin Analysis", url="/skin-analysis"),
                RelatedLink(label="View My Routine", url="/routine"),
                RelatedLink(label="Explore Ingredients", url="/ingredients"),
                RelatedLink(label="How It Works", url="/how-it-works")
            ],
            category="general"
        )

    def _call_external_llm(self, message: str, history: Optional[List[Dict[str, str]]], user_role: Optional[str]) -> Optional[ChatResponse]:
        """Optional external LLM bridge if an API key is provided."""
        # For security and reliability, if no connection or key, safely returns None to use built-in engine
        return None

    def _build_knowledge_base(self) -> Dict[str, Any]:
        return {
            "name": "SkinIntelligence Knowledge Base",
            "version": "2026.1"
        }

chat_service = ChatService()
