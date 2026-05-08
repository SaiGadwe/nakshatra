import React from "react";
import { AdvisoryPanel } from "../components/advisory/AdvisoryPanel";
import { useStormStore } from "../store/useStormStore";
import { MOCK_ADVISORY } from "../mock/mockData";
import { getStormClass } from "../utils/stormClassifier";
import { formatIST } from "../utils/timeFormatter";

export default function Advisory() {
  const { advisory, solarWind } = useStormStore();
  const data = advisory || MOCK_ADVISORY;
  const kp   = solarWind?.kp_current ?? 7.2;
  const sc   = getStormClass(kp);

  return (
    <div style={{ minHeight:"100vh",background:"var(--color-bg-primary)",paddingTop:74,
      padding:"74px 24px 24px",fontFamily:"Space Grotesk,sans-serif",color:"#E8F4FD" }}>
      <div style={{ maxWidth:1100,margin:"0 auto" }}>
        {/* Header */}
        <div style={{ display:"flex",justifyContent:"space-between",
          alignItems:"center",marginBottom:20 }}>
          <div>
            <div style={{ fontFamily:"Orbitron,sans-serif",fontSize:18,fontWeight:800,
              color:"#00D4FF",letterSpacing:"0.08em",marginBottom:4 }}>
              FULL ADVISORY REPORT
            </div>
            <div style={{ fontSize:12,color:"#546E7A" }}>
              Generated: {data?.generated_at ? formatIST(data.generated_at) : "--"}
            </div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontFamily:"Orbitron,sans-serif",fontSize:28,
              fontWeight:900,color:sc.color,textShadow:`0 0 20px ${sc.color}` }}>
              Kp {kp.toFixed(1)}
            </div>
            <div style={{ fontSize:11,color:sc.color,fontFamily:"Orbitron,sans-serif" }}>
              {sc.label}
            </div>
          </div>
        </div>
        <AdvisoryPanel />
      </div>
    </div>
  );
}
