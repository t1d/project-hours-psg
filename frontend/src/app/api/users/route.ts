import { NextRequest, NextResponse } from "next/server";
import { getDb, initDb, sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const db = await getDb();
    const result = await db.query("SELECT id, name, category FROM users ORDER BY category, name");
    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Serverfehler" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const { name, category, password } = await request.json();
    const db = await getDb();
    const result = await db
      .request()
      .input("name", sql.NVarChar, name)
      .input("category", sql.NVarChar, category)
      .input("password", sql.NVarChar, password || "1234")
      .query("INSERT INTO users (name, category, password) OUTPUT INSERTED.id VALUES (@name, @category, @password)");

    return NextResponse.json({ id: result.recordset[0].id, name, category });
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json({ error: "Benutzer konnte nicht erstellt werden" }, { status: 500 });
  }
}
