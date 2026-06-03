import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const { extractedData } = await req.json();

    // ── Validate incoming data ──
    if (!extractedData || typeof extractedData !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Data tidak valid.' },
        { status: 400 }
      );
    }

    const requiredFields = ['blok_kandang', 'umur_minggu', 'konsumsi_pakan_kg', 'mortalitas_ekor', 'suhu_kandang_c', 'status_anomali'];
    for (const field of requiredFields) {
      if (extractedData[field] === undefined || extractedData[field] === null) {
        return NextResponse.json(
          { success: false, error: `Field "${field}" tidak boleh kosong.` },
          { status: 400 }
        );
      }
    }

    // ── Sanitize & type-cast data before insert ──
    const cleanData = {
      blok_kandang: String(extractedData.blok_kandang).slice(0, 100),
      umur_minggu: Math.max(0, Math.round(Number(extractedData.umur_minggu))),
      konsumsi_pakan_kg: Math.max(0, Number(extractedData.konsumsi_pakan_kg)),
      mortalitas_ekor: Math.max(0, Math.round(Number(extractedData.mortalitas_ekor))),
      suhu_kandang_c: Number(extractedData.suhu_kandang_c),
      status_vaksin_obat: extractedData.status_vaksin_obat ? String(extractedData.status_vaksin_obat).slice(0, 500) : null,
      gejala_klinis: extractedData.gejala_klinis ? String(extractedData.gejala_klinis).slice(0, 500) : null,
      status_anomali: Boolean(extractedData.status_anomali),
    };

    // ── Insert to Supabase ──
    const { data, error } = await supabase
      .from('pullet_daily_logs')
      .insert([cleanData])
      .select();

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true, data });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Gagal menyimpan data ke database.';
    console.error("Save API Error:", message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
