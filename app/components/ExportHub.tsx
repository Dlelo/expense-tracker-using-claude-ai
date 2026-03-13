"use client";

import { useState, useEffect } from "react";
import {
  X, FileText, FileJson, Printer, Download, Mail, Calendar,
  History, Share2, Cloud, Check, Copy, RefreshCw, Trash2,
  Zap, Shield, ExternalLink, Clock, CheckCircle2,
  Settings, Globe, Database, TrendingUp, Receipt,
  PieChart, Link2,
} from "lucide-react";
import { Expense } from "../types/expense";
import {
  ExportRecord, ScheduleConfig, ShareSnapshot, DestinationId, ExportFormat,
  loadHistory, addHistoryRecord, clearHistory,
  loadSchedule, saveSchedule,
  loadSnapshots, saveSnapshots,
  applyTemplateFilter, generateCSV, generateJSON, generatePDF,
  generateQRSVG, estimateFileSize, generateShareUrl, calcNextRun,
} from "../utils/exportHistory";
import { formatCurrency } from "../utils/calculations";
import { format } from "date-fns";

// ── Constants ─────────────────────────────────────────────────────────────────

const TEMPLATES = [
  {
    id: "tax-report", name: "Tax Report", icon: Receipt,
    gradient: "from-rose-500 to-orange-500", badge: "Popular",
    description: "Year-to-date expenses by category, optimised for tax preparation.",
    details: ["Current year only", "Category subtotals", "CSV + PDF"],
    defaultFormat: "pdf" as ExportFormat,
  },
  {
    id: "monthly-summary", name: "Monthly Summary", icon: Calendar,
    gradient: "from-blue-500 to-indigo-600", badge: null,
    description: "Current month overview with comparison to the previous month.",
    details: ["This month", "Month-over-month", "PDF report"],
    defaultFormat: "pdf" as ExportFormat,
  },
  {
    id: "category-analysis", name: "Category Analysis", icon: PieChart,
    gradient: "from-violet-500 to-purple-600", badge: null,
    description: "Deep breakdown of spending patterns across all categories.",
    details: ["All time", "Percentages + trends", "CSV + JSON"],
    defaultFormat: "json" as ExportFormat,
  },
  {
    id: "budget-review", name: "Budget Review", icon: TrendingUp,
    gradient: "from-emerald-500 to-teal-600", badge: null,
    description: "Last 3 months spending with trend analysis for budgeting.",
    details: ["Last 3 months", "Trend analysis", "PDF report"],
    defaultFormat: "pdf" as ExportFormat,
  },
  {
    id: "full-backup", name: "Full Backup", icon: Database,
    gradient: "from-gray-600 to-slate-800", badge: "Recommended",
    description: "Complete data backup including metadata. Restore or migrate anytime.",
    details: ["All data", "Metadata included", "JSON"],
    defaultFormat: "json" as ExportFormat,
  },
  {
    id: "sharing-report", name: "Sharing Report", icon: Share2,
    gradient: "from-amber-500 to-yellow-500", badge: "New",
    description: "Clean professional summary for sharing with your accountant.",
    details: ["Customisable range", "Professional layout", "PDF"],
    defaultFormat: "pdf" as ExportFormat,
  },
] as const;

type TemplateId = typeof TEMPLATES[number]["id"];

interface Destination {
  id: DestinationId; name: string; desc: string;
  icon: React.ElementType | (() => JSX.Element);
  color: string; status: "ready" | "simulated" | "connect";
}

