import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend);

export default function BookingDonut({ stats = {}, loading = false }) {
  const total = (stats.approved||0) + (stats.rejected||0) + (stats.pending||0);

  const chartData = {
    labels: ["Approved","Rejected","Pending"],
    datasets: [{ data:[stats.approved||0, stats.rejected||0, stats.pending||0], backgroundColor:["#10B981","#EF4444","#F59E0B"], borderColor:"#fff", borderWidth:3, hoverOffset:6 }],
  };

  const options = {
    responsive:true, maintainAspectRatio:false, cutout:"72%",
    plugins: { legend:{ display:false }, tooltip:{ backgroundColor:"#111827", titleColor:"#f9fafb", bodyColor:"#d1d5db", cornerRadius:8, padding:10 } },
  };

  return (
    <div style={S.card}>
      <div style={S.cardHeader}>
        <div>
          <div style={S.cardTitle}>Status Breakdown</div>
          <div style={S.cardSubtitle}>Visual ratio of request outcomes</div>
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:24 }}>
        <div style={{ width:140, height:140, position:"relative", flexShrink:0 }}>
          {loading
            ? <div style={{ width:140, height:140, borderRadius:"50%", background:"#f3f4f6", animation:"pgPulse 1.4s ease-in-out infinite" }}/>
            : <>
                <Doughnut data={chartData} options={options}/>
                <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", pointerEvents:"none" }}>
                  <div style={{ fontSize:22, fontWeight:700, color:"#111827" }}>{total}</div>
                  <div style={{ fontSize:11, color:"#9ca3af" }}>Total</div>
                </div>
              </>
          }
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:12, flex:1 }}>
          {[
            { label:"Approved", count:stats.approved||0, color:"#10B981", bg:"#D1FAE5", textColor:"#065F46" },
            { label:"Rejected", count:stats.rejected||0, color:"#EF4444", bg:"#FEE2E2", textColor:"#991B1B" },
            { label:"Pending",  count:stats.pending||0,  color:"#F59E0B", bg:"#FEF3C7", textColor:"#92400E" },
          ].map(({ label, count, color, bg, textColor }) => (
            <div key={label} style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:10, height:10, borderRadius:"50%", background:color }}/>
                <span style={{ fontSize:13, color:"#6b7280" }}>{label}</span>
              </div>
              <span style={{ fontSize:13, fontWeight:700, padding:"2px 9px", borderRadius:99, background:bg, color:textColor }}>
                {loading ? "—" : count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const S = {
  card:       { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, padding:"20px", fontFamily:"'DM Sans',system-ui,sans-serif" },
  cardHeader: { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:18 },
  cardTitle:  { fontSize:15, fontWeight:600, color:"#111827", marginBottom:3 },
  cardSubtitle:{ fontSize:13, color:"#9ca3af" },
};
