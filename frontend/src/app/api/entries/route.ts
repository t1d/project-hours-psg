import { NextRequest, NextResponse } from "next/server";
import { getDb, initDb, sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const db = await getDb();

    // Only show entries for the logged-in user
    const result = await db
      .request()
      .input("user_id", sql.Int, session.id)
      .query(`
        SELECT e.id, e.user_id, e.project_id, e.entry_date, e.type, e.role, e.hours, e.created_at,
               u.name as user_name, p.name as project_name
        FROM entries e
        JOIN users u ON e.user_id = u.id
        JOIN projects p ON e.project_id = p.id
        WHERE e.user_id = @user_id
        ORDER BY e.entry_date DESC, e.created_at DESC
      `);
    return NextResponse.json(result.recordset);
  } catch (error) {
    console.error("Error fetching entries:", error);
    return NextResponse.json({ error: "Serverfehler" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const { project_id, entry_date, type, role, hours } = await request.json();
    const db = await getDb();

    const result = await db
      .request()
      .input("user_id", sql.Int, session.id)
      .input("project_id", sql.Int, project_id)
      .input("entry_date", sql.Date, entry_date)
      .input("type", sql.NVarChar, type)
      .input("role", sql.NVarChar, role)
      .input("hours", sql.Decimal(5, 2), hours)
      .query(`
        INSERT INTO entries (user_id, project_id, entry_date, type, role, hours)
        OUTPUT INSERTED.id
        VALUES (@user_id, @project_id, @entry_date, @type, @role, @hours)
      `);

    return NextResponse.json({ id: result.recordset[0].id });
  } catch (error) {
    console.error("Error creating entry:", error);
    return NextResponse.json({ error: "Eintrag konnte nicht erstellt werden" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });

  try {
    await initDb();
    const { id } = await request.json();
    const db = await getDb();

    // Only allow deleting own entries
    const result = await db
      .request()
      .input("id", sql.Int, id)
      .input("user_id", sql.Int, session.id)
      .query("DELETE FROM entries WHERE id = @id AND user_id = @user_id");

    if (result.rowsAffected[0] === 0) {
      return NextResponse.json({ error: "Eintrag nicht gefunden oder nicht berechtigt" }, { status: 403 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error deleting entry:", error);
    return NextResponse.json({ error: "Eintrag konnte nicht gelöscht werden" }, { status: 500 });
  }
}