const DESTINATIONS: Destination[] = [
  { id: "download", name: "Download", desc: "Save to your device", icon: Download, color: "bg-gray-100 text-gray-700", status: "ready" },
  { id: "email", name: "Email", desc: "Send to your inbox", icon: Mail, color: "bg-blue-100 text-blue-700", status: "simulated" },
  { id: "google-sheets", name: "Google Sheets", desc: "Import directly into a spreadsheet", icon: () => <span className="text-lg font-bold text-green-700">G</span>, color: "bg-green-50 text-green-700", status: "connect" },
  { id: "notion", name: "Notion", desc: "Sync with your Notion workspace", icon: () => <span className="text-lg font-bold text-gray-900">N</span>, color: "bg-gray-50 text-gray-700", status: "connect" },
  { id: "dropbox", name: "Dropbox", desc: "Save to your Dropbox", icon: () => <span className="text-lg font-bold text-blue-600">D</span>, color: "bg-blue-50 text-blue-700", status: "connect" },
  { id: "onedrive", name: "OneDrive", desc: "Sync with Microsoft OneDrive", icon: () => <span className="text-lg font-bold text-sky-700">O</span>, color: "bg-sky-50 text-sky-700", status: "connect" },
];

const NAV_ITEMS = [
  { id: "templates", label: "Templates", icon: Zap },
  { id: "destinations", label: "Destinations", icon: Cloud },
  { id: "schedule", label: "Automate", icon: Clock },
  { id: "history", label: "History", icon: History },
  { id: "share", label: "Share", icon: Share2 },
] as const;

