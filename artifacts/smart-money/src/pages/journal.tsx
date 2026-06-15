import { useState } from "react";
import {
  useListJournalEntries,
  useCreateJournalEntry,
  useUpdateJournalEntry,
  useDeleteJournalEntry,
  getListJournalEntriesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Pencil, Trash2, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const PAIRS = ["XAUUSD", "EURUSD", "GBPUSD", "BTCUSD", "ETHUSD"];
const TIMEFRAMES = ["M1", "M5", "M15", "M30", "H1", "H4", "D1"];

export default function Journal() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<any>(null);

  const { data: entries, isLoading } = useListJournalEntries();
  const createEntry = useCreateJournalEntry();
  const updateEntry = useUpdateJournalEntry();
  const deleteEntry = useDeleteJournalEntry();

  const [form, setForm] = useState({
    pair: "", timeframe: "", entryPrice: "", stopLoss: "", tp1: "", tp2: "", tp3: "",
    direction: "Buy", result: "", pnl: "", notes: "", tradeDate: new Date().toISOString().slice(0, 16),
  });

  const resetForm = () => setForm({
    pair: "", timeframe: "", entryPrice: "", stopLoss: "", tp1: "", tp2: "", tp3: "",
    direction: "Buy", result: "", pnl: "", notes: "", tradeDate: new Date().toISOString().slice(0, 16),
  });

  const handleCreate = () => {
    if (!form.pair || !form.timeframe || !form.entryPrice || !form.stopLoss || !form.tp1) {
      toast({ title: "Missing fields", description: "Fill all required fields.", variant: "destructive" });
      return;
    }
    createEntry.mutate(
      {
        data: {
          pair: form.pair, timeframe: form.timeframe, entryPrice: form.entryPrice,
          stopLoss: form.stopLoss, tp1: form.tp1, tp2: form.tp2 || null, tp3: form.tp3 || null,
          direction: form.direction, result: form.result || null, pnl: form.pnl || null,
          notes: form.notes || null, tradeDate: new Date(form.tradeDate).toISOString(),
        } as any,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListJournalEntriesQueryKey() });
          setAddOpen(false);
          resetForm();
          toast({ title: "Entry added to journal" });
        },
      }
    );
  };

  const handleUpdate = () => {
    if (!editEntry) return;
    updateEntry.mutate(
      { id: editEntry.id, data: { result: editEntry.result, pnl: editEntry.pnl, notes: editEntry.notes } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListJournalEntriesQueryKey() });
          setEditEntry(null);
          toast({ title: "Entry updated" });
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteEntry.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListJournalEntriesQueryKey() });
        toast({ title: "Entry deleted" });
      },
    });
  };

  const resultColor = (r: string | null) => {
    if (r === "Win") return "text-primary";
    if (r === "Loss") return "text-destructive";
    return "text-muted-foreground";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight font-mono uppercase">Trade Journal</h1>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-none font-mono uppercase tracking-widest text-xs">
              <Plus className="mr-2 h-3 w-3" /> New Entry
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border rounded-none max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-mono uppercase tracking-widest text-sm">Log Trade</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">Pair *</Label>
                  <Select value={form.pair} onValueChange={(v) => setForm({ ...form, pair: v })}>
                    <SelectTrigger className="rounded-none font-mono text-sm bg-background border-border">
                      <SelectValue placeholder="Pair" />
                    </SelectTrigger>
                    <SelectContent className="rounded-none bg-card border-border font-mono">
                      {PAIRS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">Timeframe *</Label>
                  <Select value={form.timeframe} onValueChange={(v) => setForm({ ...form, timeframe: v })}>
                    <SelectTrigger className="rounded-none font-mono text-sm bg-background border-border">
                      <SelectValue placeholder="TF" />
                    </SelectTrigger>
                    <SelectContent className="rounded-none bg-card border-border font-mono">
                      {TIMEFRAMES.map((tf) => <SelectItem key={tf} value={tf}>{tf}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">Direction *</Label>
                  <Select value={form.direction} onValueChange={(v) => setForm({ ...form, direction: v })}>
                    <SelectTrigger className="rounded-none font-mono text-sm bg-background border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-none bg-card border-border font-mono">
                      <SelectItem value="Buy">Buy</SelectItem>
                      <SelectItem value="Sell">Sell</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">Entry Price *</Label>
                  <Input className="rounded-none font-mono bg-background border-border" placeholder="e.g. 1.2345" value={form.entryPrice} onChange={(e) => setForm({ ...form, entryPrice: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">Stop Loss *</Label>
                  <Input className="rounded-none font-mono bg-background border-border text-sm" placeholder="SL" value={form.stopLoss} onChange={(e) => setForm({ ...form, stopLoss: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">TP1 *</Label>
                  <Input className="rounded-none font-mono bg-background border-border text-sm" placeholder="TP1" value={form.tp1} onChange={(e) => setForm({ ...form, tp1: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">TP2</Label>
                  <Input className="rounded-none font-mono bg-background border-border text-sm" placeholder="TP2" value={form.tp2} onChange={(e) => setForm({ ...form, tp2: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">Result</Label>
                  <Select value={form.result} onValueChange={(v) => setForm({ ...form, result: v })}>
                    <SelectTrigger className="rounded-none font-mono text-sm bg-background border-border">
                      <SelectValue placeholder="Open" />
                    </SelectTrigger>
                    <SelectContent className="rounded-none bg-card border-border font-mono">
                      <SelectItem value="Open">Open</SelectItem>
                      <SelectItem value="Win">Win</SelectItem>
                      <SelectItem value="Loss">Loss</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase text-muted-foreground">P&amp;L</Label>
                  <Input className="rounded-none font-mono bg-background border-border" placeholder="e.g. +120.50" value={form.pnl} onChange={(e) => setForm({ ...form, pnl: e.target.value })} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">Trade Date</Label>
                <Input type="datetime-local" className="rounded-none font-mono bg-background border-border" value={form.tradeDate} onChange={(e) => setForm({ ...form, tradeDate: e.target.value })} />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">Notes</Label>
                <Textarea className="rounded-none font-mono bg-background border-border text-sm" placeholder="Trade notes..." rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>

              <Button onClick={handleCreate} disabled={createEntry.isPending} className="w-full rounded-none font-mono uppercase tracking-widest">
                {createEntry.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                LOG TRADE
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : entries && entries.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full font-mono text-sm border-collapse">
            <thead>
              <tr className="border-b border-border">
                {["Pair", "TF", "Direction", "Entry", "SL", "TP1", "Result", "P&L", "Date", ""].map((h) => (
                  <th key={h} className="text-left text-[10px] uppercase text-muted-foreground py-3 px-3 first:pl-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {entries.map((e) => (
                <tr key={e.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="py-3 px-3 first:pl-0 font-bold text-foreground">{e.pair}</td>
                  <td className="py-3 px-3 text-muted-foreground">{e.timeframe}</td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1">
                      {e.direction === "Buy" ? <TrendingUp className="h-3 w-3 text-primary" /> : <TrendingDown className="h-3 w-3 text-destructive" />}
                      <span className={e.direction === "Buy" ? "text-primary" : "text-destructive"}>{e.direction}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-foreground">{e.entryPrice}</td>
                  <td className="py-3 px-3 text-destructive">{e.stopLoss}</td>
                  <td className="py-3 px-3 text-primary">{e.tp1}</td>
                  <td className="py-3 px-3">
                    <span className={resultColor(e.result)}>{e.result || "OPEN"}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={e.pnl ? (parseFloat(e.pnl) >= 0 ? "text-primary" : "text-destructive") : "text-muted-foreground"}>
                      {e.pnl || "—"}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-muted-foreground text-xs">{format(new Date(e.tradeDate), "MMM dd, yyyy")}</td>
                  <td className="py-3 px-3">
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={() => setEditEntry({ ...e })}>
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(e.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed border-border p-12 text-center text-muted-foreground font-mono">
          <p className="text-sm">No journal entries yet.</p>
          <p className="text-xs mt-2">Log your first trade to get started.</p>
        </div>
      )}

      {/* Edit Dialog */}
      {editEntry && (
        <Dialog open={!!editEntry} onOpenChange={() => setEditEntry(null)}>
          <DialogContent className="bg-card border-border rounded-none max-w-md">
            <DialogHeader>
              <DialogTitle className="font-mono uppercase tracking-widest text-sm">Update Trade — {editEntry.pair}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">Result</Label>
                <Select value={editEntry.result || ""} onValueChange={(v) => setEditEntry({ ...editEntry, result: v })}>
                  <SelectTrigger className="rounded-none font-mono text-sm bg-background border-border">
                    <SelectValue placeholder="Select result" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none bg-card border-border font-mono">
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="Win">Win</SelectItem>
                    <SelectItem value="Loss">Loss</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">P&amp;L</Label>
                <Input className="rounded-none font-mono bg-background border-border" value={editEntry.pnl || ""} onChange={(e) => setEditEntry({ ...editEntry, pnl: e.target.value })} placeholder="+120.50" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">Notes</Label>
                <Textarea className="rounded-none font-mono bg-background border-border text-sm" rows={3} value={editEntry.notes || ""} onChange={(e) => setEditEntry({ ...editEntry, notes: e.target.value })} />
              </div>
              <Button onClick={handleUpdate} disabled={updateEntry.isPending} className="w-full rounded-none font-mono uppercase">
                {updateEntry.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                UPDATE
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
