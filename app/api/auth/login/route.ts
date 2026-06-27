import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { setAdminSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { phone, password } = await request.json();

    if (!phone || !password) {
      return NextResponse.json(
        { error: "شماره تلفن و رمز عبور الزامی است" },
        { status: 400 },
      );
    }

    const { data: admin, error } = await supabaseAdmin
      .from("admins")
      .select("*")
      .eq("phone", phone)
      .eq("password", password)
      .maybeSingle();

    if (error || !admin) {
      return NextResponse.json(
        { error: "شماره تلفن یا رمز عبور اشتباه است" },
        { status: 401 },
      );
    }

    await setAdminSession();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
