import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  useCreateAnalysis,
  useListAnalyses,
  useDeleteAnalysis,
  getListAnalysesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, AlertTriangle, CheckCircle2, Trash2, ImageIcon } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const PAIRS = ["XAUUSD", "EURUSD", "GBPUSD", "BTCUSD", "ETHUSD"];
const TIMEFRAMES = ["M1", "M5", "M15", "M30", "H1", "H4", "D1"];

export default function Analyzer() {
  const [selectedPair, setSelectedPair] = useState<string>("");
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<ReturnType<typeof useListAnalyses>["data"] extends (infer T)[] | undefined ? T : never | null>(null as any);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createAnalysis = useCreateAnalysis();
  const deleteAnalysis = useDeleteAnalysis();
  const { data: analyses, isLoading: analysesLoading } = useListAnalyses();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setUploadedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setCurrentResult(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleAnalyze = () => {
    if (!uploadedFile || !selectedPair || !selectedTimeframe) {
      toast({ title: "Missing fields", description: "Select a pair, timeframe, and upload a chart image.", variant: "destructive" });
      return;
    }

    const formData = new FormData();
    formData.append("image", uploadedFile);
    formData.append("pair", selectedPair);
    formData.append("timeframe", selectedTimeframe);

    createAnalysis.mutate(
      { data: formData as any },
      {
        onSuccess: (result) => {
          setCurrentResult(result as any);
          queryClient.invalidateQueries({ queryKey: getListAnalysesQueryKey() });
          toast({ title: "Analysis complete", description: `${result.pair} ${result.timeframe} analyzed successfully.` });
        },
        onError: (err: any) => {
          toast({
            title: "Analysis failed",
            description: err?.data?.error ?? "Check your GEMINI_API_KEY environment secret.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteAnalysis.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAnalysesQueryKey() });
          if ((currentResult as any)?.id === id) setCurrentResult(null);
        },
      }
    );
  };

  const displayResult = currentResult as any;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight font-mono uppercase">Chart Analyzer</h1>
        <div className="text-xs font-mono text-muted-foreground bg-card px-3 py-1 border border-border">
          GEMINI VISION ENGINE
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Panel */}
        <div className="space-y-4">
          <Card className="bg-card border-border rounded-none shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Configure Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase text-muted-foreground">Pair</label>
                  <Select value={selectedPair} onValueChange={setSelectedPair}>
                    <SelectTrigger className="rounded-none font-mono text-sm bg-background border-border">
                      <SelectValue placeholder="SELECT PAIR" />
                    </SelectTrigger>
                    <SelectContent className="rounded-none bg-card border-border font-mono">
                      {PAIRS.map((p) => (
                        <SelectItem key={p} value={p} className="font-mono">{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase text-muted-foreground">Timeframe</label>
                  <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
                    <SelectTrigger className="rounded-none font-mono text-sm bg-background border-border">
                      <SelectValue placeholder="SELECT TF" />
                    </SelectTrigger>
                    <SelectContent className="rounded-none bg-card border-border font-mono">
                      {TIMEFRAMES.map((tf) => (
                        <SelectItem key={tf} value={tf} className="font-mono">{tf}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Drop Zone */}
              <div
                {...getRootProps()}
                className={`border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/30"
                }`}
              >
                <input {...getInputProps()} />
                {previewUrl ? (
                  <div className="space-y-3">
                    <img src={previewUrl} alt="Chart preview" className="max-h-48 mx-auto object-contain" />
                    <p className="text-xs font-mono text-muted-foreground">{uploadedFile?.name}</p>
                    <p className="text-xs font-mono text-primary">Drop new image to replace</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground" />
                    <div>
                      <p className="text-sm font-mono text-foreground">Drop chart screenshot here</p>
                      <p className="text-xs font-mono text-muted-foreground mt-1">or click to browse • max 10MB</p>
                    </div>
                    <div className="flex gap-2 justify-center flex-wrap">
                      {["PNG", "JPG", "WEBP"].map((f) => (
                        <span key={f} className="text-[10px] font-mono bg-muted text-muted-foreground px-2 py-0.5">{f}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={!uploadedFile || !selectedPair || !selectedTimeframe || createAnalysis.isPending}
                className="w-full rounded-none font-mono uppercase tracking-widest"
              >
                {createAnalysis.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ANALYZING...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    RUN ANALYSIS
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Result Panel */}
        <div className="space-y-4">
          {createAnalysis.isPending && (
            <Card className="bg-card border-primary/40 rounded-none shadow-none border-2">
              <CardContent className="pt-8 pb-8">
                <div className="flex flex-col items-center justify-center gap-4">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <div className="text-center">
                    <p className="font-mono font-bold text-foreground">GEMINI PROCESSING</p>
                    <p className="text-xs font-mono text-muted-foreground mt-1">Analyzing SMC / ICT patterns...</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {displayResult && !createAnalysis.isPending && (
            <Card className={`rounded-none shadow-none border-2 ${displayResult.setupFound ? "border-primary/50 bg-card" : "border-destructive/50 bg-card"}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                    Analysis Result — {displayResult.pair} {displayResult.timeframe}
                  </CardTitle>
                  {displayResult.setupFound ? (
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!displayResult.setupFound ? (
                  <div className="border border-destructive/40 bg-destructive/5 p-6 text-center">
                    <p className="font-mono font-bold text-destructive text-lg">NO VALID SETUP FOUND</p>
                    <p className="text-xs font-mono text-muted-foreground mt-2">No high-confidence SMC setup detected in this chart.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Badge className={`rounded-none font-mono text-xs px-3 py-1 ${displayResult.marketBias?.toLowerCase() === "bullish" ? "bg-primary/20 text-primary border-primary/30" : "bg-destructive/20 text-destructive border-destructive/30"} border`}>
                        {displayResult.marketBias?.toUpperCase() || "NEUTRAL"}
                      </Badge>
                      {displayResult.confidenceScore != null && (
                        <span className="text-xs font-mono text-muted-foreground">
                          CONFIDENCE: <span className="text-foreground font-bold">{displayResult.confidenceScore}%</span>
                        </span>
                      )}
                    </div>

                    {displayResult.detectedPatterns && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-mono uppercase text-muted-foreground">Detected Patterns</p>
                        <div className="flex flex-wrap gap-1">
                          {displayResult.detectedPatterns.split(",").map((p: string, i: number) => (
                            <span key={i} className="text-[10px] font-mono bg-muted text-muted-foreground px-2 py-0.5">{p.trim()}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 text-sm font-mono">
                      {[
                        { label: "Scalping Entry", value: displayResult.scalpingEntry },
                        { label: "Swing Entry", value: displayResult.swingEntry },
                        { label: "Stop Loss", value: displayResult.stopLoss, danger: true },
                        { label: "Risk/Reward", value: displayResult.riskRewardRatio },
                        { label: "TP1", value: displayResult.tp1 },
                        { label: "TP2", value: displayResult.tp2 },
                        { label: "TP3", value: displayResult.tp3 },
                      ].filter(({ value }) => value).map(({ label, value, danger }) => (
                        <div key={label} className="flex flex-col">
                          <span className="text-[10px] text-muted-foreground uppercase">{label}</span>
                          <span className={danger ? "text-destructive" : "text-primary"}>{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {!displayResult && !createAnalysis.isPending && (
            <Card className="bg-card border-border rounded-none shadow-none border-dashed">
              <CardContent className="pt-12 pb-12">
                <div className="text-center text-muted-foreground font-mono">
                  <p className="text-sm">Upload a chart and run analysis</p>
                  <p className="text-xs mt-2">Results will appear here</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* History */}
      <div className="space-y-4">
        <h2 className="text-lg font-mono font-bold tracking-tight uppercase">Analysis History</h2>
        {analysesLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : analyses && analyses.length > 0 ? (
          <div className="space-y-2">
            {analyses.map((a) => (
              <div key={a.id} className="bg-card border border-border p-4 flex items-center justify-between hover:border-primary/30 transition-colors group">
                <div className="flex items-center gap-4 font-mono">
                  <span className="font-bold text-foreground">{a.pair}</span>
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5">{a.timeframe}</span>
                  {a.setupFound ? (
                    <Badge className="rounded-none text-[10px] font-mono bg-primary/20 text-primary border-primary/30 border px-2 py-0.5">
                      {a.marketBias?.toUpperCase()} · {a.confidenceScore}%
                    </Badge>
                  ) : (
                    <Badge className="rounded-none text-[10px] font-mono bg-muted text-muted-foreground border border-border px-2 py-0.5">NO SETUP</Badge>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs font-mono text-muted-foreground">{format(new Date(a.createdAt), "MMM dd, HH:mm")}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(a.id)}
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-border p-8 text-center text-muted-foreground font-mono text-sm">
            No analyses yet. Upload a chart to get started.
          </div>
        )}
      </div>
    </div>
  );
}
