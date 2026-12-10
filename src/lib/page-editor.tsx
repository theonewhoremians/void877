import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  activateLicense,
  clearSession,
  createDeviceId,
  getLicenseStatus,
  isLicenseDenied,
  loadSession,
  rememberEditor,
  saveSession,
} from "@/services/license";
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  CircleUserRound,
  Clock3,
  ExternalLink,
  History,
  Info,
  Play,
  Share,
  Store,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import likeIcon from "@/assets/ig-icon/heart.png.png";
import commentIcon from "@/assets/ig-icon/comment.png.png";
import repostIcon from "@/assets/ig-icon/repost.png.png";
import shareIcon from "@/assets/ig-icon/share.png.png";
import bookmarkIcon from "@/assets/ig-icon/bookmark.png.png";

type PageTab = "Home" | "Performance" | "Content" | "Audience";
type PageValues = Record<string, string>;
type ContentSection = {
  id: string;
  thumbnail: string;
  title: string;
  age: string;
  likes: string;
  comments: string;
  shares: string;
  views: string;
};
type ContentSectionDraft = Omit<ContentSection, "id">;
type ContentSectionField = keyof ContentSectionDraft;

const PAGE_VALUES_KEY = "reel-insights-page-editor-data-v1";
const CONTENT_SECTIONS_KEY = "reel-insights-page-editor-content-v1";
const PAGE_EDITOR_TOP_GAP_KEY = "reel-insights-page-editor-top-gap-v1";
const PRIMARY_PINK = "#eb22d4";
const INTERACTION_ICONS: Record<string, string> = {
  Likes: likeIcon,
  Comments: commentIcon,
  Reposts: repostIcon,
  Shares: shareIcon,
  Saves: bookmarkIcon,
};

const STARTER_CONTENT_SECTIONS: ContentSection[] = [
  { id: "starter-1", thumbnail: "", title: "This is the kind of movie that will …", age: "6h", likes: "10", comments: "0", shares: "0", views: "1.3K" },
  { id: "starter-2", thumbnail: "", title: "Hollywood needs more movies t…", age: "6h", likes: "25", comments: "0", shares: "0", views: "1.4K" },
  { id: "starter-3", thumbnail: "", title: "Yeah, this is exactly the kind of h…", age: "6h", likes: "24", comments: "0", shares: "0", views: "1.5K" },
  { id: "starter-4", thumbnail: "", title: "Some sequels just hit differently, …", age: "7h", likes: "18", comments: "0", shares: "0", views: "1.5K" },
  { id: "starter-5", thumbnail: "", title: "The casting director for Violent …", age: "7h", likes: "16", comments: "0", shares: "0", views: "1.5K" },
  { id: "starter-6", thumbnail: "", title: "This Christmas, expect the unex…", age: "3d", likes: "58", comments: "0", shares: "1", views: "5.9K" },
  { id: "starter-7", thumbnail: "", title: "This isn't your ordinary Christma…", age: "3d", likes: "54", comments: "0", shares: "0", views: "5.5K" },
  { id: "starter-8", thumbnail: "", title: "Behind every legendary charact…", age: "3d", likes: "", comments: "", shares: "", views: "5.5K" },
];
const EMPTY_CONTENT_SECTION: ContentSectionDraft = { thumbnail: "", title: "", age: "", likes: "0", comments: "0", shares: "0", views: "0" };

function isContentSection(value: unknown): value is ContentSection {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return ["id", "thumbnail", "title", "age", "likes", "comments", "shares", "views"].every((field) => typeof item[field] === "string");
}

const initialPageValues: PageValues = {
  dashboardTitle: "Your dashboard",
  period: "30 days",
  viewsLabel: "Views",
  views: "492,669",
  viewsChange: "-58.1% vs 6 Nov",
  homeGraphStartDate: "7 Nov",
  homeGraphEndDate: "6 Dec",
  performanceGraphStartDate: "7 Nov",
  performanceGraphMiddleDate: "22 Nov",
  performanceGraphEndDate: "6 Dec",
  audienceGraphStartDate: "7 Nov",
  audienceGraphMiddleDate: "22 Nov",
  audienceGraphEndDate: "6 Dec",
  followersLabel: "Followers",
  followers: "17,100",
  followersChange: "-4.0% vs 6 Nov",
  netFollowersLabel: "Net followers",
  netFollowers: "-700",
  viewers: "254,500",
  viewersChange: "-65.8% vs 6 Nov",
  follows: "+359",
  followsChange: "-31.0% vs 6 Nov",
  unfollows: "-1,059",
  nonFollowerViews: "416,815",
  nonFollowerViewsChange: "-60.9% vs 6 Nov",
  reelsViews: "491K",
  postsViews: "0",
  storiesViews: "0",
  liveViews: "0",
  reelsInteractions: "33.3K",
  postsInteractions: "0",
  storiesInteractions: "0",
  liveInteractions: "0",
  profileVisits: "834",
  bioLinkTaps: "5",
  businessAddressTaps: "0",
  audienceFollowers: "17,100",
  audienceFollowersChange: "-4.0% vs 6 Nov",
  audienceNetFollowers: "-700",
  audienceFollows: "+359",
  audienceUnfollows: "-1,059",
  womenLabel: "Women",
  menLabel: "Men",
  women: "38.8%",
  men: "61.2%",
  age1Label: "13-17", age2Label: "18-24", age3Label: "25-34", age4Label: "35-44",
  age5Label: "45-54", age6Label: "55-64", age7Label: "65+",
  age1: "6.2%", age1Women: "2.2%", age1Men: "4.0%",
  age2: "34.9%", age2Women: "13.5%", age2Men: "21.4%",
  age3: "40.4%", age3Women: "17.3%", age3Men: "23.1%",
  age4: "12.5%", age4Women: "5.0%", age4Men: "7.5%",
  age5: "4.4%", age5Women: "1.7%", age5Men: "2.7%",
  age6: "1.0%", age6Women: "0.4%", age6Men: "0.6%",
  age7: "0.8%", age7Women: "0.3%", age7Men: "0.5%",
  country1: "India", country1Value: "49.1%",
  country2: "Pakistan", country2Value: "15.2%",
  country3: "Bangladesh", country3Value: "5.9%",
  country4: "Kenya", country4Value: "1.8%",
  country5: "United States", country5Value: "1.8%",
  city1: "Delhi", city1Value: "3.9%",
  city2: "Karachi", city2Value: "3.2%",
  city3: "Lahore", city3Value: "2.2%",
  city4: "Mumbai", city4Value: "1.4%",
  city5: "Dhaka", city5Value: "1.2%",
  language1: "English", language1Value: "68.7%",
  language2: "Hindi", language2Value: "17.6%",
  language3: "Arabic", language3Value: "2.7%",
  language4: "Bengali", language4Value: "2.0%",
  language5: "Marathi", language5Value: "1.3%",
};

function EditValue({
  values,
  field,
  onChange,
  className = "",
}: {
  values: PageValues;
  field: string;
  onChange: (field: string, value: string) => void;
  className?: string;
}) {
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      className={`cursor-text rounded-sm outline-none hover:bg-white/5 focus:bg-white/10 focus:ring-1 focus:ring-[#eb22d4]/70 ${className}`}
      onBlur={(event) => {
        const value = (event.currentTarget.textContent ?? "").trim();
        if (value !== (values[field] ?? "")) onChange(field, value);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          (event.currentTarget as HTMLElement).blur();
        }
      }}
    >
      {values[field] ?? ""}
    </span>
  );
}

