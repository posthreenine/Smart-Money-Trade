import { useGetStatistics, useGetPairBreakdown } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, TrendingDown, Target, Activity } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell,
} from "recharts";

export default function Statistics() {
  const { data: stats, isLoading: statsLoading } = useGetStatistics();
  const { data: pairBreakdown, isLoading: pairsLoading } = useGetPairBreakdown();

  const isLoading = statsLoading || pairsLoading;

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const chartData = pairBreakdown?.map((p) => ({
    pair: p.pair,
    Wins: p.wins,
    Losses: p.losses,
    "Win Rate %": p.winRate,
  })) || [];

  const metrics = [
    { label: "Total Trades", value: stats?.totalTrades || 0, icon: Activity, suffix: "" },
    { label: "Win Rate", value: `${stats?.winRate?.toFixed(1) || 0}`, icon: Target, suffix: "%" },
    { label: "Avg Risk/Reward", value: `1:${stats?.averageRR?.toFixed(2) || 0}`, icon: TrendingUp, suffix: "" },
    { label: "Profit Factor", value: stats?.profitFactor?.toFixed(2) || 0, icon: TrendingUp, suffix: "x" },
    { label: "Total Wins", value: stats?.wins || 0, icon: TrendingUp, suffix: "" },
    { label: "Total Losses", value: stats?.losses || 0, icon: TrendingDown, suffix: "" },
    { label: "Total P&L", value: `${(stats?.totalPnl || 0) >= 0 ? "+" : ""}${stats?.totalPnl?.toFixed(2) || 0}`, icon: TrendingUp, suffix: "" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight font-mono uppercase">Statistics</h1>
        <div className="text-xs font-mono text-muted-foreground bg-card px-3 py-1 border border-border">
          PERFORMANCE REPORT
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {metrics.slice(0, 4).map(({ label, value, icon: Icon }) => (
          <Card key={label} className="bg-card border-border rounded-none shadow-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Icon className="h-12 w-12 text-primary" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono text-foreground">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 grid-cols-3">
        {metrics.slice(4).map(({ label, value, icon: Icon }) => (
          <Card key={label} className="bg-card border-border rounded-none shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold font-mono ${label === "Total Wins" ? "text-primary" : label === "Total Losses" ? "text-destructive" : typeof value === "string" && value.startsWith("+") ? "text-primary" : typeof value === "string" && value.startsWith("-") ? "text-destructive" : "text-foreground"}`}>
                {value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pair Breakdown Chart */}
      <Card className="bg-card border-border rounded-none shadow-none">
        <CardHeader>
          <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Win/Loss by Pair</CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(215 15% 12%)" vertical={false} />
                <XAxis dataKey="pair" tick={{ fontFamily: "monospace", fontSize: 11, fill: "hsl(215 20% 55%)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontFamily: "monospace", fontSize: 10, fill: "hsl(215 20% 55%)" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "hsl(220 12% 6%)", border: "1px solid hsl(215 15% 15%)", borderRadius: 0, fontFamily: "monospace", fontSize: 12 }}
                  labelStyle={{ color: "hsl(210 20% 98%)", textTransform: "uppercase", marginBottom: 4 }}
                  cursor={{ fill: "hsl(215 15% 12%)" }}
                />
                <Legend wrapperStyle={{ fontFamily: "monospace", fontSize: 11, textTransform: "uppercase" }} />
                <Bar dataKey="Wins" fill="hsl(180 100% 35%)" radius={0} maxBarSize={50} />
                <Bar dataKey="Losses" fill="hsl(0 72% 51%)" radius={0} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-muted-foreground font-mono text-sm">
              No closed trades to display.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pair Table */}
      {pairBreakdown && pairBreakdown.length > 0 && (
        <Card className="bg-card border-border rounded-none shadow-none">
          <CardHeader>
            <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Detailed Pair Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full font-mono text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Pair", "Total", "Wins", "Losses", "Win Rate"].map((h) => (
                    <th key={h} className="text-left text-[10px] uppercase text-muted-foreground py-2 px-3 first:pl-0">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pairBreakdown.map((p) => (
                  <tr key={p.pair} className="hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-3 first:pl-0 font-bold text-foreground">{p.pair}</td>
                    <td className="py-3 px-3 text-muted-foreground">{p.total}</td>
                    <td className="py-3 px-3 text-primary">{p.wins}</td>
                    <td className="py-3 px-3 text-destructive">{p.losses}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-muted h-1.5 max-w-20">
                          <div className="h-full bg-primary" style={{ width: `${p.winRate}%` }} />
                        </div>
                        <span className="text-foreground">{p.winRate.toFixed(1)}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
