"use client";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type UserInfo = { id: number; email: string; role: "admin" | "member"; tenant: { id: number; slug: string; name: string; plan: "free" | "pro" } };
type Note = { id: number; title: string; content: string };

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  const headers = useMemo(() => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }), [token]);

  async function login() {
    setError(null);
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Login failed");
      return;
    }
    setToken(data.token);
    setUser(data.user);
  }

  async function loadNotes() {
    if (!token) return;
    const res = await fetch("/api/notes", { headers });
    const data = await res.json();
    if (res.ok) setNotes(data.notes);
  }

  async function createNote() {
    const res = await fetch("/api/notes", { method: "POST", headers, body: JSON.stringify({ title, content }) });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create note");
      return;
    }
    setTitle("");
    setContent("");
    loadNotes();
  }

  async function deleteNote(id: number) {
    await fetch(`/api/notes/${id}`, { method: "DELETE", headers });
    loadNotes();
  }

  async function upgrade() {
    if (!user) return;
    const res = await fetch(`/api/tenants/${user.tenant.slug}/upgrade`, { method: "POST", headers });
    const data = await res.json();
    if (res.ok) setUser({ ...user, tenant: { ...user.tenant, plan: data.tenant.plan } });
  }

  useEffect(() => {
    loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const showUpgrade = user && user.tenant.plan === "free" && notes.length >= 3;

  return (
    <div className="max-w-3xl mx-auto p-6 flex flex-col gap-6">
      {!user ? (
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Input placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input placeholder="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button onClick={login}>Login</Button>
          </CardContent>
          {error && <div className="text-red-600 px-6 pb-4">{error}</div>}
          <div className="px-6 pb-6 text-sm text-muted-foreground">Test accounts: admin@acme.test, user@acme.test, admin@globex.test, user@globex.test (password: password)</div>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Notes - {user.tenant.name} ({user.tenant.plan})</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex gap-2">
                <Input placeholder="title" value={title} onChange={(e) => setTitle(e.target.value)} />
                <Input placeholder="content" value={content} onChange={(e) => setContent(e.target.value)} />
                <Button onClick={createNote}>Create</Button>
                {showUpgrade && user.role === "admin" && (
                  <Button variant="secondary" onClick={upgrade}>Upgrade to Pro</Button>
                )}
              </div>
              {error && <div className="text-red-600">{error}</div>}
              <ul className="flex flex-col gap-2">
                {notes.map((n) => (
                  <li key={n.id} className="flex items-center justify-between border rounded-md p-2">
                    <div>
                      <div className="font-medium">{n.title}</div>
                      <div className="text-sm text-muted-foreground">{n.content}</div>
                    </div>
                    <Button variant="outline" onClick={() => deleteNote(n.id)}>Delete</Button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