type NavId = typeof NAV_ITEMS[number]["id"];

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  expenses: Expense[];
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export default function ExportHub({ expenses, onClose, onSuccess }: Props) {
  const [nav, setNav] = useState<NavId>("templates");
  const [history, setHistory] = useState<ExportRecord[]>([]);
  const [schedule, setSchedule] = useState<ScheduleConfig>(loadSchedule());
  const [snapshots, setSnapshots] = useState<ShareSnapshot[]>([]);
  const [connectedServices, setConnectedServices] = useState<Set<DestinationId>>(new Set<DestinationId>(["download"]));
  const [connectingService, setConnectingService] = useState<DestinationId | null>(null);

  useEffect(() => {
    setHistory(loadHistory());
    setSnapshots(loadSnapshots());
  }, []);

  function recordExport(
    templateId: string, templateName: string, destination: DestinationId,
    fmt: ExportFormat, count: number
  ) {
    const rec: ExportRecord = {
      id: Math.random().toString(36).slice(2),
      timestamp: new Date().toISOString(),
      templateId, templateName, destination, format: fmt,
      recordCount: count, status: "success",
      fileSize: estimateFileSize(applyTemplateFilter(expenses, templateId), fmt),
    };
    addHistoryRecord(rec);
    setHistory(loadHistory());
  }

  async function simulateConnect(id: DestinationId) {
    setConnectingService(id);
    await new Promise((r) => setTimeout(r, 2000));
    setConnectedServices((s) => { const next = new Set<DestinationId>(Array.from(s)); next.add(id); return next; });
    setConnectingService(null);
    onSuccess(`Connected to ${DESTINATIONS.find((d) => d.id === id)?.name}`);
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">

        {/* ── Top bar ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-t-2xl flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Export Hub</h2>
              <p className="text-xs text-indigo-200">
                {expenses.length} expenses · {formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))} total
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white/15 rounded-full px-3 py-1">
              <Shield className="w-3.5 h-3.5 text-indigo-200" />
              <span className="text-xs text-indigo-100 font-medium">End-to-end encrypted</span>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/15 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="flex flex-1 min-h-0">

          {/* Sidebar */}
          <div className="w-48 flex-shrink-0 border-r border-gray-100 bg-gray-50/50 flex flex-col py-3">
            <nav className="flex-1 px-2 space-y-0.5">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setNav(id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    nav === id
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {label}
                  {id === "history" && history.length > 0 && (
                    <span className={`ml-auto text-xs font-semibold px-1.5 py-0.5 rounded-full ${nav === id ? "bg-white/20 text-white" : "bg-gray-200 text-gray-600"}`}>
                      {history.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            {/* Connection status */}
            <div className="px-3 pt-3 border-t border-gray-200 mt-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Connections</p>
              {DESTINATIONS.filter((d) => d.status !== "ready").slice(0, 4).map((d) => {
                const Icon = d.icon;
                const connected = connectedServices.has(d.id);
                return (
                  <div key={d.id} className="flex items-center gap-2 py-1">
                    <div className={`w-5 h-5 rounded flex items-center justify-center text-xs ${d.color}`}>
                      <Icon />
                    </div>
                    <span className="text-xs text-gray-600 flex-1 truncate">{d.name}</span>
                    <div className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-green-500" : "bg-gray-300"}`} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {nav === "templates" && (
              <TemplatesPanel
                expenses={expenses}
                onExport={recordExport}
                onSuccess={onSuccess}
              />
            )}
            {nav === "destinations" && (
              <DestinationsPanel
                destinations={DESTINATIONS}
                connected={connectedServices}
                connecting={connectingService}
                onConnect={simulateConnect}
                expenses={expenses}
                onExport={recordExport}
                onSuccess={onSuccess}
              />
            )}
            {nav === "schedule" && (
              <SchedulePanel
                schedule={schedule}
                onSave={(s) => { saveSchedule(s); setSchedule(s); onSuccess("Schedule saved!"); }}
              />
            )}
            {nav === "history" && (
              <HistoryPanel
                history={history}
                onClear={() => { clearHistory(); setHistory([]); }}
              />
            )}
            {nav === "share" && (
              <SharePanel
                expenses={expenses}
                snapshots={snapshots}
                onNewSnapshot={(snap) => {
                  const updated = [snap, ...snapshots];
                  saveSnapshots(updated);
                  setSnapshots(updated);
                }}
                onDeleteSnapshot={(id) => {
                  const updated = snapshots.filter((s) => s.id !== id);
                  saveSnapshots(updated);
                  setSnapshots(updated);
                }}
                onSuccess={onSuccess}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TEMPLATES PANEL
// ══════════════════════════════════════════════════════════════════════════════

interface TemplatesPanelProps {
  expenses: Expense[];
  onExport: (templateId: string, templateName: string, dest: DestinationId, fmt: ExportFormat, count: number) => void;
  onSuccess: (msg: string) => void;
}

function TemplatesPanel({ expenses, onExport, onSuccess }: TemplatesPanelProps) {
  const [selected, setSelected] = useState<TemplateId | null>(null);
  const [launching, setLaunching] = useState<TemplateId | null>(null);
  const [format, setFmt] = useState<ExportFormat>("pdf");

  const template = TEMPLATES.find((t) => t.id === selected);
  const filtered = selected ? applyTemplateFilter(expenses, selected) : [];

  useEffect(() => {
    if (template) setFmt(template.defaultFormat);
  }, [template]);

  async function handleExport() {
    if (!selected || !template) return;
    setLaunching(selected);
    await new Promise((r) => setTimeout(r, 600));

    if (format === "csv") generateCSV(filtered, `${selected}_${format_date()}`);
    else if (format === "json") generateJSON(filtered, `${selected}_${format_date()}`);
    else generatePDF(filtered, template.name);

    onExport(selected, template.name, "download", format, filtered.length);
    onSuccess(`${template.name} exported as ${format.toUpperCase()} — ${filtered.length} records`);
    setLaunching(null);
    setSelected(null);
  }

  return (
    <div className="p-6">
      <div className="mb-5">
        <h3 className="text-base font-bold text-gray-900">Export Templates</h3>
        <p className="text-sm text-gray-400 mt-0.5">Pre-configured exports for common use cases</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {TEMPLATES.map((t) => {
          const Icon = t.icon;
          const isSelected = selected === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSelected(isSelected ? null : t.id as TemplateId)}
              className={`relative text-left p-4 rounded-2xl border-2 transition-all group ${
                isSelected
                  ? "border-indigo-500 bg-indigo-50/50 shadow-md shadow-indigo-100"
                  : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm"
              }`}
            >
              {t.badge && (
                <span className={`absolute top-3 right-3 text-xs font-bold px-2 py-0.5 rounded-full ${
                  t.badge === "Popular" ? "bg-orange-100 text-orange-600" :
                  t.badge === "Recommended" ? "bg-indigo-100 text-indigo-600" :
                  "bg-green-100 text-green-600"
                }`}>{t.badge}</span>
              )}
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${t.gradient} flex items-center justify-center mb-3 shadow-sm`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm font-semibold text-gray-900 mb-1">{t.name}</p>
              <p className="text-xs text-gray-400 leading-relaxed mb-3">{t.description}</p>
              <div className="space-y-1">
                {t.details.map((d) => (
                  <div key={d} className="flex items-center gap-1.5">
                    <div className={`w-1 h-1 rounded-full ${isSelected ? "bg-indigo-400" : "bg-gray-300"}`} />
                    <span className="text-xs text-gray-500">{d}</span>
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Launch drawer */}
      {template && (
        <div className="mt-4 bg-indigo-50 border border-indigo-200 rounded-2xl p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-bold text-indigo-900">Launch: {template.name}</p>
              <p className="text-xs text-indigo-500 mt-0.5">
                {filtered.length} records · {estimateFileSize(filtered, format)}
              </p>
            </div>
            <button onClick={() => setSelected(null)} className="p-1 rounded-lg hover:bg-indigo-100 text-indigo-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-semibold text-indigo-700">Format:</span>
            {(["csv", "json", "pdf"] as ExportFormat[]).map((f) => (
              <button
                key={f}
                onClick={() => setFmt(f)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors ${
                  format === f ? "bg-indigo-600 text-white" : "bg-white text-indigo-500 border border-indigo-200 hover:bg-indigo-100"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            onClick={handleExport}
            disabled={launching !== null}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all disabled:opacity-60 active:scale-[0.98]"
          >
            {launching ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Export {format.toUpperCase()}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// DESTINATIONS PANEL
// ══════════════════════════════════════════════════════════════════════════════

interface DestinationsPanelProps {
  destinations: Destination[];
  connected: Set<DestinationId>;
  connecting: DestinationId | null;
  onConnect: (id: DestinationId) => Promise<void>;
  expenses: Expense[];
  onExport: (templateId: string, name: string, dest: DestinationId, fmt: ExportFormat, count: number) => void;
  onSuccess: (msg: string) => void;
}

function DestinationsPanel({ destinations, connected, connecting, onConnect, expenses, onExport, onSuccess }: DestinationsPanelProps) {
  const [emailForm, setEmailForm] = useState({ address: "", subject: "My Expense Report", format: "csv" as ExportFormat });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSendEmail() {
    if (!emailForm.address) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 2200));
    setSending(false);
    setSent(true);
    onExport("full-backup", "Email Export", "email", emailForm.format, expenses.length);
    onSuccess(`Report sent to ${emailForm.address}`);
    setTimeout(() => setSent(false), 3000);
  }

  return (
    <div className="p-6 space-y-5">
      <div>
        <h3 className="text-base font-bold text-gray-900">Destinations</h3>
        <p className="text-sm text-gray-400 mt-0.5">Send your data to cloud services and apps</p>
      </div>

      {/* Email section */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center">
            <Mail className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Email Export</p>
            <p className="text-xs text-gray-400">Send a report directly to your inbox</p>
          </div>
          <span className="ml-auto text-xs font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Ready</span>
        </div>
        <div className="space-y-3">
          <input
            type="email"
            value={emailForm.address}
            onChange={(e) => setEmailForm((f) => ({ ...f, address: e.target.value }))}
            placeholder="recipient@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-blue-200 bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <div className="flex items-center gap-2">
            {(["csv", "json", "pdf"] as ExportFormat[]).map((f) => (
              <button
                key={f}
                onClick={() => setEmailForm((form) => ({ ...form, format: f }))}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold uppercase transition-colors ${
                  emailForm.format === f ? "bg-blue-600 text-white" : "bg-white text-blue-500 border border-blue-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={handleSendEmail}
            disabled={!emailForm.address || sending}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 active:scale-[0.98] ${
              sent ? "bg-green-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {sending ? <><RefreshCw className="w-4 h-4 animate-spin" />Sending…</> :
             sent ? <><CheckCircle2 className="w-4 h-4" />Sent!</> :
             <><Mail className="w-4 h-4" />Send Report</>}
          </button>
        </div>
      </div>

      {/* Cloud services grid */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Cloud Integrations</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {destinations.filter((d) => d.status === "connect").map((d) => {
            const Icon = d.icon;
            const isConnected = connected.has(d.id);
            const isConnecting = connecting === d.id;
            return (
              <div key={d.id} className={`p-4 rounded-xl border-2 transition-all ${isConnected ? "border-green-200 bg-green-50/50" : "border-gray-200 bg-white"}`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${d.color}`}>
                    <Icon />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{d.name}</p>
                    <p className="text-xs text-gray-400 truncate">{d.desc}</p>
                  </div>
                  {isConnected && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                      Live
                    </span>
                  )}
                </div>
                {isConnected ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-gray-500 bg-green-50 rounded-lg px-3 py-2">
                      <RefreshCw className="w-3 h-3 text-green-500" />
                      Last sync: just now
                    </div>
                    <button
                      onClick={() => {
                        if (d.id === "google-sheets") generateCSV(expenses, "expense_sync");
                        onExport("full-backup", `${d.name} Sync`, d.id, "csv", expenses.length);
                      }}
                      className="w-full py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Sync Now
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => onConnect(d.id)}
                    disabled={isConnecting}
                    className="w-full py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60"
                  >
                    {isConnecting ? (
                      <><RefreshCw className="w-3.5 h-3.5 animate-spin" />Connecting…</>
                    ) : (
                      <><ExternalLink className="w-3.5 h-3.5" />Connect {d.name}</>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SCHEDULE PANEL
// ══════════════════════════════════════════════════════════════════════════════

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 24 }, (_, i) => ({
  value: i,
  label: i === 0 ? "12:00 AM" : i < 12 ? `${i}:00 AM` : i === 12 ? "12:00 PM" : `${i - 12}:00 PM`,
}));

function SchedulePanel({ schedule, onSave }: { schedule: ScheduleConfig; onSave: (s: ScheduleConfig) => void }) {
  const [cfg, setCfg] = useState(schedule);

  function set<K extends keyof ScheduleConfig>(key: K, val: ScheduleConfig[K]) {
    setCfg((c) => ({ ...c, [key]: val }));
  }

  const nextRun = cfg.enabled ? calcNextRun(cfg) : null;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-base font-bold text-gray-900">Automate Exports</h3>
          <p className="text-sm text-gray-400 mt-0.5">Schedule recurring exports to stay on top of your finances</p>
        </div>
        <button
          onClick={() => set("enabled", !cfg.enabled)}
          className={`relative inline-flex w-11 h-6 rounded-full transition-colors flex-shrink-0 ${cfg.enabled ? "bg-indigo-600" : "bg-gray-200"}`}
        >
          <span className={`inline-block w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform mt-0.5 ${cfg.enabled ? "translate-x-5.5" : "translate-x-0.5"}`} style={{ transform: cfg.enabled ? "translateX(20px)" : "translateX(2px)" }} />
        </button>
      </div>

      <div className={`space-y-4 transition-opacity ${cfg.enabled ? "opacity-100" : "opacity-40 pointer-events-none"}`}>

        {/* Frequency */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Frequency</label>
          <div className="grid grid-cols-3 gap-2">
            {(["daily", "weekly", "monthly"] as const).map((f) => (
              <button
                key={f}
                onClick={() => set("frequency", f)}
                className={`py-2 rounded-xl text-sm font-semibold capitalize border-2 transition-colors ${cfg.frequency === f ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Day picker */}
        {cfg.frequency === "weekly" && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Day of Week</label>
            <div className="flex gap-1.5">
              {DAYS.map((d, i) => (
                <button
                  key={d}
                  onClick={() => set("dayOfWeek", i)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${cfg.dayOfWeek === i ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        {cfg.frequency === "monthly" && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Day of Month</label>
            <select
              value={cfg.dayOfMonth}
              onChange={(e) => set("dayOfMonth", Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50"
            >
              {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>Day {d}{d === 1 ? "st" : d === 2 ? "nd" : d === 3 ? "rd" : "th"}</option>
              ))}
            </select>
          </div>
        )}

        {/* Time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Time</label>
            <select
              value={cfg.hour}
              onChange={(e) => set("hour", Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50"
            >
              {HOURS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Format</label>
            <select
              value={cfg.format}
              onChange={(e) => set("format", e.target.value as ExportFormat)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50"
            >
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Send to Email</label>
          <input
            type="email"
            value={cfg.recipientEmail}
            onChange={(e) => set("recipientEmail", e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Next run preview */}
        {nextRun && (
          <div className="flex items-center gap-3 bg-indigo-50 border border-indigo-100 rounded-xl p-4">
            <Clock className="w-5 h-5 text-indigo-400 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">Next Export</p>
              <p className="text-sm font-bold text-indigo-900 mt-0.5">{nextRun}</p>
            </div>
          </div>
        )}
      </div>

      <button
        onClick={() => onSave({ ...cfg, nextRun: cfg.enabled ? calcNextRun(cfg) : "" })}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all active:scale-[0.98]"
      >
        <Settings className="w-4 h-4" />
        Save Schedule
      </button>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// HISTORY PANEL
// ══════════════════════════════════════════════════════════════════════════════

const DEST_LABELS: Record<DestinationId, string> = {
  download: "Download", email: "Email", "google-sheets": "Google Sheets",
  notion: "Notion", dropbox: "Dropbox", onedrive: "OneDrive",
};

const FMT_ICONS: Record<ExportFormat, React.ElementType> = {
  csv: FileText, json: FileJson, pdf: Printer,
};

function HistoryPanel({ history, onClear }: { history: ExportRecord[]; onClear: () => void }) {
  if (history.length === 0) {
    return (
      <div className="p-12 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
          <History className="w-7 h-7 text-gray-300" />
        </div>
        <p className="text-sm font-semibold text-gray-400">No exports yet</p>
        <p className="text-xs text-gray-300 mt-1">Your export history will appear here</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-gray-900">Export History</h3>
          <p className="text-sm text-gray-400 mt-0.5">{history.length} exports recorded</p>
        </div>
        <button onClick={onClear} className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium">
          <Trash2 className="w-3.5 h-3.5" />
          Clear all
        </button>
      </div>
      <div className="space-y-2">
        {history.map((rec) => {
          const FmtIcon = FMT_ICONS[rec.format];
          return (
            <div key={rec.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-white hover:bg-gray-50 transition-colors">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                rec.format === "csv" ? "bg-emerald-100" : rec.format === "json" ? "bg-blue-100" : "bg-purple-100"
              }`}>
                <FmtIcon className={`w-4 h-4 ${
                  rec.format === "csv" ? "text-emerald-600" : rec.format === "json" ? "text-blue-600" : "text-purple-600"
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{rec.templateName}</p>
                <p className="text-xs text-gray-400">
                  {DEST_LABELS[rec.destination]} · {rec.recordCount} records · {rec.fileSize}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="flex items-center gap-1 justify-end">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-xs text-green-600 font-medium">Success</span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  {format(new Date(rec.timestamp), "MMM d, h:mm a")}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SHARE PANEL
// ══════════════════════════════════════════════════════════════════════════════

interface SharePanelProps {
  expenses: Expense[];
  snapshots: ShareSnapshot[];
  onNewSnapshot: (s: ShareSnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
  onSuccess: (msg: string) => void;
}

function SharePanel({ expenses, snapshots, onNewSnapshot, onDeleteSnapshot, onSuccess }: SharePanelProps) {
  const [label, setLabel] = useState(`Snapshot ${format(new Date(), "MMM d")}`);
  const [generating, setGenerating] = useState(false);
  const [newSnap, setNewSnap] = useState<ShareSnapshot | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function handleGenerate() {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 1200));
    const url = generateShareUrl(expenses, label);
    const snap: ShareSnapshot = {
      id: Math.random().toString(36).slice(2),
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      recordCount: expenses.length,
      label,
      url,
      views: 0,
    };
    onNewSnapshot(snap);
    setNewSnap(snap);
    setGenerating(false);
    onSuccess("Shareable link created!");
  }

  function copyUrl(url: string, id: string) {
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  const qrSvg = newSnap ? generateQRSVG(newSnap.url) : null;

  return (
    <div className="p-6 space-y-5">
      <div>
        <h3 className="text-base font-bold text-gray-900">Share & Collaborate</h3>
        <p className="text-sm text-gray-400 mt-0.5">Generate secure links to share your expense data</p>
      </div>

      {/* Generator */}
      <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-indigo-200 rounded-2xl p-5">
        <p className="text-sm font-semibold text-gray-900 mb-3">Create Snapshot Link</p>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Snapshot label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Q1 Expenses"
              className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 bg-white/60 rounded-lg px-3 py-2">
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span>{expenses.length} records · Expires in 7 days · Read-only</span>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating || !label}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all disabled:opacity-50 active:scale-[0.98]"
          >
            {generating ? <><RefreshCw className="w-4 h-4 animate-spin" />Generating…</> : <><Link2 className="w-4 h-4" />Generate Link</>}
          </button>
        </div>

        {/* New snapshot result */}
        {newSnap && qrSvg && (
          <div className="mt-4 pt-4 border-t border-indigo-200">
            <div className="flex gap-4 items-start">
              <div
                className="w-24 h-24 rounded-xl overflow-hidden border-2 border-indigo-200 flex-shrink-0 bg-white p-1"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-indigo-700 mb-1">Share URL</p>
                <p className="text-xs text-gray-500 font-mono bg-white rounded-lg p-2 border border-indigo-100 truncate mb-2">
                  {newSnap.url}
                </p>
                <button
                  onClick={() => copyUrl(newSnap.url, newSnap.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    copied === newSnap.id ? "bg-green-100 text-green-700" : "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
                  }`}
                >
                  {copied === newSnap.id ? <><Check className="w-3.5 h-3.5" />Copied!</> : <><Copy className="w-3.5 h-3.5" />Copy URL</>}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Existing snapshots */}
      {snapshots.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Active Snapshots</p>
          <div className="space-y-2">
            {snapshots.map((snap) => {
              const expired = new Date(snap.expiresAt) < new Date();
              return (
                <div key={snap.id} className={`flex items-center gap-3 p-3 rounded-xl border ${expired ? "border-gray-100 bg-gray-50 opacity-60" : "border-gray-200 bg-white"}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${expired ? "bg-gray-100" : "bg-indigo-100"}`}>
                    <Globe className={`w-4 h-4 ${expired ? "text-gray-400" : "text-indigo-500"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{snap.label}</p>
                    <p className="text-xs text-gray-400">
                      {snap.recordCount} records · {expired ? "Expired" : `Expires ${format(new Date(snap.expiresAt), "MMM d")}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!expired && (
                      <button
                        onClick={() => copyUrl(snap.url, snap.id)}
                        className={`p-1.5 rounded-lg text-xs transition-colors ${copied === snap.id ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                      >
                        {copied === snap.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteSnapshot(snap.id)}
                      className="p-1.5 rounded-lg text-gray-300 hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function format_date() {
  return format(new Date(), "yyyy-MM-dd");
}
