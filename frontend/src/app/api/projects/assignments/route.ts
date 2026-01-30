import { NextRequest, NextResponse } from "next/server";
import { getDb, initDb, sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const db = await getDb();
    const result = await db.query(`
      SELECT up.id, up.user_id, up.project_id, u.name as user_name, u.category, p.name as project_name
      FROM user_projects up
      JOIN users u ON up.user_id = u.id
      JOIN projects p ON up.project_id = p.id
      ORDER BY u.name, p.name
    `);
    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Error fetching assignments:", error);
    return NextResponse.json({ error: "Serverfehler" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const { user_id, project_id } = await request.json();
    const db = await getDb();
    await db
      .request()
      .input("user_id", sql.Int, user_id)
      .input("project_id", sql.Int, project_id)
      .query("INSERT INTO user_projects (user_id, project_id) VALUES (@user_id, @project_id)");

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error creating assignment:", error);
    return NextResponse.json({ error: "Zuweisung konnte nicht erstellt werden" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const { id } = await request.json();
    const db = await getDb();
    await db
      .request()
      .input("id", sql.Int, id)
      .query("DELETE FROM user_projects WHERE id = @id");

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error deleting assignment:", error);
    return NextResponse.json({ error: "Zuweisung konnte nicht gelöscht werden" }, { status: 500 });
  }
}
