import { useEffect, useState, type FormEvent } from "react";
import {
  activateLicense,
  clearSession,
  createDeviceId,
  getLicenseStatus,
  isLicenseDenied,
  loadSession,
  saveSession,
} from "@/services/license";
import {
  ArrowLeft,
  BatteryFull,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  History,
  Info,
  Share,
  Signal,
  TriangleAlert,
  TrendingUp,
  Wifi,
} from "lucide-react";

type PageTab = "Home" | "Performance" | "Content" | "Audience";
type PageValues = Record<string, string>;

const PAGE_VALUES_KEY = "reel-insights-page-editor-data-v1";
const PRIMARY_PINK = "#eb22d4";

const initialPageValues: PageValues = {
  dashboardTitle: "Your dashboard",
  period: "30 days",
  viewsLabel: "Views",
  views: "492,669",
  viewsChange: "-58.1% vs 6 Nov",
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
  reelsViews: "491K",
  postsViews: "0",
  storiesViews: "0",
  liveViews: "0",
  reelsInteractions: "33.3K",
  postsInteractions: "0",
  storiesInteractions: "0",
  liveInteractions: "0",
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
  country5: "United States", country5Value: "1.4%",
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

function percent(value: string) {
  const parsed = Number.parseFloat(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? Math.max(0, Math.min(100, parsed)) : 0;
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
  return (
    <div className="mb-4 last:mb-0">
      <div className="mb-2 flex items-center justify-between text-[12px]">
        <EditValue values={values} field={field} onChange={onChange} className="text-white/95" />
        <EditValue values={values} field={valueField} onChange={onChange} className="font-medium text-white/95" />
      </div>
      <div className="h-[9px] overflow-hidden rounded-full bg-[#293035]">
        <div className="flex h-full" style={{ width: `${total}%` }}>
          <span className="h-full" style={{ width: `${first / Math.max(0.01, first + second) * 100}%`, background: color }} />
          {secondField && secondColor ? <span className="h-full flex-1" style={{ background: secondColor }} /> : null}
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
      <EditValue values={values} field={value} onChange={onChange} className="mt-0.5 block text-[17px] font-semibold leading-6" />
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

function TrendChart({ audience = false }: { audience?: boolean }) {
  const points = audience
    ? "M0,18 L18,24 L38,35 L56,42 L76,54 L96,61 L116,72 L136,80 L156,84 L176,93 L196,98 L216,105 L236,111 L256,120 L278,130 L300,136"
    : "M0,78 L18,86 L34,82 L50,78 L67,35 L83,62 L100,85 L116,92 L133,70 L150,83 L166,47 L182,77 L198,85 L214,88 L230,84 L246,87 L262,85 L278,83 L291,47 L304,81 L320,83";
  const topLabel = audience ? "17.8K" : "38.9K";
  const midLabel = audience ? "17K" : "19.4K";
  return (
    <div className="relative mt-6 h-[166px] pl-9">
      <div className="absolute left-0 top-0 text-[11px] text-white/55">{topLabel}</div>
      {!audience ? <div className="absolute left-0 top-[45%] -translate-y-1/2 text-[11px] text-white/55">{midLabel}</div> : null}
      <div className="absolute bottom-[21px] left-0 text-[11px] text-white/55">{audience ? midLabel : "0"}</div>
      <svg viewBox="0 0 320 150" preserveAspectRatio="none" className="h-[138px] w-full overflow-visible">
        <line x1="0" y1="10" x2="320" y2="10" stroke="rgba(255,255,255,.09)" />
        {!audience ? <line x1="0" y1="70" x2="320" y2="70" stroke="rgba(255,255,255,.08)" /> : null}
        <line x1="0" y1="130" x2="320" y2="130" stroke="rgba(255,255,255,.09)" />
        <path d={points} fill="none" stroke={PRIMARY_PINK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="absolute bottom-0 left-9 right-0 flex justify-between text-[10px] text-white/55">
        <span>7 Nov</span><span>22 Nov</span><span>6 Dec</span>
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
            {label === "Reels" ? <div className="flex h-full w-[100%] overflow-hidden rounded-full"><span className="w-[14%] bg-[#eb22d4]" /><span className="flex-1 bg-[#e17bdd]" /></div> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

function PageCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-[#10171b] px-4 py-4 ${className}`}>{children}</section>;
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

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PAGE_VALUES_KEY);
      if (saved) setValues({ ...initialPageValues, ...JSON.parse(saved) as PageValues });
    } catch {}
  }, []);

  const update = (field: string, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    try { localStorage.setItem(PAGE_VALUES_KEY, JSON.stringify(next)); } catch {}
  };
  const edit = (field: string, className = "") => <EditValue values={values} field={field} onChange={update} className={className} />;
  const tabs: PageTab[] = ["Home", "Performance", "Content", "Audience"];
  const changePeriod = (value: string) => update("period", value);

  const share = () => {
    if (navigator.share) void navigator.share({ title: values.dashboardTitle, url: window.location.href }).catch(() => {});
    else if (navigator.clipboard) void navigator.clipboard.writeText(window.location.href).catch(() => {});
  };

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
            <svg viewBox="0 0 150 62" preserveAspectRatio="none" className="mt-auto h-[60px] w-full">
            <path d="M1 46 L9 40 L17 43 L25 27 L33 45 L43 40 L52 38 L60 14 L69 44 L78 36 L86 39 L94 48 L102 40 L112 42 L122 41 L132 44 L141 20 L149 45" fill="none" stroke={PRIMARY_PINK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="mt-1 flex justify-between text-[9px] text-white/55"><span>7 Nov</span><span>6 Dec</span></div>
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
          <ToolTile title="Account Status" icon={<TriangleAlert className="h-[17px] w-[17px] text-orange-400" fill="currentColor" />} />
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
    <div className="space-y-3">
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
        </MetricStrip>
        <TrendChart />
        <p className="mt-4 text-[11px] text-white/55">Graph only shows data from Instagram.</p>
      </PageCard>

      <PageCard>
        <SectionTitle>Views by content type</SectionTitle>
        <Legend items={[["Followers", PRIMARY_PINK], ["Non-followers", "#e17bdd"], ["Facebook", "#371936"]]} />
        <ContentTypeRows values={values} onChange={update} />
      </PageCard>

      <PageCard>
        <SectionTitle>Interactions by content type</SectionTitle>
        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {["All", "Likes", "Comments", "Reposts", "Shares", "Saves"].map((item) => (
            <button key={item} type="button" onClick={() => setInteractionFilter(item)} className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12px] ${interactionFilter === item ? "border-transparent bg-[#242a2f]" : "border-white/15"}`}>{item === "Likes" ? "♡ " : item === "Comments" ? "▢ " : item === "Reposts" ? "⟳ " : ""}{item}</button>
          ))}
        </div>
        <Legend items={[["Followers", PRIMARY_PINK], ["Non-followers", "#e17bdd"], ["Facebook", "#371936"]]} />
        <ContentTypeRows values={values} onChange={update} interactions />
      </PageCard>
    </div>
  );

  const renderContent = () => (
    <PageCard className="min-h-[calc(100dvh-170px)]">
      <div className="flex items-center justify-between">
        <button type="button" className="flex items-center gap-1 text-[15px] font-semibold">All content<ChevronDown className="h-4 w-4" /></button>
        <DatePicker value={values.period} onChange={changePeriod} />
      </div>
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {["Latest", "Views", "Viewers", "Follows", "Likes"].map((item) => (
          <button key={item} type="button" onClick={() => setContentSort(item)} className={`h-10 shrink-0 rounded-full border px-4 text-[12px] ${contentSort === item ? "border-transparent bg-[#242a2f]" : "border-white/15"}`}>{item}</button>
        ))}
      </div>
      <div className="mt-5 space-y-[26px]">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="h-[44px] w-[44px] shrink-0 rounded-sm bg-[#252a2f]" />
            <div className="space-y-2">
              <div className="h-3 w-[212px] max-w-[58vw] rounded-full bg-[#252a2f]" />
              <div className="h-3 w-[122px] max-w-[35vw] rounded-full bg-[#252a2f]" />
            </div>
          </div>
        ))}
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
        <TrendChart audience />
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
        <div className="mt-5 flex h-24 items-end justify-center gap-1.5 border-b" style={{ borderColor: PRIMARY_PINK }}>
          {[28, 43, 61, 90, 72, 71, 54, 46, 39, 51, 70, 58].map((height, index) => <div key={index} className="w-9 rounded-t-md" style={{ height: `${height}%`, backgroundColor: PRIMARY_PINK }} />)}
        </div>
      </PageCard>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#0b1013] text-white" style={{ fontFamily: "Roboto, system-ui, sans-serif" }}>
      <div className="mx-auto min-h-[100dvh] max-w-[430px] bg-[#0b1013]">
        <header className="sticky top-0 z-40 bg-[#0b1013]">
          <div className="flex h-[26px] items-center justify-between px-5 text-[11px] font-semibold">
            <div className="flex items-center gap-1.5"><span>08:42</span><span className="text-[10px]">◔ ·</span></div>
            <div className="flex items-center gap-1"><Signal className="h-3.5 w-3.5" /><Wifi className="h-3.5 w-3.5" /><BatteryFull className="h-4 w-4" /><span>87</span></div>
          </div>
          <div className="flex h-[52px] items-center gap-4 px-4">
            <button type="button" onClick={onExit} aria-label="Return to Single editor" className="-ml-1 flex h-9 w-9 items-center justify-center text-white"><ArrowLeft className="h-6 w-6" strokeWidth={2.2} /></button>
            <div className="min-w-0 flex-1 truncate text-[17px] font-semibold tracking-[-0.02em]">{edit("dashboardTitle")}</div>
            <button type="button" onClick={share} aria-label="Share dashboard" className="flex h-9 w-8 items-center justify-center"><Share className="h-[22px] w-[22px]" strokeWidth={2} /></button>
            <div className="relative">
              <button type="button" onClick={() => setInfoOpen((open) => !open)} aria-label="Dashboard information" className="flex h-9 w-8 items-center justify-center"><Info className="h-[22px] w-[22px]" strokeWidth={2} /></button>
              {infoOpen ? <div className="absolute right-0 top-10 z-50 w-52 rounded-xl bg-[#242a2f] p-3 text-xs leading-5 shadow-xl">Your dashboard summarizes performance and audience activity.</div> : null}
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

        <main className="space-y-3 px-0 pb-14 pt-3">
          {page === "Home" ? renderHome() : null}
          {page === "Performance" ? renderPerformance() : null}
          {page === "Content" ? renderContent() : null}
          {page === "Audience" ? renderAudience() : null}
        </main>

        <div className="fixed bottom-0 left-1/2 z-50 flex h-[40px] w-full max-w-[430px] -translate-x-1/2 items-center justify-around bg-[#0b1013] px-10 text-white/70" aria-hidden="true">
          <span className="flex h-4 items-center gap-[3px]"><i className="h-3.5 w-[2px] rounded-full bg-white/55" /><i className="h-3.5 w-[2px] rounded-full bg-white/55" /><i className="h-3.5 w-[2px] rounded-full bg-white/55" /></span>
          <span className="h-[17px] w-[17px] rounded-full border-2 border-white/55" />
          <ChevronDown className="h-5 w-5 -rotate-90" />
        </div>
      </div>
    </div>
  );
}

export function PageEditorAccess({ onExit, openOnMount = true }: { onExit: () => void; openOnMount?: boolean }) {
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
      setHasSavedSession(true);
      setShouldCheckSession(true);
      setAccess("allowed");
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
          <p className="mt-2 text-sm text-zinc-400">Enter a Page editor key to continue.</p>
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
            <label className="block text-sm text-zinc-300">
              Page editor access code
              <input
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                placeholder="A8KD-4F9Q-LX7P"
                required
                maxLength={14}
                autoComplete="off"
                autoFocus
                className="mt-2 w-full rounded-lg border border-white/15 bg-black px-3 py-3 font-mono tracking-wider outline-none focus:border-[#eb22d4]"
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

function ToolTile({ title, icon, detail }: { title: string; icon?: React.ReactNode; detail?: string }) {
  return (
    <button type="button" className="flex h-[86px] flex-col justify-between rounded-[13px] bg-[#242a2f] p-3 text-left">
      <span className="text-[11px] font-semibold leading-[14px]">{title}</span>
      {detail ? <span className="text-[11px] text-sky-300">{detail}</span> : icon ?? <Clock3 className="h-4 w-4" />}
    </button>
  );
}
