// sync.mjs (Node.js 20+ - Harici paket kurulumu gerektirmez)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

// Türkiye'nin en çok alışveriş yapılan 14 markası ve kaynakları
const BRAND_SOURCES = [
  { brand: "Gratis", category: "kozmetik", url: "https://www.gratis.com/kampanyalar", link: "https://www.gratis.com/kampanyalar" },
  { brand: "Watsons", category: "kozmetik", url: "https://www.watsons.com.tr/kampanyalar", link: "https://www.watsons.com.tr/kampanyalar" },
  { brand: "Sephora", category: "kozmetik", url: "https://www.sephora.com.tr/sephora-kampanyalar.html", link: "https://www.sephora.com.tr/sephora-kampanyalar.html" },
  { brand: "Rossmann", category: "kozmetik", url: "https://www.rossmann.com.tr/kampanyalar", link: "https://www.rossmann.com.tr/kampanyalar" },
  { brand: "Boyner", category: "giyim", url: "https://www.boyner.com.tr/kampanyalar", link: "https://www.boyner.com.tr/kampanyalar" },
  { brand: "Mavi", category: "giyim", url: "https://www.mavi.com/kampanyalar", link: "https://www.mavi.com/kampanyalar" },
  { brand: "DeFacto", category: "giyim", url: "https://www.defacto.com.tr/statik/kampanyalar", link: "https://www.defacto.com.tr/statik/kampanyalar" },
  { brand: "Koton", category: "giyim", url: "https://www.koton.com/kampanyalar", link: "https://www.koton.com/kampanyalar" },
  { brand: "LC Waikiki", category: "giyim", url: "https://www.lcw.com/kampanyalar", link: "https://www.lcw.com/kampanyalar" },
  { brand: "Beymen", category: "giyim", url: "https://www.beymen.com/tr/campaigns", link: "https://www.beymen.com/tr/campaigns" },
  { brand: "FLO", category: "ayakkabi", url: "https://www.flo.com.tr/kampanyalar", link: "https://www.flo.com.tr/kampanyalar" },
  { brand: "Mango", category: "giyim", url: "https://indirimkodu.indirim.in/mango-indirim-kodu", link: "https://shop.mango.com/tr/tr" },
  { brand: "Zara", category: "giyim", url: "https://indirimkodu.indirim.in/zara-indirim-kodu", link: "https://www.zara.com/tr/" },
  { brand: "Bershka", category: "giyim", url: "https://indirimkodu.indirim.in/bershka-indirim-kodu", link: "https://www.bershka.com/tr/" }
];

// Editoryal kapak görsel havuzu
const EDITORIAL_IMAGES = {
  "makyaj": [
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80"
  ],
  "cilt-bakim": [
    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80"
  ],
  "parfum": [
    "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80"
  ],
  "dis-giyim": [
    "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80"
  ],
  "gunluk-giyim": [
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80"
  ],
  "canta-ayakkabi": [
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80"
  ]
};

function selectCoverImage(theme, title) {
  const pool = EDITORIAL_IMAGES[theme] || EDITORIAL_IMAGES["gunluk-giyim"];
  const hash = [...title].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return pool[hash % pool.length];
}

async function extractCampaigns(brand, pageText) {
  const nowIso = new Date().toISOString();
  const prompt = `Şu anki tarih/saat: ${nowIso}. Aşağıdaki ${brand} kampanya sayfası metninden en fazla 3 adet AKTİF ve gerçek indirim/çek/kupon kampanyası çıkar. Süresi dolmuş kampanyaları alma. Bitiş tarihi metinde yoksa bugünden 4 gün sonrasını ISO formatında ver. terms dizisine en fazla 3 kısa madde yaz.\n\nMetin:\n${pageText.slice(0, 15000)}`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                title: { type: "STRING" },
                summary: { type: "STRING" },
                badge: { type: "STRING", description: "Örn: %50 İNDİRİM veya 250 TL ÇEK" },
                type: { type: "STRING", enum: ["indirim", "cek", "kupon"] },
                visual_theme: { type: "STRING", enum: ["makyaj", "cilt-bakim", "parfum", "dis-giyim", "gunluk-giyim", "canta-ayakkabi"] },
                terms: { type: "ARRAY", items: { type: "STRING" } },
                code: { type: "STRING" },
                min_spend: { type: "NUMBER" },
                discount_type: { type: "STRING", enum: ["percent", "flat"] },
                discount_value: { type: "NUMBER" },
                end_label: { type: "STRING", description: "Örn: Bitiş: Bugün 23:59 veya Son: 26 Aralık" },
                is_urgent: { type: "BOOLEAN" },
                expires_at: { type: "STRING" }
              },
              required: ["title", "summary", "badge", "type", "visual_theme", "terms", "min_spend", "discount_type", "discount_value", "end_label", "is_urgent", "expires_at"]
            }
          }
        }
      })
    }
  );

  const data = await response.json();
  const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
  return JSON.parse(rawJson);
}

async function main() {
  for (const source of BRAND_SOURCES) {
    try {
      const pageRes = await fetch(`https://r.jina.ai/${source.url}`);
      const markdown = await pageRes.text();
      const campaigns = await extractCampaigns(source.brand, markdown);

      for (const c of campaigns) {
        if (new Date(c.expires_at) <= new Date()) continue;

        const record = {
          brand: source.brand,
          category: source.category,
          visual_theme: c.visual_theme,
          image_url: selectCoverImage(c.visual_theme, c.title),
          type: c.type,
          badge: c.badge,
          title: c.title,
          summary: c.summary,
          terms: c.terms,
          code: c.code || null,
          min_spend: c.min_spend,
          discount_type: c.discount_type,
          discount_value: c.discount_value,
          end_label: c.end_label,
          is_urgent: c.is_urgent,
          affiliate_url: source.link,
          expires_at: c.expires_at
        };

        await fetch(`${SUPABASE_URL}/rest/v1/campaigns?on_conflict=brand,title`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": SUPABASE_SERVICE_KEY,
            "Authorization": `Bearer ${SUPABASE_SERVICE_KEY}`,
            "Prefer": "resolution=merge-duplicates"
          },
          body: JSON.stringify(record)
        });
      }
      console.log(`✓ ${source.brand}: ${campaigns.length} aktif kampanya güncellendi.`);
    } catch (err) {
      console.error(`✗ ${source.brand} atlandı:`, err.message);
    }
  }
}

main();
