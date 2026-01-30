"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Nav } from "@/components/nav";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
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
import { Plus, Trash2, UserPlus, FolderPlus, Link } from "lucide-react";

interface SessionUser {
  id: number;
  name: string;
  category: string;
}

interface User {
  id: number;
  name: string;
  category: string;
}

interface Project {
  id: number;
  name: string;
}

interface Assignment {
  id: number;
  user_id: number;
  project_id: number;
  user_name: string;
  category: string;
  project_name: string;
}

const CATEGORIES = [
  "Leitung ICT",
  "Assistent und Projektsupport ICT",
  "Technik ICT",
  "Applikationen ICT",
  "Service und Support ICT",
  "Personal in Ausbildung",
];

export default function VerwaltungPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  // New user form
  const [newUserName, setNewUserName] = useState("");
  const [newUserCategory, setNewUserCategory] = useState(CATEGORIES[0]);
  const [newUserPassword, setNewUserPassword] = useState("1234");

  // New project form
  const [newProjectName, setNewProjectName] = useState("");

  // Assignment form
  const [assignUserId, setAssignUserId] = useState("");
  const [assignProjectId, setAssignProjectId] = useState("");

  const loadUsers = useCallback(async () => {
    const res = await fetch("/api/users");
    if (res.ok) setUsers(await res.json());
  }, []);

  const loadProjects = useCallback(async () => {
    const res = await fetch("/api/projects");
    if (res.ok) setProjects(await res.json());
  }, []);

  const loadAssignments = useCallback(async () => {
    const res = await fetch("/api/projects/assignments");
    if (res.ok) setAssignments(await res.json());
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          router.push("/");
        } else {
          setCurrentUser(data.user);
          loadUsers();
          loadProjects();
          loadAssignments();
        }
      })
      .catch(() => router.push("/"));
  }, [router, loadUsers, loadProjects, loadAssignments]);

  async function handleAddUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newUserName,
        category: newUserCategory,
        password: newUserPassword,
      }),
    });
    if (res.ok) {
      setNewUserName("");
      setNewUserPassword("1234");
      await loadUsers();
    }
  }

  async function handleAddProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newProjectName }),
    });
    if (res.ok) {
      setNewProjectName("");
      await loadProjects();
    }
  }

  async function handleAddAssignment(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/projects/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: parseInt(assignUserId),
        project_id: parseInt(assignProjectId),
      }),
    });
    if (res.ok) {
      setAssignUserId("");
      setAssignProjectId("");
      await loadAssignments();
    }
  }

  async function handleDeleteAssignment(id: number) {
    if (!confirm("Zuweisung wirklich löschen?")) return;
    const res = await fetch("/api/projects/assignments", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      await loadAssignments();
    }
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Laden...</p>
      </div>
    );
  }

  // Group users by category
  const usersByCategory = users.reduce(
    (acc, user) => {
      if (!acc[user.category]) acc[user.category] = [];
      acc[user.category].push(user);
      return acc;
    },
    {} as Record<string, User[]>
  );

  return (
    <div className="min-h-screen bg-muted/40">
      <Nav userName={currentUser.name} />
      <main className="container mx-auto p-4 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Users Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Benutzer
              </CardTitle>
              <CardDescription>Benutzer verwalten und erstellen</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleAddUser} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div className="space-y-1">
                  <Label htmlFor="userName">Name</Label>
                  <Input
                    id="userName"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="Vor- und Nachname"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="userCategory">Kategorie</Label>
                  <select
                    id="userCategory"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={newUserCategory}
                    onChange={(e) => setNewUserCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="userPassword">Passwort</Label>
                  <Input
                    id="userPassword"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Passwort"
                  />
                </div>
                <Button type="submit" size="sm">
                  <Plus className="mr-1 h-4 w-4" />
                  Hinzufügen
                </Button>
              </form>

              <div className="max-h-[400px] overflow-y-auto space-y-3">
                {Object.entries(usersByCategory).map(([category, categoryUsers]) => (
                  <div key={category}>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                      {category}
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {categoryUsers.map((u) => (
                        <Badge key={u.id} variant="outline" className="text-xs">
                          {u.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Projects Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FolderPlus className="h-5 w-5" />
                Projekte
              </CardTitle>
              <CardDescription>Projekte verwalten und erstellen</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleAddProject} className="flex gap-3 items-end">
                <div className="flex-1 space-y-1">
                  <Label htmlFor="projectName">Projektname</Label>
                  <Input
                    id="projectName"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="Neues Projekt..."
                    required
                  />
                </div>
                <Button type="submit" size="sm">
                  <Plus className="mr-1 h-4 w-4" />
                  Hinzufügen
                </Button>
              </form>

              <div className="flex flex-wrap gap-2">
                {projects.map((p) => (
                  <Badge key={p.id} variant="secondary">
                    {p.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Assignments Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link className="h-5 w-5" />
              Projektzuweisungen
            </CardTitle>
            <CardDescription>Benutzer Projekten zuweisen</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddAssignment} className="flex flex-wrap gap-3 items-end">
              <div className="space-y-1 min-w-[200px]">
                <Label htmlFor="assignUser">Benutzer</Label>
                <select
                  id="assignUser"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={assignUserId}
                  onChange={(e) => setAssignUserId(e.target.value)}
                  required
                >
                  <option value="">Benutzer wählen...</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1 min-w-[200px]">
                <Label htmlFor="assignProject">Projekt</Label>
                <select
                  id="assignProject"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={assignProjectId}
                  onChange={(e) => setAssignProjectId(e.target.value)}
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
              <Button type="submit" size="sm">
                <Plus className="mr-1 h-4 w-4" />
                Zuweisen
              </Button>
            </form>

            {assignments.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                Noch keine Zuweisungen vorhanden.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Benutzer</TableHead>
                    <TableHead>Kategorie</TableHead>
                    <TableHead>Projekt</TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-medium">{a.user_name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {a.category}
                        </Badge>
                      </TableCell>
                      <TableCell>{a.project_name}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteAssignment(a.id)}
                          title="Zuweisung entfernen"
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
