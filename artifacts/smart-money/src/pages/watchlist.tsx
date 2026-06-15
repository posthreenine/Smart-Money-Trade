import { useState } from "react";
import {
  useListWatchlist,
  useAddToWatchlist,
  useRemoveFromWatchlist,
  useUpdateWatchlistItem,
  getListWatchlistQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Plus, Trash2, Pencil, Eye, Bell } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const PAIRS = ["XAUUSD", "EURUSD", "GBPUSD", "BTCUSD", "ETHUSD"];
const TIMEFRAMES = ["M1", "M5", "M15", "M30", "H1", "H4", "D1"];

export default function Watchlist() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ pair: "", timeframe: "H1", note: "", alertPrice: "" });

  const { data: items, isLoading } = useListWatchlist();
  const addItem = useAddToWatchlist();
  const removeItem = useRemoveFromWatchlist();
  const updateItem = useUpdateWatchlistItem();

  const handleAdd = () => {
    if (!form.pair || !form.timeframe) {
      toast({ title: "Select a pair and timeframe", variant: "destructive" });
      return;
    }
    addItem.mutate(
      { data: { pair: form.pair, timeframe: form.timeframe, note: form.note || null, alertPrice: form.alertPrice || null } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListWatchlistQueryKey() });
          setAddOpen(false);
          setForm({ pair: "", timeframe: "H1", note: "", alertPrice: "" });
          toast({ title: "Added to watchlist" });
        },
      }
    );
  };

  const handleUpdate = () => {
    if (!editItem) return;
    updateItem.mutate(
      { id: editItem.id, data: { note: editItem.note, alertPrice: editItem.alertPrice } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListWatchlistQueryKey() });
          setEditItem(null);
          toast({ title: "Watchlist updated" });
        },
      }
    );
  };

  const handleRemove = (id: number) => {
    removeItem.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListWatchlistQueryKey() });
        toast({ title: "Removed from watchlist" });
      },
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight font-mono uppercase">Watchlist</h1>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-none font-mono uppercase tracking-widest text-xs">
              <Plus className="mr-2 h-3 w-3" /> Watch Pair
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border rounded-none max-w-sm">
            <DialogHeader>
              <DialogTitle className="font-mono uppercase tracking-widest text-sm">Add to Watchlist</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">Pair *</Label>
                <Select value={form.pair} onValueChange={(v) => setForm({ ...form, pair: v })}>
                  <SelectTrigger className="rounded-none font-mono text-sm bg-background border-border">
                    <SelectValue placeholder="Select pair" />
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
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-none bg-card border-border font-mono">
                    {TIMEFRAMES.map((tf) => <SelectItem key={tf} value={tf}>{tf}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">Alert Price</Label>
                <Input className="rounded-none font-mono bg-background border-border" placeholder="e.g. 2050.00" value={form.alertPrice} onChange={(e) => setForm({ ...form, alertPrice: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">Note</Label>
                <Input className="rounded-none font-mono bg-background border-border" placeholder="Analysis note..." value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
              <Button onClick={handleAdd} disabled={addItem.isPending} className="w-full rounded-none font-mono uppercase">
                {addItem.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                ADD TO WATCHLIST
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : items && items.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="bg-card border-border rounded-none shadow-none hover:border-primary/30 transition-colors group">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-primary" />
                    <CardTitle className="font-mono font-bold text-foreground text-base">{item.pair}</CardTitle>
                    <span className="text-xs font-mono bg-muted text-muted-foreground px-2 py-0.5">{item.timeframe}</span>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={() => setEditItem({ ...item })}>
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => handleRemove(item.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {item.alertPrice && (
                  <div className="flex items-center gap-2">
                    <Bell className="h-3 w-3 text-primary" />
                    <span className="text-xs font-mono text-muted-foreground">Alert:</span>
                    <span className="text-xs font-mono text-foreground">{item.alertPrice}</span>
                  </div>
                )}
                {item.note && (
                  <p className="text-xs font-mono text-muted-foreground border-l border-border pl-3">{item.note}</p>
                )}
                <p className="text-[10px] font-mono text-muted-foreground">
                  Added {format(new Date(item.createdAt), "MMM dd, yyyy")}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-border p-12 text-center text-muted-foreground font-mono">
          <Eye className="h-10 w-10 mx-auto mb-4 opacity-30" />
          <p className="text-sm">No pairs being watched.</p>
          <p className="text-xs mt-2">Add pairs you want to monitor for setups.</p>
        </div>
      )}

      {/* Edit Dialog */}
      {editItem && (
        <Dialog open={!!editItem} onOpenChange={() => setEditItem(null)}>
          <DialogContent className="bg-card border-border rounded-none max-w-sm">
            <DialogHeader>
              <DialogTitle className="font-mono uppercase tracking-widest text-sm">Edit — {editItem.pair}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">Alert Price</Label>
                <Input className="rounded-none font-mono bg-background border-border" value={editItem.alertPrice || ""} onChange={(e) => setEditItem({ ...editItem, alertPrice: e.target.value })} placeholder="e.g. 2050.00" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase text-muted-foreground">Note</Label>
                <Input className="rounded-none font-mono bg-background border-border" value={editItem.note || ""} onChange={(e) => setEditItem({ ...editItem, note: e.target.value })} />
              </div>
              <Button onClick={handleUpdate} disabled={updateItem.isPending} className="w-full rounded-none font-mono uppercase">
                {updateItem.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                UPDATE
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
