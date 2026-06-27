import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { getAdminSession } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const params = await context.params;
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select("*")
    .eq("tracking_code", params.id)
    .maybeSingle();
  console.log("PARAM ID:", params.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const params = await context.params;
  const isAdmin = await getAdminSession();
  if (!isAdmin)
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  const body = await request.json();
  const { data, error } = await supabaseAdmin
    .from("orders")
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq("id", params.id)
    .select()
    .single();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const params = await context.params;
  const isAdmin = await getAdminSession();
  if (!isAdmin)
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });

  const { error } = await supabaseAdmin
    .from("orders")
    .delete()
    .eq("id", params.id);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
