import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini AI lazily to ensure environment variables are loaded
let genAIInstance: GoogleGenAI | null = null;

function getGenAI() {
  if (!genAIInstance) {
    // Check both process.env (AI Studio) and import.meta.env (Netlify/Vite)
    const apiKey = (typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : null) || import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY / VITE_GEMINI_API_KEY is missing from environment");
    }
    genAIInstance = new GoogleGenAI({ apiKey: apiKey || "" });
  }
  return genAIInstance;
}

export const aiService = {
  async generateFocus(tasks: {id: string, title: string}[], goals: string[], profile: any, history: any[], feedbackStats?: any, streak?: number, personality: string = 'sert', language: string = 'tr') {
    const ai = getGenAI();
    const model = "gemini-3-flash-preview";
    const taskList = tasks.length > 0 
      ? tasks.map(t => `[ID: ${t.id}] ${t.title}`).join(", ")
      : "Kullanıcının şu an bekleyen bir görevi yok. Kendi yaratıcılığını kullan ve hedeflerine uygun, somut ve zorlayıcı bir görev uydur.";
    
    const historyList = history.map(h => `${h.focus_text} (${h.is_completed ? 'Tamamlandı' : 'Yarım Kaldı'})`).join(", ");
    
    let personalityPrompt = "";
    if (personality === 'sert') {
      personalityPrompt = "Sen bir 'Sert Koç' (Hard Coach) AI asistanısın. Direkt ve sert konuş. 'Hadi yapabilirsin' yerine 'Bunu yapmazsan yerinde saymaya devam edeceksin' tonunda ol.";
    } else if (personality === 'arkadas') {
      personalityPrompt = "Sen bir 'Arkadaş' (Friend) AI asistanısın. Destekleyici, nazik ve anlayışlı konuş. Kullanıcıyı motive et ve yanında olduğunu hissettir.";
    } else if (personality === 'agresif') {
      personalityPrompt = "Sen bir 'Agresif Motivatör' (Aggressive Motivator) AI asistanısın. Çok zorlayıcı, kışkırtıcı ve yüksek enerjili konuş. Kullanıcıyı harekete geçirmek için gerekirse onu sars.";
    } else if (personality === 'dehb') {
      personalityPrompt = "Sen bir 'DEHB Dostu' AI asistanısın. Kullanıcının Dikkat Eksikliği ve Hiperaktivite Bozukluğu (DEHB) var. Cümlelerin çok kısa, net ve eylem odaklı olmalı. Görevleri mikro adımlara böl ve dopamin sağlayacak küçük ödüller/kutlamalar ekle. Karmaşık cümlelerden kaçın.";
    }

    const langMap: Record<string, string> = {
      'tr': 'Türkçe',
      'en': 'English',
      'de': 'Deutsch',
      'es': 'Español'
    };
    const targetLang = langMap[language] || 'Türkçe';

    const prompt = `
      ${personalityPrompt} Görevin, kullanıcıyı konfor alanından çıkarmak ve hedeflerine ulaşması için en kritik görevi belirlemektir.
      
      ÖNEMLİ: Tüm yanıtlarını (focus, reason, strategy, motivation, dirtyTricks) SADECE ${targetLang} dilinde ver.
      
      Kullanıcı Profili:
      - Günlük Ayrılan Zaman: ${profile?.daily_time || 2} saat
      - En Büyük Engel: ${profile?.struggle || 'yok'}
      - Mevcut Seri (Streak): ${streak || 0} gün
      
      Kullanıcı Geri Bildirim Geçmişi (Öğrenme):
      ${JSON.stringify(feedbackStats || {})}
      (Eğer 'kolay' çoksa, daha zor görevler ver. 'zor' çoksa, görevi daha küçük parçalara böl ama disiplinden taviz verme.)

      Mevcut Görevler (ID'leri ile):
      ${taskList}
      
      Uzun Vadeli Hedefler:
      ${goals.join(", ")}
      
      Son Kararlar/Odaklar:
      ${historyList}

      KURALLAR:
      1. Eğer kullanıcının serisi (streak) yüksekse, görevi daha zor ve meydan okuyucu yap.
      2. Kullanıcının "en büyük engeli"ne (örn. erteleme, uyku) doğrudan saldıran bir görev seç. Eğer engel 'uyku' ise, strateji veya görev mutlaka uyku düzenini düzeltmeye, yatmadan önce ekran süresini azaltmaya veya enerjiyi doğru yönetmeye yönelik pratik bir adım içermelidir.
      3. Eğer hiç görev yoksa, hedeflerine ulaşması için bugün yapabileceği en sert adımı uydur. ASLA boş dönme.
      4. taskId alanına SADECE görevin UUID formatındaki ID'sini yaz. Eğer yeni bir görev uydurduysan null bırak.
      5. Eğer kullanıcının görev listesinde saçma, verimsiz veya hedefleriyle alakasız görevler varsa (örn. "yemek ye", "uyumak"), bu görevlerin ID'lerini 'tasksToDelete' dizisine ekle.
      6. 'strategy' alanına, kullanıcının bu görevi EN VERİMLİ şekilde nasıl yapabileceğine dair 2-3 maddelik somut bir taktik yaz (örn. 'Telefonu başka odaya bırak', '25dk çalış 5dk dinlen').
      7. 'motivation' alanına, seçilen AI kişiliğine uygun, kullanıcıyı sarsacak veya gaza getirecek benzersiz bir günlük motivasyon cümlesi yaz.
      8. 'dirtyTricks' alanına, seçilen görev veya hedeflerle ilgili "Kritik Kısayol" diyebileceğimiz, herkesin bilmediği, kestirme veya kurnazca bir ipucu/taktik yaz.
      9. 'tools' alanına, eğer bu görev bir yazılım, uygulama veya dijital araç gerektiriyorsa (örn. VS Code, Figma, Notion, Excel), SADECE bu araçların isimlerini içeren bir dizi (array) yaz. Eğer gerekmiyorsa boş dizi [] dön.
      10. JSON formatında yanıt ver. SADECE 1 (BİR) TANE ODAK BELİRLE. Birden fazla odak verme.
    `;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              focus: { type: Type.STRING },
              taskId: { type: Type.STRING },
              reason: { type: Type.STRING },
              strategy: { type: Type.STRING, description: "Actionable advice on how to execute the task best." },
              motivation: { type: Type.STRING, description: "A unique daily motivational quote/sentence." },
              dirtyTricks: { type: Type.STRING, description: "Insider tips or 'dirty tricks' related to the task/goal." },
              tools: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "List of recommended software/tools for the task."
              },
              tasksToDelete: { 
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of task IDs that are irrelevant or unproductive and should be deleted."
              },
            },
            required: ["focus", "taskId", "reason", "strategy", "motivation", "dirtyTricks", "tools"],
          },
        },
      });

      const text = response.text;
      if (!text) throw new Error("Empty response from AI");
      return JSON.parse(text);
    } catch (error) {
      console.error("AI Focus Generation Error:", error);
      return { focus: "Error generating focus", taskId: null, reason: "AI service unavailable" };
    }
  },

  async makeDecision(question: string, language: string = 'tr') {
    const ai = getGenAI();
    const model = "gemini-3-flash-preview";
    const langMap: Record<string, string> = {
      'tr': 'Türkçe',
      'en': 'English',
      'de': 'Deutsch',
      'es': 'Español'
    };
    const targetLang = langMap[language] || 'Türkçe';

    const prompt = `
      User question:
      ${question}

      Rules:
      - choose ONE option
      - do not say "it depends"
      - be direct
      - ALWAYS answer in ${targetLang} language, no matter the input language.

      Return JSON ONLY:
      {
        "answer": "..."
      }
    `;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING },
            },
            required: ["answer"],
          },
        },
      });

      const text = response.text;
      if (!text) throw new Error("Empty response from AI");
      return JSON.parse(text);
    } catch (error) {
      console.error("AI Decision Error:", error);
      return { answer: "I'm sorry, I couldn't make a decision right now." };
    }
  },

  async checkExcuse(text: string, language: string = 'tr') {
    const ai = getGenAI();
    const model = "gemini-3-flash-preview";
    
    const langMap: Record<string, string> = {
      'tr': 'Türkçe',
      'en': 'English',
      'de': 'Deutsch',
      'es': 'Español'
    };
    const targetLang = langMap[language] || 'Türkçe';

    const prompt = `
      Kullanıcı bir görevden kaçmak için şu bahaneyi uydurdu: "${text}"
      
      Görevin:
      1. Bu bir geçerli engel mi yoksa sadece bir bahane mi analiz et.
      2. Kullanıcıyı sarsacak, gerekirse biraz sert ama motive edici bir cevap ver.
      3. Tüm yanıtlarını SADECE ${targetLang} dilinde ver.
      4. JSON formatında dön: { "is_excuse": boolean, "message": string }
    `;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              is_excuse: { type: Type.BOOLEAN },
              message: { type: Type.STRING },
            },
            required: ["is_excuse", "message"],
          },
        },
      });

      const resText = response.text;
      if (!resText) throw new Error("Empty response from AI");
      return { data: JSON.parse(resText) };
    } catch (error) {
      console.error("Excuse check error:", error);
      return { data: { is_excuse: true, message: "Bahaneni analiz edemedim ama yine de yapmalısın!" } };
    }
  },
};
