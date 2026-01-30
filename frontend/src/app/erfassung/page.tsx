"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Nav } from "@/components/nav";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Trash2, Plus } from "lucide-react";

interface SessionUser {
  id: number;
  name: string;
  category: string;
}

interface Project {
  id: number;
  name: string;
}

interface Entry {
  id: number;
  user_id: number;
  project_id: number;
  entry_date: string;
  type: string;
  role: string;
  hours: number;
  user_name: string;
  project_name: string;
  created_at: string;
}

export default function ErfassungPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);

  // Form state
  const [projectId, setProjectId] = useState("");
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split("T")[0]);
  const [type, setType] = useState("Intern");
  const [role, setRole] = useState("Projektmitarbeit");
  const [hours, setHours] = useState("1");
  const [submitting, setSubmitting] = useState(false);

  const loadEntries = useCallback(async () => {
    const res = await fetch("/api/entries");
    if (res.ok) setEntries(await res.json());
  }, []);

  const loadProjects = useCallback(async () => {
    const res = await fetch("/api/projects");
    if (res.ok) setProjects(await res.json());
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          router.push("/");
        } else {
          setUser(data.user);
          loadProjects();
          loadEntries();
        }
      })
      .catch(() => router.push("/"));
  }, [router, loadProjects, loadEntries]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: parseInt(projectId),
          entry_date: entryDate,
          type,
          role,
          hours: parseFloat(hours),
        }),
      });

      if (res.ok) {
        setHours("1");
        await loadEntries();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Eintrag wirklich löschen?")) return;

    const res = await fetch("/api/entries", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    if (res.ok) {
      await loadEntries();
    }
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("de-CH", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  // Calculate total hours
  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Laden...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <Nav userName={user.name} />
      <main className="container mx-auto p-4 space-y-6">
        {/* Entry Form */}
        <Card>
          <CardHeader>
            <CardTitle>Stunden erfassen</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
              <div className="space-y-2">
                <Label htmlFor="project">Projekt</Label>
                <select
                  id="project"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  required
                >
                  <option value="">Projekt wählen...</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Datum</Label>
                <Input
                  id="date"
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Art</Label>
                <select
                  id="type"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="Intern">Intern</option>
                  <option value="Extern">Extern</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rolle</Label>
                <select
                  id="role"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="Projektmitarbeit">Projektmitarbeit</option>
                  <option value="Projektleitung">Projektleitung</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="hours">Stunden</Label>
                <Input
                  id="hours"
                  type="number"
                  step="0.25"
                  min="0.25"
                  max="24"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" disabled={submitting}>
                <Plus className="mr-2 h-4 w-4" />
                Erfassen
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Entries Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Meine Einträge</CardTitle>
            <Badge variant="secondary" className="text-base">
              Total: {totalHours.toFixed(2)} Stunden
            </Badge>
          </CardHeader>
          <CardContent>
            {entries.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Noch keine Einträge vorhanden. Erfasse deine ersten Projektstunden.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Datum</TableHead>
                    <TableHead>Projekt</TableHead>
                    <TableHead>Art</TableHead>
                    <TableHead>Rolle</TableHead>
                    <TableHead className="text-right">Stunden</TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{formatDate(entry.entry_date)}</TableCell>
                      <TableCell className="font-medium">{entry.project_name}</TableCell>
                      <TableCell>
                        <Badge variant={entry.type === "Intern" ? "secondary" : "default"}>
                          {entry.type}
                        </Badge>
                      </TableCell>
                      <TableCell>{entry.role}</TableCell>
                      <TableCell className="text-right font-mono">{entry.hours.toFixed(2)}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(entry.id)}
                          title="Eintrag löschen"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
