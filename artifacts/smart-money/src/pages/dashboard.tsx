import { useGetStatistics, useGetRecentAnalyses, useListJournalEntries } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { Loader2, TrendingUp, TrendingDown, Target, Activity, AlertCircle } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetStatistics();
  const { data: analyses, isLoading: analysesLoading } = useGetRecentAnalyses();
  const { data: journalEntries, isLoading: journalLoading } = useListJournalEntries();

  const isLoading = statsLoading || analysesLoading || journalLoading;

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const recentJournalEntries = journalEntries?.slice(0, 5) || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight font-mono uppercase">System Overview</h1>
        <div className="text-sm font-mono text-muted-foreground bg-card px-3 py-1 border border-border">
          STATUS: <span className="text-primary font-bold">ONLINE</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card border-border rounded-none shadow-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity className="h-12 w-12 text-primary" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Total Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-foreground">{stats?.totalTrades || 0}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border rounded-none shadow-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Target className="h-12 w-12 text-primary" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Win Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-primary">{stats?.winRate?.toFixed(1) || 0}%</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border rounded-none shadow-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp className="h-12 w-12 text-primary" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Average R:R</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono text-foreground">1:{stats?.averageRR?.toFixed(2) || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border rounded-none shadow-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp className="h-12 w-12 text-primary" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Total P&L</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold font-mono ${(stats?.totalPnl || 0) >= 0 ? "text-primary" : "text-destructive"}`}>
              {(stats?.totalPnl || 0) >= 0 ? "+" : ""}{stats?.totalPnl?.toFixed(2) || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Analyses Feed */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-mono font-bold tracking-tight uppercase">Recent Intelligence</h2>
            <Link href="/analyzer" className="text-xs font-mono text-primary hover:underline">RUN ANALYSIS &gt;</Link>
          </div>
          
          <div className="space-y-3">
            {analyses && analyses.length > 0 ? (
              analyses.map((analysis) => (
                <div key={analysis.id} className="bg-card border border-border p-4 hover:border-primary/50 transition-colors group">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-foreground">{analysis.pair}</span>
                      <span className="text-xs font-mono bg-muted text-muted-foreground px-2 py-0.5">{analysis.timeframe}</span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">
                      {format(new Date(analysis.createdAt), "MMM dd, HH:mm")}
                    </span>
                  </div>
                  
                  {analysis.setupFound ? (
                    <div className="grid grid-cols-2 gap-2 mt-3 text-sm font-mono">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground uppercase">Bias</span>
                        <span className={analysis.marketBias?.toLowerCase() === 'bullish' ? 'text-primary' : analysis.marketBias?.toLowerCase() === 'bearish' ? 'text-destructive' : 'text-foreground'}>
                          {analysis.marketBias}
                        </span>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="text-[10px] text-muted-foreground uppercase">Confidence</span>
                        <span className="text-foreground">{analysis.confidenceScore}%</span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center gap-2 text-xs font-mono text-muted-foreground">
                      <AlertCircle className="h-3 w-3" />
                      NO VALID SETUP DETECTED
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="border border-dashed border-border p-8 text-center text-muted-foreground font-mono text-sm">
                No analyses found in database.
              </div>
            )}
          </div>
        </div>

        {/* Recent Journal Entries */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-mono font-bold tracking-tight uppercase">Trade Ledger</h2>
            <Link href="/journal" className="text-xs font-mono text-primary hover:underline">VIEW ALL &gt;</Link>
          </div>
          
          <div className="space-y-3">
            {recentJournalEntries && recentJournalEntries.length > 0 ? (
              recentJournalEntries.map((entry) => (
                <div key={entry.id} className="bg-card border border-border p-4 hover:border-primary/50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-foreground">{entry.pair}</span>
                      <span className={`text-xs font-mono px-2 py-0.5 ${entry.direction === 'Buy' ? 'bg-primary/20 text-primary' : 'bg-destructive/20 text-destructive'}`}>
                        {entry.direction.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">
                      {format(new Date(entry.tradeDate), "MMM dd")}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3 text-sm font-mono">
                    <div className="flex gap-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground uppercase">Entry</span>
                        <span>{entry.entryPrice}</span>
                      </div>
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-[10px] text-muted-foreground uppercase">Result</span>
                      <span className={
                        entry.result === 'Win' ? 'text-primary' : 
                        entry.result === 'Loss' ? 'text-destructive' : 
                        'text-foreground'
                      }>
                        {entry.result || 'OPEN'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="border border-dashed border-border p-8 text-center text-muted-foreground font-mono text-sm">
                Ledger is empty.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
