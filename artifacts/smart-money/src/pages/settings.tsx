import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Shield, Key, Terminal } from "lucide-react";
import { format } from "date-fns";

export default function Settings() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight font-mono uppercase">Settings</h1>
        <div className="text-xs font-mono text-muted-foreground bg-card px-3 py-1 border border-border">
          SYSTEM CONFIG
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Account Info */}
        <Card className="bg-card border-border rounded-none shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Account Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 font-mono">
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-xs uppercase text-muted-foreground">Name</span>
                <span className="text-sm text-foreground">{user?.name || "—"}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-xs uppercase text-muted-foreground">Email</span>
                <span className="text-sm text-foreground">{user?.email || "—"}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-xs uppercase text-muted-foreground">Role</span>
                <Badge className={`rounded-none text-[10px] font-mono ${user?.role === "admin" ? "bg-primary/20 text-primary border-primary/30 border" : "bg-muted text-muted-foreground border-border border"}`}>
                  {user?.role?.toUpperCase() || "USER"}
                </Badge>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs uppercase text-muted-foreground">Member Since</span>
                <span className="text-sm text-muted-foreground">
                  {user?.createdAt ? format(new Date(user.createdAt), "MMM dd, yyyy") : "—"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Key Config */}
        <Card className="bg-card border-border rounded-none shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Key className="h-4 w-4 text-primary" />
              <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Gemini API Configuration</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border border-border p-4 space-y-3 font-mono text-sm">
              <p className="text-muted-foreground text-xs">
                To enable chart analysis with Gemini Vision, add your Gemini API key as an environment secret.
              </p>
              <div className="bg-background border border-border p-3 space-y-1">
                <p className="text-[10px] text-muted-foreground uppercase">Steps:</p>
                <ol className="text-xs text-foreground space-y-1 list-decimal list-inside">
                  <li>Go to the <span className="text-primary">Secrets</span> panel in Replit</li>
                  <li>Create a new secret named <span className="text-primary font-bold">GEMINI_API_KEY</span></li>
                  <li>Paste your Gemini API key as the value</li>
                  <li>Restart the API server workflow</li>
                </ol>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Terminal className="h-3 w-3" />
                <span>Get your key at <span className="text-primary">ai.google.dev</span></span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="bg-card border-border rounded-none shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Security</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-xs uppercase text-muted-foreground">Auth Method</span>
                <span className="text-xs text-foreground">JWT (7-day expiry)</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-xs uppercase text-muted-foreground">Password Hashing</span>
                <span className="text-xs text-foreground">bcrypt (12 rounds)</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs uppercase text-muted-foreground">Session Storage</span>
                <span className="text-xs text-foreground">localStorage</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Info */}
        <Card className="bg-card border-border rounded-none shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-primary" />
              <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">System Info</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 font-mono text-sm">
              {[
                { label: "Platform", value: "Smart Money Terminal v1.0.0" },
                { label: "AI Engine", value: "Google Gemini 2.0 Flash" },
                { label: "Database", value: "PostgreSQL + Drizzle ORM" },
                { label: "Backend", value: "Node.js + Express 5" },
                { label: "Frontend", value: "React + Vite + Tailwind" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                  <span className="text-xs uppercase text-muted-foreground">{label}</span>
                  <span className="text-xs text-foreground">{value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
