import { NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

// ── Initialize the new Google Gen AI SDK ──
// Automatically reads GEMINI_API_KEY from environment
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// ── Structured Output Schema ──
// Forces Gemini to return ONLY valid JSON matching this exact shape.
// No regex parsing needed — zero hallucination risk on format.
const extractionSchema = {
  type: Type.OBJECT,
  properties: {
    blok_kandang: {
      type: Type.STRING,
      description: "Nama atau kode blok kandang, contoh: 'Kandang A', 'Blok B2'",
    },
    umur_minggu: {
      type: Type.INTEGER,
      description: "Umur ayam dalam minggu",
    },
    konsumsi_pakan_kg: {
      type: Type.NUMBER,
      description: "Total konsumsi pakan dalam kilogram. Konversi: 1 karung = 50 kg",
    },
    mortalitas_ekor: {
      type: Type.INTEGER,
      description: "Jumlah kematian ayam dalam ekor",
    },
    suhu_kandang_c: {
      type: Type.NUMBER,
      description: "Suhu kandang dalam derajat Celsius",
    },
    status_vaksin_obat: {
      type: Type.STRING,
      description: "Informasi vaksinasi atau pemberian obat. Kosongkan jika tidak disebutkan.",
      nullable: true,
    },
    gejala_klinis: {
      type: Type.STRING,
      description: "Gejala klinis yang diamati pada ayam. Kosongkan jika tidak ada.",
      nullable: true,
    },
    status_anomali: {
      type: Type.BOOLEAN,
      description: "true jika: suhu < 26 atau > 30, mortalitas > 2, atau ada gejala klinis. false jika semua normal.",
    },
  },
  required: [
    "blok_kandang",
    "umur_minggu",
    "konsumsi_pakan_kg",
    "mortalitas_ekor",
    "suhu_kandang_c",
    "status_anomali",
  ],
};

// ── Simple In-Memory Rate Limiter ──
// Max 10 requests per IP per 60 seconds
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }

  entry.count++;
  return true;
}

export async function POST(req: Request) {
  try {
    // ── Rate Limiting ──
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { success: false, error: 'Terlalu banyak permintaan. Coba lagi dalam 1 menit.' },
        { status: 429 }
      );
    }

    const { reportText } = await req.json();

    // ── Input Validation ──
    if (!reportText || typeof reportText !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Teks laporan tidak boleh kosong.' },
        { status: 400 }
      );
    }

    if (reportText.trim().length < 10) {
      return NextResponse.json(
        { success: false, error: 'Laporan terlalu pendek. Minimal 10 karakter.' },
        { status: 400 }
      );
    }

    if (reportText.length > 2000) {
      return NextResponse.json(
        { success: false, error: 'Laporan terlalu panjang. Maksimal 2000 karakter.' },
        { status: 400 }
      );
    }

    // ── UJI FORENSIK ──
    console.log("KUNCI API YANG TERBACA:", process.env.GEMINI_API_KEY?.substring(0, 15) + "...");
    console.log("MODEL YANG DIPANGGIL:", "gemini-2.5-flash");

    // ── Generate with Structured Output — guaranteed valid JSON ──
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: reportText,
      config: {
        systemInstruction: `Kamu adalah asisten AI untuk sistem manajemen peternakan ayam.
Tugasmu adalah mengekstrak data dari laporan harian pekerja kandang.

ATURAN:
- 1 karung pakan = 50 kg.
- status_anomali = true jika: suhu < 26 atau > 30, mortalitas > 2, atau ada gejala klinis.
- Jika data vaksin/obat atau gejala tidak disebutkan, kembalikan null.
- Gunakan bahasa Indonesia untuk nilai string.`,
        responseMimeType: "application/json",
        responseSchema: extractionSchema,
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Gemini tidak mengembalikan respons. Coba lagi.");
    }

    const parsedData = JSON.parse(responseText);

    // ── Return extracted data for preview (DO NOT save yet) ──
    return NextResponse.json({ success: true, extracted: parsedData });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan saat memproses laporan.';
    console.error("Extract API Error:", message);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}