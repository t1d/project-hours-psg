import { NextRequest, NextResponse } from "next/server";
import { getDb, initDb, sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const db = await getDb();
    const result = await db.query("SELECT id, name FROM projects ORDER BY name");
    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json({ error: "Serverfehler" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const { name } = await request.json();
    const db = await getDb();
    const result = await db
      .request()
      .input("name", sql.NVarChar, name)
      .query("INSERT INTO projects (name) OUTPUT INSERTED.id VALUES (@name)");

    return NextResponse.json({ id: result.recordset[0].id, name });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json({ error: "Projekt konnte nicht erstellt werden" }, { status: 500 });
  }
}
