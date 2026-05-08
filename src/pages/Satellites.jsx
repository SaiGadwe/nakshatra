import React, { useState } from "react";
import { motion } from "framer-motion";
import { useStormStore } from "../store/useStormStore";
import { MOCK_SATELLITES } from "../mock/mockData";
import { getRiskColor, getRiskBg } from "../utils/riskColorMapper";
import { CircularProgress, AnimatedBar, RiskLevelBadge, OrbitTypeBadge } from "../components/ui/index";

export default function Satellites() {
  const { satellites } = useStormStore();
  const sats = satellites?.length ? satellites : MOCK_SATELLITES;
  const [selected, setSelected] = useState(sats[0]?.id);
  const sat = sats.find(s=>s.id===selected);

  return (
    <div style={{ minHeight:"100vh",background:"var(--color-bg-primary)",paddingTop:74,
      display:"grid",gridTemplateColumns:"320px 1fr",gap:0,
      fontFamily:"Space Grotesk,sans-serif",color:"#E8F4FD" }}>

      {/* Sidebar */}
      <div style={{ background:"var(--color-bg-secondary)",borderRight:"1px solid rgba(0,212,255,0.1)",
        overflowY:"auto",padding:16 }}>
        <div style={{ fontFamily:"Orbitron,sans-serif",fontSize:10,color:"#00D4FF",
          letterSpacing:"0.12em",marginBottom:12 }}>ISRO SATELLITE FLEET</div>
        {[...sats].sort((a,b)=>b.composite_risk-a.composite_risk).map((s,i)=>{
          const color=getRiskColor(s.composite_risk);
          const active=selected===s.id;
          return (
            <motion.div key={s.id} onClick={()=>setSelected(s.id)}
              initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}}
              transition={{delay:i*0.05}}
              style={{ padding:"10px 12px",borderRadius:8,marginBottom:6,cursor:"pointer",
                background:active?getRiskBg(s.composite_risk):"transparent",
                border:`1px solid ${active?color+"44":"transparent"}`,
                borderLeft:`3px solid ${color}`,transition:"all 0.2s" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4 }}>
                <span style={{ fontWeight:600,fontSize:13 }}>{s.name}</span>
                <OrbitTypeBadge type={s.type} />
              </div>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                <span style={{ fontSize:11,color:"#546E7A" }}>{s.altitude?.toLocaleString()} km</span>
                <RiskLevelBadge score={s.composite_risk} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Detail */}
      {sat && (
        <div style={{ padding:28,overflowY:"auto" }}>
          <div style={{ display:"flex",justifyContent:"space-between",
            alignItems:"flex-start",marginBottom:24 }}>
            <div>
              <div style={{ fontFamily:"Orbitron,sans-serif",fontSize:24,
                fontWeight:800,color:"#fff",marginBottom:6 }}>{sat.name}</div>
              <div style={{ fontSize:13,color:"#90A4AE",maxWidth:500 }}>{sat.mission}</div>
            </div>
            <CircularProgress score={sat.composite_risk} size={80} strokeWidth={5} />
          </div>

          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20 }}>
            {[
              ["Orbit type",    sat.type],
              ["Altitude",      `${sat.altitude?.toLocaleString()} km`],
              ["Inclination",   `${sat.inclination}°`],
              ["Risk score",    `${sat.composite_risk}%`],
            ].map(([l,v])=>(
              <div key={l} style={{ background:"var(--color-bg-card)",borderRadius:8,padding:"12px 14px" }}>
                <div style={{ fontSize:10,color:"#546E7A",fontFamily:"Orbitron,sans-serif",
                  letterSpacing:"0.1em",marginBottom:4 }}>{l}</div>
                <div style={{ fontSize:16,fontWeight:600,color:"#E8F4FD" }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ background:"var(--color-bg-card)",borderRadius:10,padding:"16px 18px",marginBottom:16 }}>
            <div style={{ fontSize:10,color:"#546E7A",fontFamily:"Orbitron,sans-serif",
              letterSpacing:"0.1em",marginBottom:12 }}>RISK BREAKDOWN</div>
            <AnimatedBar value={sat.drag_risk}      color="#FF9800" label="Atmospheric Drag"    />
            <AnimatedBar value={sat.charging_risk}  color="#FDD835" label="Surface Charging"    />
            <AnimatedBar value={sat.radiation_risk} color="#00D4FF" label="Radiation Exposure"  />
          </div>

          <div style={{ background:`${getRiskColor(sat.composite_risk)}11`,
            border:`1px solid ${getRiskColor(sat.composite_risk)}33`,
            borderRadius:10,padding:"14px 16px" }}>
            <div style={{ fontSize:10,color:"#546E7A",fontFamily:"Orbitron,sans-serif",
              letterSpacing:"0.1em",marginBottom:8 }}>RECOMMENDED ACTION</div>
            <div style={{ fontSize:13,lineHeight:1.7,color:"#E8F4FD" }}>▸ {sat.action}</div>
          </div>
        </div>
      )}
    </div>
  );
}
