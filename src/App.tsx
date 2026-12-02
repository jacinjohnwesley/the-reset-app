import { useMemo, useState, type FormEvent } from "react";
import { Activity, CalendarCheck, ChartNoAxesCombined, Check, ChevronRight, ClipboardList, Download, LayoutDashboard, Moon, Plus, ShieldCheck, Sparkles, Target, X } from "lucide-react";
import type { AppData, Measurement, Tab } from "./types";
import { exportBackup, exportCsv, loadData, saveData } from "./lib/storage";

const habits = [
  { id: "sleep", title: "Protect my sleep", desc: "Create enough time for consistent, restorative sleep." },
  { id: "protein", title: "Protein with main meals", desc: "Include a satisfying protein source in main meals." },
  { id: "plants", title: "Fruit or vegetables", desc: "Add fibre-rich foods across the day." },
  { id: "water", title: "Drink water regularly", desc: "Stay hydrated throughout your waking hours." },
  { id: "movement", title: "Complete safe movement", desc: "Choose movement that fits your current capacity." },
  { id: "meals", title: "Plan meals around my schedule", desc: "Prepare balanced meals and snacks ahead of time." },
  { id: "health", title: "Follow my health plan", desc: "Follow clinician guidance and note symptoms or changes." }
];
const nav: { id: Tab; label: string; icon: any }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard }, { id: "daily", label: "Daily check-in", icon: CalendarCheck },
  { id: "body", label: "Body analytics", icon: ChartNoAxesCombined }, { id: "sleep", label: "Sleep", icon: Moon }, { id: "plan", label: "90-day plan", icon: ClipboardList }
];
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-"); };
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [tab, setTab] = useState<Tab>("overview");
  const [selectedDate, setSelectedDate] = useState(today());
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState("");
  const persist = (next: AppData) => { setData(next); saveData(next); };
  const record = data.days[selectedDate] || { habits: [], notes: "" };
  const day = clamp(Math.floor((new Date(today()+"T12:00:00").getTime() - new Date(data.startDate+"T12:00:00").getTime()) / 86400000) + 1, 1, 90);
  const phase = day <= 30 ? "Foundation" : day <= 60 ? "Build" : "Sustain";
  const measurements = useMemo(() => [...data.measurements].sort((a,b) => a.date.localeCompare(b.date)), [data.measurements]);
  const latest = measurements[measurements.length-1], first = measurements[0];
  const delta = latest?.weight != null && first?.weight != null ? latest.weight-first.weight : null;
  const fullDays = Object.values(data.days).filter(d => d.habits.length >= habits.length).length;
  const chart = measurements.filter(m => m.weight != null).slice(-8);
  const max = Math.max(...chart.map(m => m.weight || 0), 1), min = Math.min(...chart.map(m => m.weight || max), max);
  const notify = (s: string) => { setToast(s); window.setTimeout(() => setToast(""), 2200); };
  const updateDay = (patch: Partial<{habits:string[];notes:string}>) => persist({...data,days:{...data.days,[selectedDate]:{...record,...patch}}});
  const addMeasurement = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    const entry: Measurement = { id: crypto.randomUUID(), date: String(f.get("date")), weight: f.get("weight") ? Number(f.get("weight")) : undefined, waist: f.get("waist") ? Number(f.get("waist")) : undefined, sleepHours: f.get("sleep") ? Number(f.get("sleep")) : undefined, note: String(f.get("note")||"") };
    if (entry.weight == null && entry.waist == null && entry.sleepHours == null) return;
    persist({...data,measurements:[...data.measurements,entry]}); setShowForm(false); notify("Measurement saved");
  };
  const restore = async (file?: File) => {
    if (!file) return;
    try { const parsed = JSON.parse(await file.text()) as AppData; if (!Array.isArray(parsed.measurements)||!parsed.days||!parsed.sleepLogs) throw new Error("Invalid backup"); persist({...parsed,version:2}); notify("Backup restored"); }
    catch { notify("Could not read that backup file"); }
  };
  const saveSleep = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget), date = String(f.get("date"));
    persist({...data,sleepLogs:{...data.sleepLogs,[date]:Number(f.get("hours"))}}); e.currentTarget.reset(); notify("Sleep saved");
  };
  const removeMeasurement = (id: string) => { if (window.confirm("Delete this measurement?")) persist({...data,measurements:data.measurements.filter(m=>m.id!==id)}); };

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">H</div><div><b>Personal Health OS</b><span>YOUR PRIVATE HEALTH SPACE</span></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(item=>{const Icon=item.icon;return <button key={item.id} className={"nav-item "+(tab===item.id?"active":"")} onClick={()=>setTab(item.id)}><Icon size={17}/>{item.label}{tab===item.id&&<ChevronRight className="nav-arrow" size={15}/>}</button>;})}</nav>
      <div className="sidebar-bottom"><div className="private-note"><ShieldCheck size={17}/><div><b>Private by default</b><span>Records stay in this browser.</span></div></div>
        <button className="nav-item" onClick={()=>exportBackup(data)}><Download size={17}/>Export full backup</button>
        <label className="nav-item file-label"><Plus size={17}/>Restore backup<input type="file" accept="application/json" onChange={e=>restore(e.target.files?.[0])}/></label>
      </div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="date-label">{new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div><h1>{nav.find(n=>n.id===tab)?.label}</h1></div><div className="top-actions"><span className="shift-pill"><i/> FLEXIBLE SCHEDULE MODE</span><button className="icon-btn" title="Export CSV" onClick={()=>exportCsv(data)}><Download size={17}/></button></div></header>
      {tab==="overview"&&<div className="page">
        <section className="welcome panel"><div><div className="eyebrow"><Sparkles size={14}/> YOUR PERSONAL RESET</div><h2>Build a healthier rhythm.<br/><em>One day at a time.</em></h2><p>A personal space to track your body, daily habits and recovery around your schedule.</p><button className="primary-btn" onClick={()=>setTab("daily")}>Open today's check-in <ChevronRight size={16}/></button></div><div className="welcome-orb"><div className="orb-inner"><Activity size={34}/><b>90</b><span>DAY RESET</span></div></div></section>
        <section className="stat-grid"><Stat label="CURRENT WEIGHT" value={latest?.weight!=null?latest.weight.toFixed(1)+" kg":"—"} icon={Activity} foot={delta==null?"Add your first entry":(delta>0?"+":"")+delta.toFixed(1)+" kg since first log"}/><Stat label="WAIST" value={latest?.waist!=null?latest.waist.toFixed(1)+" in":"—"} icon={Target} foot="Latest measurement"/><Stat label="PROGRAMME DAY" value={day+" / 90"} icon={CalendarCheck} foot={phase+" phase"}/><Stat label="FULL HABIT DAYS" value={String(fullDays)} icon={Check} foot="All daily habits completed"/></section>
        <div className="content-grid"><section className="panel chart-panel"><div className="section-head"><div><h3>Weight trend</h3><span>Track the direction, not daily fluctuations.</span></div><button className="text-btn" onClick={()=>setTab("body")}>View analytics <ChevronRight size={14}/></button></div>
          {chart.length?<div className="bar-chart">{chart.map(m=><div className="bar-column" key={m.id}><div className="bar-value">{m.weight?.toFixed(1)}</div><div className="bar-track"><i style={{height:Math.max(8,((m.weight||min)-min+2)/(max-min+2)*100)+"%"}}/></div><span>{m.date.slice(5)}</span></div>)}</div>:<div className="empty-chart"><ChartNoAxesCombined size={28}/><b>Your weight trend will appear here</b><span>Add measurements to see your progress over time.</span><button className="secondary-btn" onClick={()=>{setTab("body");setShowForm(true);}}>Log a measurement</button></div>}</section>
          <section className="panel progress-panel"><div className="section-head"><div><h3>90-day journey</h3><span>Your current programme progress</span></div><span className="phase-tag">{phase}</span></div><div className="journey-number">{day}<small> / 90</small></div><div className="progress-track"><i style={{width:day/90*100+"%"}}/></div><div className="progress-foot"><span>Day 1</span><b>{Math.round(day/90*100)}%</b><span>Day 90</span></div><div className="milestones"><div><b>30 days</b><span>Foundation</span></div><div><b>60 days</b><span>Build</span></div><div><b>90 days</b><span>Sustain</span></div></div><p className="micro-note">Checkpoints for reviewing consistency, energy and recovery—not deadlines.</p></section></div>
        <section className="panel quick-panel"><div className="section-head"><div><h3>Today's habits</h3><span>{(data.days[today()]?.habits||[]).length} of 7 completed</span></div><button className="text-btn" onClick={()=>{setSelectedDate(today());setTab("daily");}}>Open check-in <ChevronRight size={14}/></button></div><div className="quick-habits">{habits.slice(0,4).map(h=><div className={"quick-habit "+((data.days[today()]?.habits||[]).includes(h.id)?"checked":"")} key={h.id}><span>{(data.days[today()]?.habits||[]).includes(h.id)?<Check size={14}/>:<i className="empty-dot"/>}</span>{h.title}</div>)}</div></section>
      </div>}
      {tab==="daily"&&<div className="page"><section className="panel padded"><div className="section-head"><div><h3>Daily check-in</h3><span>Keep it realistic. A partial day still counts.</span></div><input className="date-input" type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)}/></div><div className="habit-list">{habits.map(h=><button key={h.id} className={"habit-row "+(record.habits.includes(h.id)?"done":"")} onClick={()=>updateDay({habits:record.habits.includes(h.id)?record.habits.filter(x=>x!==h.id):[...record.habits,h.id]})}><span className="check-box">{record.habits.includes(h.id)&&<Check size={15}/>}</span><span className="habit-copy"><b>{h.title}</b><small>{h.desc}</small></span></button>)}</div><div className="daily-bottom"><div><b>{record.habits.length}/7</b><span>habits completed</span></div><div className="mini-track"><i style={{width:record.habits.length/7*100+"%"}}/></div><strong>{Math.round(record.habits.length/7*100)}%</strong></div><div className="field"><label>Daily reflection</label><textarea value={record.notes} onChange={e=>updateDay({notes:e.target.value})} placeholder="Energy, appetite, symptoms, wins and challenges…"/></div></section></div>}
      {tab==="body"&&<div className="page"><section className="panel padded"><div className="section-head"><div><h3>Body analytics</h3><span>Record measurements consistently, under similar conditions.</span></div><button className="primary-btn compact" onClick={()=>setShowForm(true)}><Plus size={16}/> Add measurement</button></div><div className="measurement-grid"><Stat label="LATEST WEIGHT" value={latest?.weight!=null?latest.weight.toFixed(1)+" kg":"—"} icon={Activity} foot="Current logged value"/><Stat label="LATEST WAIST" value={latest?.waist!=null?latest.waist.toFixed(1)+" in":"—"} icon={Target} foot="Current logged value"/><Stat label="SLEEP LOGGED" value={latest?.sleepHours!=null?latest.sleepHours.toFixed(1)+" h":"—"} icon={Moon} foot="Latest measurement"/><Stat label="ENTRIES" value={String(data.measurements.length)} icon={ChartNoAxesCombined} foot="Measurement records"/></div><div className="section-head table-head"><h3>Measurement history</h3><button className="secondary-btn" onClick={()=>exportCsv(data)}>Export CSV</button></div><div className="table-wrap"><table><thead><tr><th>Date</th><th>Weight</th><th>Waist</th><th>Sleep</th><th>Notes</th><th/></tr></thead><tbody>{[...measurements].reverse().map(m=><tr key={m.id}><td>{m.date}</td><td>{m.weight??"—"} kg</td><td>{m.waist??"—"} in</td><td>{m.sleepHours??"—"} h</td><td>{m.note||"—"}</td><td><button className="delete-btn" onClick={()=>removeMeasurement(m.id)} aria-label="Delete measurement"><X size={14}/></button></td></tr>)}</tbody></table>{!data.measurements.length&&<div className="empty-table">No measurements logged yet.</div>}</div></section>
        {showForm&&<div className="modal-backdrop"><form className="modal panel" onSubmit={addMeasurement}><div className="section-head"><div><h3>Add measurement</h3><span>Leave fields blank if you didn't measure them.</span></div><button type="button" className="icon-btn" onClick={()=>setShowForm(false)}><X size={17}/></button></div><label>Date<input name="date" type="date" defaultValue={today()} required/></label><div className="form-two"><label>Weight (kg)<input name="weight" type="number" step=".1" min="20" max="300" placeholder="e.g. 70.0"/></label><label>Waist (inches)<input name="waist" type="number" step=".1" min="10" max="100" placeholder="e.g. 32.0"/></label></div><label>Sleep (hours)<input name="sleep" type="number" step=".25" min="0" max="24" placeholder="e.g. 7.5"/></label><label>Notes<input name="note" placeholder="Optional context"/></label><button className="primary-btn" type="submit">Save measurement</button></form></div>}
      </div>}
      {tab==="sleep"&&<div className="page"><div className="content-grid"><section className="panel padded"><div className="section-head"><div><h3>Sleep log</h3><span>Track actual sleep duration, not just time in bed.</span></div></div><form className="sleep-form" onSubmit={saveSleep}><label>Date<input name="date" type="date" defaultValue={today()} required/></label><label>Hours slept<input name="hours" type="number" min="0" max="24" step=".25" placeholder="e.g. 7.5" required/></label><button className="primary-btn" type="submit">Save sleep</button></form><div className="sleep-list">{Object.entries(data.sleepLogs).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,10).map(([date,hours])=><div className="log-line" key={date}><span>{date}</span><b>{hours} hours</b><span className={hours>=7?"good":"caution"}>{hours>=7?"On target":"Below 7h"}</span></div>)}</div></section><section className="panel padded"><div className="eyebrow"><Moon size={14}/> SHIFT-WORK ROUTINE</div><h3 className="large-heading">Protect your recovery.</h3><p className="muted">For shift workers, a consistent sleep opportunity matters more than following a conventional clock schedule. Plan meals, light exposure and caffeine around your sleep window.</p><div className="routine"><div><b>Wind down</b><span>Create a short, repeatable transition after work.</span></div><div><b>Sleep window</b><span>Protect enough time for 7–9 hours of sleep.</span></div><div><b>Wake routine</b><span>Use consistent light, hydration and meal timing.</span></div></div><p className="micro-note">Keep the sleep environment dark, cool and quiet. Adjust routines gradually.</p></section></div></div>}
      {tab==="plan"&&<div className="page"><section className="panel padded"><div className="section-head"><div><h3>Your 90-day roadmap</h3><span>Progress at a pace your health and recovery can sustain.</span></div><span className="phase-tag">DAY {day}</span></div><div className="roadmap"><Roadmap n="01" title="Foundation · Days 1–30" text="Establish a protected sleep window, regular meals, gentle movement and symptom awareness." active={day<=30}/><Roadmap n="02" title="Build · Days 31–60" text="Gradually progress activity when symptoms are well controlled and a clinician has cleared exercise progression." active={day>30&&day<=60}/><Roadmap n="03" title="Sustain · Days 61–90" text="Build consistency, review your trends and plan the next sustainable phase." active={day>60}/></div><div className="notice"><b>Health-first guardrail:</b> Check with a qualified clinician before starting structured workouts or increasing intensity, especially if you have a chronic condition or symptoms during activity. Stop if you develop chest pain, unusual breathlessness, dizziness or other concerning symptoms. Seek urgent help for severe or rapidly worsening symptoms.</div><div className="notice neutral"><b>Individual goals:</b> Set targets based on your own starting point, preferences and clinical context. Sustainable habits matter more than aggressive deadlines.</div></section></div>}
      {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
      <footer className="footer">PERSONAL HEALTH OS · V2.0 <span>Local browser storage · Not a medical device</span></footer>
    </main>
  </div>;
}
function Stat({label,value,icon:Icon,foot}:{label:string;value:string;icon:any;foot:string}){return <div className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={16}/></div><strong>{value}</strong><small>{foot}</small></div>;}
function Roadmap({n,title,text,active}:{n:string;title:string;text:string;active:boolean}){return <div className={"roadmap-item "+(active?"current":"")}><div className="roadmap-num">{n}</div><div><b>{title}</b><p>{text}</p></div>{active&&<span className="current-tag">CURRENT</span>}</div>;}