function EditPercentage({ values, field, label, onChange }: {
  values: PageValues;
  field: string;
  label: string;
  onChange: (field: string, value: string) => void;
}) {
  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={`${label} percentage`}
      value={values[field] ?? ""}
      onChange={(event) => onChange(field, event.target.value)}
      onBlur={(event) => {
        const value = event.currentTarget.value.trim();
        const normalized = `${(Math.round(percent(value) * 10) / 10).toFixed(1)}%`;
        if (value !== normalized) onChange(field, normalized);
      }}
      className="w-[58px] rounded-sm bg-transparent text-right text-[12px] font-medium text-white/95 outline-none hover:bg-white/5 focus:bg-white/10 focus:ring-1 focus:ring-[#eb22d4]/70"
    />
  );
}

function ContentSectionRow({
  item,
  onChange,
  onEdit,
  onDelete,
}: {
  item: ContentSection;
  onChange: (id: string, field: ContentSectionField, value: string) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const values = item as unknown as PageValues;
  const edit = (field: ContentSectionField, className: string) => (
    <EditValue values={values} field={field} onChange={(_, value) => onChange(item.id, field, value)} className={className} />
  );
  const stats = [
    ["likes", likeIcon, "Likes"],
    ["comments", commentIcon, "Comments"],
    ["shares", shareIcon, "Shares"],
  ] as const;

  return (
    <div className="flex items-center gap-3 border-b border-white/5 pb-4 last:border-0 last:pb-0">
      <button type="button" onClick={onEdit} aria-label="Edit content thumbnail and details" className="relative h-[72px] w-[48px] shrink-0 overflow-hidden rounded-[8px] border border-white/10 bg-[#242a2f]">
        {item.thumbnail ? <img src={item.thumbnail} alt="Content thumbnail" className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#414147] to-[#14171b]"><Play className="h-5 w-5 fill-white text-white" /></span>}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          {edit("title", "min-w-0 flex-1 truncate text-[13px] font-semibold")}
          {edit("age", "shrink-0 text-[12px] text-white/55")}
        </div>
        <div className="mt-1.5 flex items-center gap-3 text-[11px] text-white/75">
          {stats.map(([field, icon, label]) => (
            <span key={field} className="flex items-center gap-1">
              <img src={icon} alt={label} className="h-[15px] w-[15px] object-contain" />
              {edit(field, "min-w-[8px]")}
            </span>
          ))}
        </div>
      </div>
      <div className="shrink-0 text-right">
        {edit("views", "block text-[15px] font-semibold")}
        <div className="text-[12px] text-white/65">Views</div>
      </div>
      <button type="button" onClick={onDelete} aria-label={`Delete ${item.title || "content"} section`} className="flex h-7 w-6 shrink-0 items-center justify-center text-white/45 hover:text-white">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function ContentSectionDialog({
  draft,
  onChange,
  onClose,
  onSubmit,
  editing,
}: {
  draft: ContentSectionDraft;
  onChange: (field: ContentSectionField, value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  editing: boolean;
}) {
  const fields: Array<[ContentSectionField, string]> = [
    ["thumbnail", "Thumbnail image URL"],
    ["title", "Content title"],
    ["age", "Posted"],
    ["likes", "Likes"],
    ["comments", "Comments"],
    ["shares", "Shares"],
    ["views", "Views"],
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form role="dialog" aria-modal="true" aria-labelledby="content-section-dialog-title" onSubmit={onSubmit} className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-white/10 bg-[#171b20] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="content-section-dialog-title" className="text-lg font-semibold">{editing ? "Edit content section" : "Add content section"}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3">
          {fields.map(([field, label]) => (
            <label key={field} className="block text-[12px] text-white/70">
              {label}
              <input
                type={field === "thumbnail" ? "url" : "text"}
                required={field === "title"}
                value={draft[field]}
                onChange={(event) => onChange(field, event.target.value)}
                placeholder={field === "thumbnail" ? "https://example.com/thumbnail.jpg" : ""}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-black/70 px-3 py-2.5 text-sm text-white outline-none focus:border-[#eb22d4]"
              />
            </label>
          ))}
        </div>
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-white/15 px-3 py-2.5 text-sm font-semibold text-white/80">Cancel</button>
          <button type="submit" className="flex-1 rounded-lg px-3 py-2.5 text-sm font-semibold text-white" style={{ backgroundColor: PRIMARY_PINK }}>{editing ? "Save section" : "Add section"}</button>
        </div>
      </form>
    </div>
  );
}

function percent(value: string) {
  const parsed = Number.parseFloat(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? Math.max(0, Math.min(100, parsed)) : 0;
}

const GENDER_PERCENT_FIELDS = ["women", "men"];
const AGE_PERCENT_FIELDS = Array.from({ length: 7 }, (_, index) => `age${index + 1}`);
const COUNTRY_PERCENT_FIELDS = Array.from({ length: 5 }, (_, index) => `country${index + 1}Value`);
const LANGUAGE_PERCENT_FIELDS = Array.from({ length: 5 }, (_, index) => `language${index + 1}Value`);
const BALANCED_PERCENT_GROUPS = [GENDER_PERCENT_FIELDS, AGE_PERCENT_FIELDS, COUNTRY_PERCENT_FIELDS, LANGUAGE_PERCENT_FIELDS];

function formatPercent(value: number) {
  return `${(Math.round(value * 10) / 10).toFixed(1)}%`;
}

function rebalancePercentGroup(current: PageValues, fields: string[], changedField: string, rawValue: string): PageValues {
  const changed = Math.round(percent(rawValue) * 10) / 10;
  const remaining = Math.round((100 - changed) * 10) / 10;
  const otherFields = fields.filter((field) => field !== changedField);
  const weights = otherFields.map((field) => percent(current[field] ?? "0"));
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  let unallocated = remaining;
  const balanced: PageValues = { [changedField]: rawValue };

  otherFields.forEach((field, index) => {
    const weight = weightTotal > 0 ? weights[index] : 1;
    const denominator = weightTotal > 0 ? weightTotal : otherFields.length;
    const share = index === otherFields.length - 1
      ? unallocated
      : Math.min(unallocated, Math.round((remaining * weight / denominator) * 10) / 10);
    const roundedShare = Math.max(0, Math.round(share * 10) / 10);
    balanced[field] = formatPercent(roundedShare);
    unallocated = Math.max(0, Math.round((unallocated - roundedShare) * 10) / 10);
  });

  return balanced;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-1.5 text-[15px] font-semibold tracking-[-0.01em]">
      {children}
      <Info className="h-4 w-4 text-white/70" strokeWidth={2} />
    </h2>
  );
}

function PercentRow({
  values,
  field,
  valueField,
  onChange,
  color = "#d627d2",
  secondColor,
  secondField,
  segmentField,
}: {
  values: PageValues;
  field: string;
  valueField: string;
  onChange: (field: string, value: string) => void;
  color?: string;
  secondColor?: string;
  secondField?: string;
  segmentField?: string;
}) {
  const first = percent(values[segmentField ?? valueField] ?? "0");
  const second = secondField ? percent(values[secondField] ?? "0") : 0;
  const total = secondField ? percent(values[valueField] ?? "0") : first;
  const hasSecondSegment = Boolean(secondField && secondColor && first > 0 && second > 0);
  const firstShare = (first / Math.max(0.01, first + second)) * 100;
  const singleColor = first > 0 ? color : secondColor ?? color;
  return (
    <div className="mb-4 last:mb-0">
      <div className="mb-2 flex items-center justify-between text-[12px]">
        <EditValue values={values} field={field} onChange={onChange} className="text-white/95" />
        <EditPercentage values={values} field={valueField} label={values[field] ?? field} onChange={onChange} />
      </div>
      <div className="h-[9px] overflow-hidden rounded-full bg-[#293035]">
        <div className={`relative flex h-full${hasSecondSegment ? "" : " rounded-full"}`} style={{ width: `${total}%` }}>
          <span className="h-full rounded-full" style={{ flex: hasSecondSegment ? `${first} 1 0%` : "1 1 0%", background: hasSecondSegment ? color : singleColor }} />
          {hasSecondSegment ? <>
            <span className="h-full rounded-full" style={{ flex: `${second} 1 0%`, background: secondColor }} />
            <span className="absolute inset-y-0 z-10 -translate-x-1/2 rounded-full bg-[#0b1013]" style={{ left: `${firstShare}%`, width: "min(3px, 25%)" }} />
          </> : null}
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  values,
  label,
  value,
  change,
  selected,
  onClick,
  onChange,
}: {
  values: PageValues;
  label: string;
  value: string;
  change?: string;
  selected?: boolean;
  onClick?: () => void;
  onChange: (field: string, value: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-[100px] min-w-[154px] snap-start rounded-[14px] bg-[#242a2f] p-3 text-left ${selected ? "border-2 border-white" : "border-2 border-transparent"}`}
    >
      <div className="text-[11px] leading-4 text-white/65">{label}</div>
      <EditValue values={values} field={value} onChange={onChange} className="mt-0.5 block text-[19px] font-semibold leading-6" />
      {change ? <EditValue values={values} field={change} onChange={onChange} className="mt-0.5 block truncate text-[11px] text-white/55" /> : null}
    </button>
  );
}

function MetricStrip({ children }: { children: React.ReactNode }) {
  return <div className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</div>;
}

function DatePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((current) => !current)} className="flex items-center gap-1 text-[12px] text-white/75">
        {value}<ChevronDown className="h-4 w-4" />
      </button>
      {open ? (
        <div className="absolute right-0 top-7 z-50 w-28 rounded-xl border border-white/10 bg-[#20272b] p-1 shadow-xl">
          {["7 days", "30 days", "90 days"].map((period) => (
            <button key={period} type="button" onClick={() => { onChange(period); setOpen(false); }} className="block w-full rounded-lg px-2.5 py-2 text-left text-xs hover:bg-white/10">{period}</button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function resampleGraphPoints(source: number[], count: number) {
  return Array.from({ length: count }, (_, index) => {
    const position = (index / (count - 1)) * (source.length - 1);
    const lower = Math.floor(position);
    const upper = Math.min(source.length - 1, lower + 1);
    const fraction = position - lower;
    return Math.round(source[lower] + (source[upper] - source[lower]) * fraction);
  });
}

const GRAPH_POINT_COUNT = 40;
const HOME_VIEWS_GRAPH = resampleGraphPoints([83, 76, 80, 65, 78, 87, 70, 72, 26, 80], GRAPH_POINT_COUNT);
const PERFORMANCE_GRAPH = resampleGraphPoints([57, 63, 57, 21, 63, 68, 50, 61, 56, 63, 65, 64, 63, 61, 59, 61], GRAPH_POINT_COUNT);
const AUDIENCE_GRAPH = resampleGraphPoints([6, 11, 19, 25, 34, 39, 48, 54, 57, 64, 68, 73, 78, 85, 92, 97], GRAPH_POINT_COUNT);
const ACTIVE_TIMES_GRAPH = resampleGraphPoints([28, 43, 61, 90, 72, 71, 54, 46, 39, 51, 70, 58], 8);

function savedGraphPoints(value: string | undefined, defaults: number[]) {
  try {
    const saved = JSON.parse(value ?? "null") as unknown;
    if (Array.isArray(saved) && saved.length > 1 && saved.every((point) => typeof point === "number" && Number.isFinite(point))) {
      return resampleGraphPoints(saved.map((point) => Math.max(0, Math.min(100, point))), defaults.length);
    }
  } catch {}
  return defaults;
}

function EditableLineGraph({
  values,
  field,
  defaults,
  onChange,
  width = 320,
  height = 150,
  top = 10,
  bottom = 130,
  guides = [],
  className,
  strokeWidth = 2.6,
  showPoints = false,
  onEdit,
}: {
  values: PageValues;
  field: string;
  defaults: number[];
  onChange: (field: string, value: string) => void;
  width?: number;
  height?: number;
  top?: number;
  bottom?: number;
  guides?: number[];
  className: string;
  strokeWidth?: number;
  showPoints?: boolean;
  onEdit?: () => void;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);
  const points = savedGraphPoints(values[field], defaults);
  const yAt = (point: number) => top + ((bottom - top) * point) / 100;
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"}${((width - 1) * index) / (points.length - 1)},${yAt(point)}`).join(" ");

  const setPointAt = (index: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || !rect.height) return;
    const viewY = ((clientY - rect.top) / rect.height) * height;
    const next = points.slice();
    next[index] = Math.round(Math.max(0, Math.min(100, ((viewY - top) / (bottom - top)) * 100)));
    onChange(field, JSON.stringify(next));
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={`${className} touch-none select-none`}
      aria-label={`Editable graph with ${points.length} points. Drag near a point up or down to change it.`}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        onEdit?.();
        const rect = svgRef.current?.getBoundingClientRect();
        if (!rect || !rect.width) return;
        const viewX = ((event.clientX - rect.left) / rect.width) * width;
        const index = Math.max(0, Math.min(points.length - 1, Math.round((viewX / (width - 1)) * (points.length - 1))));
        svgRef.current?.setPointerCapture(event.pointerId);
        setDragging(index);
        setPointAt(index, event.clientY);
      }}
      onPointerMove={(event) => { if (dragging !== null) setPointAt(dragging, event.clientY); }}
      onPointerUp={(event) => {
        if (svgRef.current?.hasPointerCapture(event.pointerId)) svgRef.current.releasePointerCapture(event.pointerId);
        setDragging(null);
      }}
      onPointerCancel={() => setDragging(null)}
      onLostPointerCapture={() => setDragging(null)}
    >
      <rect x="0" y="0" width={width} height={height} fill="transparent" pointerEvents="all" />
      {guides.map((y) => <line key={y} x1="0" y1={y} x2={width} y2={y} stroke="rgba(255,255,255,.09)" />)}
      <path d={path} fill="none" stroke={PRIMARY_PINK} strokeWidth={strokeWidth + 2} strokeOpacity="0.24" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 2)" style={{ filter: "blur(2px)" }} aria-hidden="true" />
      <path d={path} fill="none" stroke={PRIMARY_PINK} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      {points.map((point, index) => {
        const cx = ((width - 1) * index) / (points.length - 1);
        const cy = yAt(point);
        return (
          <g key={index}>
            <circle
              cx={cx}
              cy={cy}
              r={width <= 160 ? 6 : 8}
              fill="transparent"
              pointerEvents="all"
              role="slider"
              tabIndex={0}
              aria-label={`Graph point ${index + 1}`}
              aria-orientation="vertical"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={point}
              className="cursor-ns-resize outline-none focus-visible:stroke-white"
              onKeyDown={(event) => {
                if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                event.preventDefault();
                onEdit?.();
                const next = points.slice();
                next[index] = Math.max(0, Math.min(100, point + (event.key === "ArrowDown" ? 1 : -1)));
                onChange(field, JSON.stringify(next));
              }}
            />
            {showPoints ? <circle cx={cx} cy={cy} r={width <= 160 ? 2.5 : 3} fill="#0b1013" stroke={PRIMARY_PINK} strokeWidth="2" pointerEvents="none" /> : null}
          </g>
        );
      })}
    </svg>
  );
}

function EditableBarGraph({ values, field, defaults, onChange, activeDay }: {
  values: PageValues;
  field: string;
  defaults: number[];
  onChange: (field: string, value: string) => void;
  activeDay: string;
}) {
  const graphRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);
  const points = savedGraphPoints(values[field], defaults);
  const setPointAt = (index: number, clientY: number) => {
    const rect = graphRef.current?.getBoundingClientRect();
    if (!rect || !rect.height) return;
    const next = points.slice();
    next[index] = Math.round(Math.max(0, Math.min(100, ((rect.bottom - clientY) / rect.height) * 100)));
    onChange(field, JSON.stringify(next));
  };

  return (
    <>
    <div ref={graphRef} className="mt-5 flex h-[134.4px] w-full items-end gap-1.5 border-b touch-none" style={{ borderColor: PRIMARY_PINK }}>
      {points.map((point, index) => (
        <button
          key={index}
          type="button"
          role="slider"
          aria-label={`${activeDay} active time point ${index + 1}`}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={point}
          className="relative h-full min-w-0 flex-1 p-0 outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{ touchAction: "none" }}
          onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(index);
            setPointAt(index, event.clientY);
          }}
          onPointerMove={(event) => { if (dragging === index) setPointAt(index, event.clientY); }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
            setDragging(null);
          }}
          onPointerCancel={() => setDragging(null)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            const next = points.slice();
            next[index] = Math.max(0, Math.min(100, point + (event.key === "ArrowUp" ? 5 : -5)));
            onChange(field, JSON.stringify(next));
          }}
        >
          <span className="absolute bottom-0 left-0 right-0 rounded-t-md bg-[#eb22d4]" style={{ height: `${point}%` }} />
        </button>
      ))}
    </div>
    <div className="mt-1.5 grid w-full grid-cols-8 gap-1.5 text-center text-[11px] text-white/55">
      {["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"].map((label) => <span key={label}>{label}</span>)}
    </div>
    </>
  );
}

function TrendChart({ values, onChange, audience = false, showPoints, onEdit }: { values: PageValues; onChange: (field: string, value: string) => void; audience?: boolean; showPoints: boolean; onEdit: () => void }) {
  const topLabel = audience ? "17.8K" : "38.9K";
  const midLabel = audience ? "17K" : "19.4K";
  const dateFields = audience
    ? ["audienceGraphStartDate", "audienceGraphMiddleDate", "audienceGraphEndDate"]
    : ["performanceGraphStartDate", "performanceGraphMiddleDate", "performanceGraphEndDate"];
  return (
    <div className="relative mt-6 h-[166px] pl-9">
      <div className="absolute left-0 top-0 text-[11px] text-white/55">{topLabel}</div>
      {!audience ? <div className="absolute left-0 top-[45%] -translate-y-1/2 text-[11px] text-white/55">{midLabel}</div> : null}
      <div className="absolute bottom-[21px] left-0 text-[11px] text-white/55">{audience ? midLabel : "0"}</div>
      <EditableLineGraph
        values={values}
        field={audience ? "audienceGraph" : "performanceGraph"}
        defaults={audience ? AUDIENCE_GRAPH : PERFORMANCE_GRAPH}
        onChange={onChange}
        height={150}
        top={10}
        bottom={audience ? 140 : 130}
        guides={audience ? [10, 130] : [10, 70, 130]}
        className="h-[138px] w-full overflow-visible"
        showPoints={showPoints}
        onEdit={onEdit}
      />
      <div className="absolute bottom-0 left-9 right-0 flex justify-between text-[10px] text-white/55">
        {dateFields.map((field) => <EditValue key={field} values={values} field={field} onChange={onChange} />)}
      </div>
    </div>
  );
}

function Legend({ items }: { items: Array<[string, string]> }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-white/60">
      {items.map(([label, color]) => <span key={label} className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />{label}</span>)}
    </div>
  );
}

function ContentTypeRows({ values, onChange, interactions = false }: { values: PageValues; onChange: (field: string, value: string) => void; interactions?: boolean }) {
  const items = [
    ["Reels", interactions ? "reelsInteractions" : "reelsViews"],
    ["Posts", interactions ? "postsInteractions" : "postsViews"],
    ["Stories", interactions ? "storiesInteractions" : "storiesViews"],
    ["Live videos", interactions ? "liveInteractions" : "liveViews"],
  ];
  return (
    <div className="mt-5 space-y-4">
      {items.map(([label, field]) => (
        <div key={field}>
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span>{label}</span>
            <EditValue values={values} field={field} onChange={onChange} className="font-semibold" />
          </div>
          <div className="h-[9px] rounded-full bg-[#293035]">
            {label === "Reels" ? (
              <div className="flex h-full w-full overflow-hidden rounded-full">
                <span className="h-full rounded-full" style={{ flex: 14, background: PRIMARY_PINK }} />
                <span className="h-full w-[3px] shrink-0 rounded-full bg-[#0b1013]" />
                <span className="h-full min-w-0 rounded-full" style={{ flex: 85, background: "#e17bdd" }} />
                <span className="h-full w-[3px] shrink-0 rounded-full bg-[#0b1013]" />
                <span className="h-full min-w-[3px] rounded-full" style={{ flex: 1, background: "#371936" }} />
              </div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

function PageCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-[#10171b] px-4 py-4 ${className}`}>{children}</section>;
}

function AccountStatusIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-[18px] w-[18px] shrink-0">
      <defs>
        <radialGradient id="account-status-orange" cx="43%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#ffad12" />
          <stop offset="58%" stopColor="#ff9000" />
          <stop offset="100%" stopColor="#ff7900" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#account-status-orange)" />
      <path d="M32 17.5c-2.6 0-4.7 2.1-4.6 4.7l1.3 15.7c.1 1.9 1.5 3.3 3.3 3.3s3.2-1.4 3.3-3.3l1.3-15.7c.1-2.6-2-4.7-4.6-4.7Z" fill="#241404" />
      <circle cx="32" cy="48.5" r="3.8" fill="#241404" />
    </svg>
  );
}

function AccountStatusResolvedIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-[18px] w-[18px] shrink-0">
      <defs>
        <radialGradient id="account-status-green" cx="44%" cy="42%" r="70%">
          <stop offset="0%" stopColor="#08f45b" />
          <stop offset="62%" stopColor="#00e951" />
          <stop offset="100%" stopColor="#00d748" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#account-status-green)" />
      <path d="m20.5 32.5 8.4 8.4 15.8-17.2" fill="none" stroke="#080b0d" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PageEditor({ onExit }: { onExit: () => void }) {
  const [page, setPage] = useState<PageTab>("Home");
  const [values, setValues] = useState<PageValues>(initialPageValues);
  const [selectedMetric, setSelectedMetric] = useState("views");
  const [contentSort, setContentSort] = useState("Latest");
  const [interactionFilter, setInteractionFilter] = useState("All");
  const [locationType, setLocationType] = useState<"Countries" | "Cities">("Countries");
  const [activeDay, setActiveDay] = useState("Su");
  const [infoOpen, setInfoOpen] = useState(false);
  const [topGap, setTopGap] = useState(false);
  const [accountStatusResolved, setAccountStatusResolved] = useState(false);
  const [contentSections, setContentSections] = useState<ContentSection[]>(STARTER_CONTENT_SECTIONS);
  const [isContentDialogOpen, setIsContentDialogOpen] = useState(false);
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  const [contentDraft, setContentDraft] = useState<ContentSectionDraft>(EMPTY_CONTENT_SECTION);
  const [graphPointsVisible, setGraphPointsVisible] = useState(false);
  const contentHoldTimerRef = useRef<number | null>(null);
  const infoMenuRef = useRef<HTMLDivElement | null>(null);
  const infoHoldTimerRef = useRef<number | null>(null);
  const infoShimmerTimerRef = useRef<number | null>(null);
  const infoHoldTriggeredRef = useRef(false);
  const [infoShimmering, setInfoShimmering] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PAGE_VALUES_KEY);
      if (saved) setValues({ ...initialPageValues, ...JSON.parse(saved) as PageValues });
    } catch {}
  }, []);

  useEffect(() => {
    try { setTopGap(localStorage.getItem(PAGE_EDITOR_TOP_GAP_KEY) === "on"); } catch {}
  }, []);

  useEffect(() => {
    if (!infoOpen) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!infoMenuRef.current?.contains(event.target as Node)) setInfoOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [infoOpen]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONTENT_SECTIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (Array.isArray(parsed)) setContentSections(parsed.filter(isContentSection));
      }
    } catch {}
  }, []);

  useEffect(() => () => {
    if (contentHoldTimerRef.current !== null) window.clearTimeout(contentHoldTimerRef.current);
    if (infoHoldTimerRef.current !== null) window.clearTimeout(infoHoldTimerRef.current);
    if (infoShimmerTimerRef.current !== null) window.clearTimeout(infoShimmerTimerRef.current);
  }, []);

  const update = (field: string, value: string) => {
    const group = BALANCED_PERCENT_GROUPS.find((fields) => fields.includes(field));
    const next = group
      ? { ...values, ...rebalancePercentGroup(values, group, field, value) }
      : { ...values, [field]: value };

    if (AGE_PERCENT_FIELDS.includes(field)) {
      AGE_PERCENT_FIELDS.forEach((ageField) => {
        const womenField = `${ageField}Women`;
        const menField = `${ageField}Men`;
        const oldWomen = percent(values[womenField] ?? "0");
        const oldMen = percent(values[menField] ?? "0");
        const oldTotal = oldWomen + oldMen;
        const newTotal = percent(next[ageField] ?? "0");
        const womenShare = oldTotal > 0 ? oldWomen / oldTotal : 0.5;
        const womenValue = Math.round(newTotal * womenShare * 10) / 10;
        next[womenField] = formatPercent(womenValue);
        next[menField] = formatPercent(Math.max(0, newTotal - womenValue));
      });
    }

    setValues(next);
    try { localStorage.setItem(PAGE_VALUES_KEY, JSON.stringify(next)); } catch {}
  };
  const updateContentSection = (id: string, field: ContentSectionField, value: string) => {
    setContentSections((sections) => sections.map((section) => section.id === id ? { ...section, [field]: value } : section));
  };
  const openNewContentSection = () => {
    setEditingContentId(null);
    setContentDraft({ ...EMPTY_CONTENT_SECTION });
    setIsContentDialogOpen(true);
  };
  const openEditContentSection = (section: ContentSection) => {
    setEditingContentId(section.id);
    setContentDraft({
      thumbnail: section.thumbnail,
      title: section.title,
      age: section.age,
      likes: section.likes,
      comments: section.comments,
      shares: section.shares,
      views: section.views,
    });
    setIsContentDialogOpen(true);
  };
  const closeContentDialog = () => {
    setIsContentDialogOpen(false);
    setEditingContentId(null);
  };
  const submitContentSection = (event: FormEvent) => {
    event.preventDefault();
    const section = { ...contentDraft, id: editingContentId ?? crypto.randomUUID() };
    setContentSections((sections) => editingContentId
      ? sections.map((item) => item.id === editingContentId ? section : item)
      : [section, ...sections]);
    closeContentDialog();
  };
  const deleteContentSection = (id: string) => {
    setContentSections((sections) => sections.filter((section) => section.id !== id));
    if (editingContentId === id) closeContentDialog();
  };
  const cancelContentHold = () => {
    if (contentHoldTimerRef.current !== null) window.clearTimeout(contentHoldTimerRef.current);
    contentHoldTimerRef.current = null;
  };
  const startContentHold = () => {
    cancelContentHold();
    contentHoldTimerRef.current = window.setTimeout(() => {
      contentHoldTimerRef.current = null;
      openNewContentSection();
    }, 1500);
  };
  const saveDashboard = () => {
    try {
      localStorage.setItem(PAGE_VALUES_KEY, JSON.stringify(values));
      localStorage.setItem(CONTENT_SECTIONS_KEY, JSON.stringify(contentSections));
    } catch {}
    setGraphPointsVisible(false);
  };
  const toggleTopGap = () => setTopGap((current) => {
    const next = !current;
    try { localStorage.setItem(PAGE_EDITOR_TOP_GAP_KEY, next ? "on" : "off"); } catch {}
    return next;
  });
  const infoMenuOptions = [{ id: "top-gap", label: "Top gap", checked: topGap, onToggle: toggleTopGap }];
  const showInfoShimmer = () => {
    setInfoShimmering(true);
    if (infoShimmerTimerRef.current !== null) window.clearTimeout(infoShimmerTimerRef.current);
    infoShimmerTimerRef.current = window.setTimeout(() => {
      setInfoShimmering(false);
      infoShimmerTimerRef.current = null;
    }, 650);
  };
  const startInfoHold = () => {
    infoHoldTriggeredRef.current = false;
    if (infoHoldTimerRef.current !== null) window.clearTimeout(infoHoldTimerRef.current);
    infoHoldTimerRef.current = window.setTimeout(() => {
      infoHoldTriggeredRef.current = true;
      infoHoldTimerRef.current = null;
      setInfoOpen(true);
    }, 2000);
  };
  const finishInfoHold = () => {
    if (infoHoldTimerRef.current !== null) window.clearTimeout(infoHoldTimerRef.current);
    infoHoldTimerRef.current = null;
    if (!infoHoldTriggeredRef.current) showInfoShimmer();
  };
  const cancelInfoHold = () => {
    if (infoHoldTimerRef.current !== null) window.clearTimeout(infoHoldTimerRef.current);
    infoHoldTimerRef.current = null;
  };
  const edit = (field: string, className = "") => <EditValue values={values} field={field} onChange={update} className={className} />;
  const tabs: PageTab[] = ["Home", "Performance", "Content", "Audience"];
  const changePeriod = (value: string) => update("period", value);

  const renderHome = () => (
    <div className="space-y-3">
      <PageCard className="pb-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">Summary</h2>
          <DatePicker value={values.period} onChange={changePeriod} />
        </div>
        <div className="mt-4 grid grid-cols-[1.28fr_1fr] grid-rows-2 gap-x-3 gap-y-3">
          <div className="row-span-2 flex min-h-[211px] flex-col rounded-[14px] bg-[#242a2f] p-4">
            <div className="text-[11px] text-white/65">{edit("viewsLabel")}</div>
            <div className="mt-0.5 text-[18px] font-semibold leading-6">{edit("views")}</div>
            <div className="mt-0.5 text-[11px] text-white/55">{edit("viewsChange")}</div>
            <EditableLineGraph
              values={values}
              field="homeViewsGraph"
              defaults={HOME_VIEWS_GRAPH}
              onChange={update}
              width={150}
              height={62}
              top={8}
              bottom={54}
              strokeWidth={2.2}
              className="mt-auto h-[60px] w-full"
              showPoints={graphPointsVisible}
              onEdit={() => setGraphPointsVisible(true)}
            />
            <div className="mt-1 flex justify-between text-[9px] text-white/55">{edit("homeGraphStartDate")} {edit("homeGraphEndDate")}</div>
          </div>
          <SmallMetric values={values} labelField="followersLabel" valueField="followers" changeField="followersChange" onChange={update} />
          <SmallMetric values={values} labelField="netFollowersLabel" valueField="netFollowers" onChange={update} />
        </div>
      </PageCard>

      <PageCard>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">Tools</h2>
          <ChevronRight className="h-5 w-5 text-white/75" />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <ToolTile
            title="Account Status"
            pressed={accountStatusResolved}
            onClick={() => setAccountStatusResolved((current) => !current)}
            icon={accountStatusResolved ? <AccountStatusResolvedIcon /> : <AccountStatusIcon />}
          />
          <ToolTile title="Ad tools" icon={<TrendingUp className="h-[17px] w-[17px]" />} />
          <ToolTile title="Monetisation" icon={<CircleDollarSign className="h-[17px] w-[17px]" />} />
          <ToolTile title="Monthly recap" icon={<History className="h-[17px] w-[17px]" />} />
          <ToolTile title="Competitive insights" detail="Meta One" />
          <ToolTile title="Scheduled content" icon={<CalendarDays className="h-[17px] w-[17px]" />} />
        </div>
      </PageCard>
    </div>
  );

  const renderPerformance = () => (
    <div className="flex flex-col">
      <PageCard className="overflow-hidden pb-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">All content</h2>
          <DatePicker value={values.period} onChange={changePeriod} />
        </div>
        <MetricStrip>
          <MetricCard values={values} label="Views" value="views" change="viewsChange" selected={selectedMetric === "views"} onClick={() => setSelectedMetric("views")} onChange={update} />
          <MetricCard values={values} label="Viewers" value="viewers" change="viewersChange" selected={selectedMetric === "viewers"} onClick={() => setSelectedMetric("viewers")} onChange={update} />
          <MetricCard values={values} label="Follows" value="follows" change="followsChange" selected={selectedMetric === "follows"} onClick={() => setSelectedMetric("follows")} onChange={update} />
          <MetricCard values={values} label="Unfollows" value="unfollows" selected={selectedMetric === "unfollows"} onClick={() => setSelectedMetric("unfollows")} onChange={update} />
          <MetricCard values={values} label="Non-follower views" value="nonFollowerViews" change="nonFollowerViewsChange" selected={selectedMetric === "nonFollowerViews"} onClick={() => setSelectedMetric("nonFollowerViews")} onChange={update} />
        </MetricStrip>
        <TrendChart values={values} onChange={update} showPoints={graphPointsVisible} onEdit={() => setGraphPointsVisible(true)} />
        <p className="mt-4 text-[11px] text-white/55">Graph only shows data from Instagram.</p>
      </PageCard>

      <div aria-hidden="true" className="my-2 h-[2px] w-full rounded-full bg-[#2b3036]" />

      <PageCard>
        <SectionTitle>Views by content type</SectionTitle>
        <Legend items={[["Followers", PRIMARY_PINK], ["Non-followers", "#e17bdd"], ["Facebook", "#371936"]]} />
        <ContentTypeRows values={values} onChange={update} />
      </PageCard>

      <PageCard className="mt-3">
        <SectionTitle>Interactions by content type</SectionTitle>
        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {["All", "Likes", "Comments", "Reposts", "Shares", "Saves"].map((item) => (
            <button key={item} type="button" onClick={() => setInteractionFilter(item)} className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12px] ${interactionFilter === item ? "border-transparent bg-[#242a2f]" : "border-white/15"}`}>
              {INTERACTION_ICONS[item] ? <img src={INTERACTION_ICONS[item]} alt="" aria-hidden="true" className="h-[18px] w-[18px] object-contain" /> : null}
              {item}
            </button>
          ))}
        </div>
        <Legend items={[["Followers", PRIMARY_PINK], ["Non-followers", "#e17bdd"], ["Facebook", "#371936"]]} />
        <ContentTypeRows values={values} onChange={update} interactions />
      </PageCard>

      <PageCard className="mt-3">
        <SectionTitle>Profile activity</SectionTitle>
        <div className="mt-4 space-y-3">
          {[
            { label: "Profile visits", field: "profileVisits", icon: <CircleUserRound className="h-5 w-5" /> },
            { label: "Bio link taps", field: "bioLinkTaps", icon: <ExternalLink className="h-5 w-5" /> },
            { label: "Business address taps", field: "businessAddressTaps", icon: <Store className="h-5 w-5" /> },
          ].map(({ label, field, icon }) => (
            <div key={field} className="flex items-center gap-3 py-1">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#242a2f] text-white/90">{icon}</span>
              <span className="min-w-0 flex-1 text-[13px]">{label}</span>
              <EditValue values={values} field={field} onChange={update} className="text-[15px] font-medium" />
            </div>
          ))}
        </div>
      </PageCard>
    </div>
  );

  const renderContent = () => (
    <PageCard className="min-h-[calc(100dvh-170px)]">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="All content. Hold for 1.5 seconds to add a content section."
          onPointerDown={startContentHold}
          onPointerUp={cancelContentHold}
          onPointerLeave={cancelContentHold}
          onPointerCancel={cancelContentHold}
          onContextMenu={(event) => event.preventDefault()}
          className="flex select-none items-center gap-1 text-[15px] font-semibold touch-none"
        >
          All content<ChevronDown className="h-4 w-4" />
        </button>
        <DatePicker value={values.period} onChange={changePeriod} />
      </div>
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {["Latest", "Views", "Viewers", "Follows", "Likes"].map((item) => (
          <button key={item} type="button" onClick={() => setContentSort(item)} className={`h-10 shrink-0 rounded-full border px-4 text-[12px] ${contentSort === item ? "border-transparent bg-[#242a2f]" : "border-white/15"}`}>{item}</button>
        ))}
      </div>
      <div className="mt-5 space-y-4">
        {contentSections.map((section) => (
          <ContentSectionRow
            key={section.id}
            item={section}
            onChange={updateContentSection}
            onEdit={() => openEditContentSection(section)}
            onDelete={() => deleteContentSection(section.id)}
          />
        ))}
        {contentSections.length === 0 ? <p className="py-8 text-center text-sm text-white/50">Hold “All content” for 1.5 seconds to add a section.</p> : null}
      </div>
    </PageCard>
  );

  const renderAudience = () => (
    <div className="space-y-3">
      <PageCard className="overflow-hidden pb-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">All content</h2>
          <DatePicker value={values.period} onChange={changePeriod} />
        </div>
        <MetricStrip>
          <MetricCard values={values} label="Followers" value="audienceFollowers" change="audienceFollowersChange" selected={selectedMetric === "audienceFollowers"} onClick={() => setSelectedMetric("audienceFollowers")} onChange={update} />
          <MetricCard values={values} label="Net followers" value="audienceNetFollowers" selected={selectedMetric === "audienceNetFollowers"} onClick={() => setSelectedMetric("audienceNetFollowers")} onChange={update} />
          <MetricCard values={values} label="Follows" value="audienceFollows" selected={selectedMetric === "audienceFollows"} onClick={() => setSelectedMetric("audienceFollows")} onChange={update} />
          <MetricCard values={values} label="Unfollows" value="audienceUnfollows" selected={selectedMetric === "audienceUnfollows"} onClick={() => setSelectedMetric("audienceUnfollows")} onChange={update} />
        </MetricStrip>
        <TrendChart values={values} onChange={update} audience showPoints={graphPointsVisible} onEdit={() => setGraphPointsVisible(true)} />
      </PageCard>

      <PageCard>
        <SectionTitle>Gender</SectionTitle>
        <div className="mt-5 space-y-4">
          <PercentRow values={values} field="womenLabel" valueField="women" onChange={update} />
          <PercentRow values={values} field="menLabel" valueField="men" onChange={update} color="#e17bdd" />
        </div>
        <div className="mt-6">
          <SectionTitle>Age range</SectionTitle>
          <Legend items={[["Women", PRIMARY_PINK], ["Men", "#e17bdd"]]} />
          <div className="mt-5 space-y-4">
            {[
              ["age1Label", "age1", "age1Women", "age1Men"], ["age2Label", "age2", "age2Women", "age2Men"],
              ["age3Label", "age3", "age3Women", "age3Men"], ["age4Label", "age4", "age4Women", "age4Men"],
              ["age5Label", "age5", "age5Women", "age5Men"], ["age6Label", "age6", "age6Women", "age6Men"],
              ["age7Label", "age7", "age7Women", "age7Men"],
            ].map(([label, totalField, womenField, menField]) => (
              <PercentRow key={label} values={values} field={label} valueField={totalField} segmentField={womenField} secondField={menField} secondColor="#e17bdd" onChange={update} />
            ))}
          </div>
        </div>
      </PageCard>

      <PageCard>
        <SectionTitle>Top locations</SectionTitle>
        <div className="mt-4 flex gap-2">
          {["Countries", "Cities"].map((item) => (
            <button key={item} type="button" onClick={() => setLocationType(item as "Countries" | "Cities")} className={`h-9 rounded-full border px-4 text-[12px] ${locationType === item ? "border-transparent bg-[#242a2f]" : "border-white/15"}`}>{item}</button>
          ))}
        </div>
        <div className="mt-5">
          {Array.from({ length: 5 }, (_, i) => {
            const index = i + 1;
            const prefix = locationType === "Countries" ? "country" : "city";
            return <PercentRow key={`${prefix}${index}`} values={values} field={`${prefix}${index}`} valueField={`${prefix}${index}Value`} onChange={update} />;
          })}
        </div>
      </PageCard>

      <PageCard>
        <SectionTitle>Top languages</SectionTitle>
        <div className="mt-5">
          {Array.from({ length: 5 }, (_, i) => {
            const index = i + 1;
            return <PercentRow key={`language${index}`} values={values} field={`language${index}`} valueField={`language${index}Value`} onChange={update} />;
          })}
        </div>
      </PageCard>

      <PageCard>
        <SectionTitle>Follower active times</SectionTitle>
        <p className="mt-1 text-[11px] text-white/55">Based on your current time zone (IST)</p>
        <div className="mt-4 grid grid-cols-7 gap-2">
          {["Su", "M", "Tu", "W", "Th", "F", "Sa"].map((day) => (
            <button key={day} type="button" onClick={() => setActiveDay(day)} className={`h-9 rounded-full border text-[11px] ${activeDay === day ? "border-transparent bg-[#242a2f]" : "border-white/15"}`}>{day}</button>
          ))}
        </div>
        <EditableBarGraph values={values} field={`activeTimes-${activeDay}`} defaults={ACTIVE_TIMES_GRAPH} onChange={update} activeDay={activeDay} />
        <p className="mt-2 text-[11px] text-white/55">Drag a bar up or down to edit it.</p>
      </PageCard>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#0b1013] text-white" style={{ fontFamily: "Roboto, system-ui, sans-serif" }}>
      <div className="mx-auto min-h-[100dvh] max-w-[430px] bg-[#0b1013]">
        <header className="sticky top-0 z-40 bg-[#0b1013]" style={{ paddingTop: topGap ? "calc(env(safe-area-inset-top, 0px) + 1.26rem)" : undefined }}>
          <div className="flex h-[52px] items-center gap-4 px-4">
            <button type="button" onClick={onExit} aria-label="Return to Single editor" className="-ml-1 flex h-9 w-9 items-center justify-center text-white"><ArrowLeft className="h-6 w-6" strokeWidth={2.2} /></button>
            <div className="min-w-0 flex-1 truncate text-[17px] font-semibold tracking-[-0.02em]">{edit("dashboardTitle")}</div>
            <button type="button" onClick={saveDashboard} aria-label="Save dashboard" title="Save changes" className="flex h-9 w-8 items-center justify-center"><Share className="h-[22px] w-[22px]" strokeWidth={2} /></button>
            <div className="relative" ref={infoMenuRef}>
              <button
                type="button"
                onPointerDown={(event) => { if (event.button === 0) startInfoHold(); }}
                onPointerUp={finishInfoHold}
                onPointerLeave={cancelInfoHold}
                onPointerCancel={cancelInfoHold}
                onContextMenu={(event) => event.preventDefault()}
                onClick={(event) => { if (event.detail === 0) { showInfoShimmer(); setInfoOpen(true); } }}
                aria-label="Dashboard information. Hold for 2 seconds to open options."
                aria-haspopup="true"
                aria-expanded={infoOpen}
                className="flex h-9 w-8 items-center justify-center"
              ><Info className="h-[22px] w-[22px]" strokeWidth={2} /></button>
              {infoOpen ? (
                <div aria-label="Page editor options" className="absolute right-0 top-10 z-50 w-52 rounded-xl border border-white/10 bg-[#242a2f] p-2 shadow-xl">
                  {infoMenuOptions.map((option) => (
                    <button key={option.id} type="button" role="switch" aria-checked={option.checked} onClick={option.onToggle} className="flex min-h-10 w-full items-center justify-between rounded-lg px-2 text-left text-sm text-white hover:bg-white/10">
                      <span>{option.label}</span>
                      <span className={`relative h-5 w-9 rounded-full transition-colors ${option.checked ? "bg-[#eb22d4]" : "bg-white/20"}`}>
                        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${option.checked ? "translate-x-[18px]" : "translate-x-0.5"}`} />
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <nav className="grid h-[54px] grid-cols-4 border-b border-white/10 px-2">
            {tabs.map((item) => (
              <button key={item} type="button" onClick={() => setPage(item)} className={`relative flex items-center justify-center text-[13px] font-medium ${page === item ? "text-white" : "text-white/65"}`}>
                {item}
                {page === item ? <span className="absolute bottom-0 left-[10%] right-[10%] h-[2px] bg-white" /> : null}
              </button>
            ))}
          </nav>
        </header>

        <main className={`space-y-3 px-0 pb-4 pt-3 ${infoShimmering ? "insight-shimmer-surface" : ""}`}>
          {page === "Home" ? renderHome() : null}
          {page === "Performance" ? renderPerformance() : null}
          {page === "Content" ? renderContent() : null}
          {page === "Audience" ? renderAudience() : null}
        </main>

        {isContentDialogOpen ? (
          <ContentSectionDialog
            draft={contentDraft}
            onChange={(field, value) => setContentDraft((current) => ({ ...current, [field]: value }))}
            onClose={closeContentDialog}
            onSubmit={submitContentSection}
            editing={editingContentId !== null}
          />
        ) : null}

      </div>
    </div>
  );
}

export function PageEditorAccess({ onExit, onAccess, openOnMount = true }: { onExit: () => void; onAccess?: () => void; openOnMount?: boolean }) {
  const [access, setAccess] = useState<"checking" | "required" | "allowed">(openOnMount ? "checking" : "required");
  const [shouldCheckSession, setShouldCheckSession] = useState(openOnMount);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasSavedSession, setHasSavedSession] = useState(false);

  useEffect(() => {
    let active = true;
    let inFlight = false;

    if (!shouldCheckSession) {
      setHasSavedSession(Boolean(loadSession("page")));
      return () => { active = false; };
    }

    if (import.meta.env.DEV) {
      setAccess("allowed");
      return () => { active = false; };
    }

    const check = async (initial = false) => {
      const session = loadSession("page");
      if (!session) {
        if (active) {
          setHasSavedSession(false);
          setAccess("required");
        }
        return;
      }
      if (initial && active) setAccess("checking");
      if (inFlight) return;
      inFlight = true;
      try {
        const status = await getLicenseStatus(session.token, "page");
        if (status.token && status.expiresAt) {
          saveSession({ ...session, token: status.token, expiresAt: status.expiresAt, license: status.license }, "page");
        }
        if (active) rememberEditor("page");
        if (active) {
          setHasSavedSession(true);
          setAccess("allowed");
        }
      } catch (error) {
        if (isLicenseDenied(error)) {
          clearSession("page");
          if (active) {
            setHasSavedSession(false);
            setMessage("This Page editor key has expired or been disabled. Enter a valid Page editor key to continue.");
            setAccess("required");
          }
        } else if (initial && active) {
          setAccess("checking");
        }
      } finally {
        inFlight = false;
      }
    };

    void check(true);
    const intervalId = window.setInterval(() => { void check(); }, 60_000);
    const handleFocus = () => { void check(); };
    const handleVisibility = () => { if (document.visibilityState === "visible") void check(); };
    window.addEventListener("focus", handleFocus);
    window.addEventListener("online", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("online", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [shouldCheckSession]);

  async function continueWithSavedSession() {
    if (busy) return;
    const session = loadSession("page");
    if (!session) {
      setHasSavedSession(false);
      setMessage("No saved Page editor session was found. Enter a Page editor key to continue.");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      const status = await getLicenseStatus(session.token, "page");
      if (status.token && status.expiresAt) {
        saveSession({ ...session, token: status.token, expiresAt: status.expiresAt, license: status.license }, "page");
      }
      rememberEditor("page");
      setHasSavedSession(true);
      setShouldCheckSession(true);
      setAccess("allowed");
      onAccess?.();
    } catch (error) {
      if (isLicenseDenied(error)) {
        clearSession("page");
        setHasSavedSession(false);
      }
      setMessage(error instanceof Error ? error.message : "Could not check Page editor access.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await activateLicense(code, createDeviceId(), import.meta.env.VITE_APP_VERSION ?? "web", "page");
      setCode("");
      setHasSavedSession(true);
      setShouldCheckSession(true);
      setAccess("allowed");
      onAccess?.();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Page editor activation failed.");
    } finally {
      setBusy(false);
    }
  }

  if (access === "allowed") return <PageEditor onExit={onExit} />;

  const panel = (
    <section className="min-w-0 rounded-2xl border border-white/10 bg-zinc-900 p-7 shadow-2xl">
      <p className="text-xs font-semibold uppercase tracking-[.2em]" style={{ color: PRIMARY_PINK }}>EditFlow</p>
      <p className="mt-3 text-xs font-semibold uppercase tracking-[.16em] text-zinc-400">Page editor</p>
      <h1 className="mt-2 text-2xl font-semibold">Enter Access Code</h1>
      {access === "checking" ? (
        <p className="mt-3 text-zinc-400">Checking Page editor access…</p>
      ) : (
        <>
          {hasSavedSession && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void continueWithSavedSession()}
              className="mt-5 w-full rounded-lg border border-[#eb22d4]/60 px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Checking saved access…" : "Continue to Page editor"}
            </button>
          )}
          <form className="mt-6 space-y-4" onSubmit={submit}>
            <label className="block">
              <span className="sr-only">Page editor access code</span>
              <input
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                placeholder="A8KD-4F9Q-LX7P"
                required
                maxLength={14}
                autoComplete="off"
                autoFocus
                className="w-full rounded-lg border border-white/15 bg-black px-3 py-3 font-mono tracking-wider outline-none focus:border-[#eb22d4]"
                style={{ caretColor: PRIMARY_PINK }}
              />
            </label>
            {message && <p role="alert" className="text-sm text-red-400">{message}</p>}
            <button disabled={busy} className="w-full rounded-lg px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50" style={{ backgroundColor: PRIMARY_PINK }}>
              {busy ? "Checking key…" : "Open Page editor"}
            </button>
          </form>
        </>
      )}
    </section>
  );

  return openOnMount ? (
    <main className="grid min-h-screen place-items-center bg-[#0c0f14] p-6 text-white">
      <div className="w-full max-w-sm">
        {panel}
        <button type="button" onClick={onExit} className="mt-5 text-sm text-zinc-400 underline underline-offset-4">
          Back to Single editor
        </button>
      </div>
    </main>
  ) : panel;
}

function SmallMetric({ values, labelField, valueField, changeField, onChange }: {
  values: PageValues;
  labelField: string;
  valueField: string;
  changeField?: string;
  onChange: (field: string, value: string) => void;
}) {
  return (
    <div className="flex min-h-[98px] flex-col rounded-[14px] bg-[#242a2f] p-4">
      <div className="text-[11px] leading-4 text-white/65"><EditValue values={values} field={labelField} onChange={onChange} /></div>
      <div className="mt-0.5 text-[17px] font-semibold leading-6"><EditValue values={values} field={valueField} onChange={onChange} /></div>
      {changeField ? <div className="mt-0.5 text-[11px] text-white/55"><EditValue values={values} field={changeField} onChange={onChange} /></div> : null}
    </div>
  );
}

function ToolTile({ title, icon, detail, onClick, pressed }: { title: string; icon?: React.ReactNode; detail?: string; onClick?: () => void; pressed?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={pressed} className="flex h-[86px] flex-col justify-between rounded-[13px] bg-[#242a2f] p-3 text-left">
      <span className="text-[11px] font-semibold leading-[14px]">{title}</span>
      {detail ? <span className="text-[11px] text-sky-300">{detail}</span> : icon ?? <Clock3 className="h-4 w-4" />}
    </button>
  );
}
