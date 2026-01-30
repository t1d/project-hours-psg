import { NextRequest, NextResponse } from "next/server";
import { getDb, initDb, sql } from "@/lib/db";
import { setSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    await initDb();
    const { name, password } = await request.json();

    const db = await getDb();
    const result = await db
      .request()
      .input("name", sql.NVarChar, name)
      .input("password", sql.NVarChar, password)
      .query("SELECT id, name, category FROM users WHERE name = @name AND password = @password");

    if (result.recordset.length === 0) {
      return NextResponse.json({ error: "Ungültige Anmeldedaten" }, { status: 401 });
    }

    const user = result.recordset[0];
    await setSession({ id: user.id, name: user.name, category: user.category });

    return NextResponse.json({ user: { id: user.id, name: user.name, category: user.category } });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Serverfehler" }, { status: 500 });
  }
}
