import React from "react";
import { IndiaGridMap } from "../components/grid/IndiaGridMap";
import { useStormStore } from "../store/useStormStore";
import { MOCK_GRID_CORRIDORS } from "../mock/mockData";
import { getRiskColor } from "../utils/riskColorMapper";

export default function GridMap() {
  const { gridCorridors } = useStormStore();
  const corridors = gridCorridors?.length ? gridCorridors : MOCK_GRID_CORRIDORS;
  const maxRisk = Math.max(...corridors.map(c=>c.risk_percent));

  return (
    <div style={{ minHeight:"100vh",background:"var(--color-bg-primary)",paddingTop:74,
      display:"flex",flexDirection:"column",padding:"10px 16px 16px",gap:12,
      fontFamily:"Space Grotesk,sans-serif" }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
        <div style={{ fontFamily:"Orbitron,sans-serif",fontSize:16,fontWeight:800,
          color:"#00D4FF",letterSpacing:"0.08em" }}>INDIA GRID RISK — FULL VIEW</div>
        <div style={{ display:"flex",gap:8 }}>
          {corridors.slice(0,3).map(c=>(
            <div key={c.id} style={{ padding:"5px 12px",borderRadius:8,
              background:`${getRiskColor(c.risk_percent)}15`,
              border:`1px solid ${getRiskColor(c.risk_percent)}44`,
              fontSize:11,color:getRiskColor(c.risk_percent),
              fontFamily:"JetBrains Mono,monospace" }}>
              {c.gic_amps}A — {c.states}
            </div>
          ))}
        </div>
      </div>
      <div style={{ flex:1,minHeight:"70vh" }}>
        <IndiaGridMap />
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:8 }}>
        {corridors.map(c=>(
          <div key={c.id} style={{ background:"var(--color-bg-card)",borderRadius:8,
            padding:"10px 12px",border:`1px solid ${getRiskColor(c.risk_percent)}22` }}>
            <div style={{ fontSize:11,fontWeight:600,marginBottom:4 }}>{c.name}</div>
            <div style={{ display:"flex",justifyContent:"space-between",fontSize:11 }}>
              <span style={{ color:"#546E7A" }}>GIC</span>
              <span style={{ color:getRiskColor(c.risk_percent),fontFamily:"Orbitron,sans-serif" }}>
                {c.gic_amps}A
              </span>
            </div>
            <div style={{ display:"flex",justifyContent:"space-between",fontSize:11 }}>
              <span style={{ color:"#546E7A" }}>Risk</span>
              <span style={{ color:getRiskColor(c.risk_percent) }}>{c.risk_percent}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
