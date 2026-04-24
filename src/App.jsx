import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://zlychxvntywsknbxihgn.supabase.co";
const SUPABASE_KEY = "sb_publishable_VigPl8HEZLqgDgPwVLEVNw_Ea3OIoqu";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const GOLD = "#f5c842";
const WHITE = "#f0f4f0";
const CARD_BG = "rgba(255,255,255,0.07)";

const Ball = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="50" r="48" fill="white" stroke="#222" strokeWidth="4"/>
    <polygon points="50,18 61,34 79,34 67,46 72,64 50,52 28,64 33,46 21,34 39,34" fill="#222" opacity="0.85"/>
    <circle cx="50" cy="50" r="10" fill="#222" opacity="0.7"/>
  </svg>
);
const BootIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <ellipse cx="38" cy="78" rx="30" ry="10" fill="#c5a028"/>
    <path d="M18 70 Q15 40 30 28 Q42 18 55 30 L80 55 Q88 63 78 72 Q68 80 58 74 L38 70 Z" fill="#f5c842"/>
    <path d="M30 28 Q38 22 48 26 L70 50" stroke="#c5a028" strokeWidth="4" fill="none"/>
  </svg>
);
const PDFIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/>
  </svg>
);
const CSVIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/>
    <line x1="9" y1="9" x2="9" y2="21"/><line x1="15" y1="9" x2="15" y2="21"/>
  </svg>
);
const XLSXIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <path d="M9 13l2 2 4-4"/><line x1="9" y1="17" x2="15" y2="17"/>
  </svg>
);

function getRanked(players) {
  return [...players].sort((a, b) => (b.gols * 3 + b.assistencias) - (a.gols * 3 + a.assistencias));
}

function downloadCSV(players, matchName) {
  const ranked = getRanked(players);
  const title = matchName.trim() || "Pelada";
  const now = new Date().toLocaleString("pt-BR");
  const totalGols = players.reduce((s, p) => s + p.gols, 0);
  const totalAssists = players.reduce((s, p) => s + p.assistencias, 0);
  const lines = [
    `"Placar da Pelada - ${title}"`,
    `"Gerado em: ${now}"`, ``,
    `"Posição","Jogador","Gols","Assistências","Pontos"`,
    ...ranked.map((p, i) => `${i + 1},"${p.nome}",${p.gols},${p.assistencias},${p.gols * 3 + p.assistencias}`),
    ``, `"TOTAL","",${totalGols},${totalAssists},""`, ``,
    `"Pontuação: 3 pts por gol · 1 pt por assistência"`,
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `placar_${title.replace(/[^a-zA-Z0-9]/g, "_")}.csv`;
  a.click(); URL.revokeObjectURL(url);
}

async function downloadPDF(players, matchName) {
  if (!window.jspdf) {
    await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
      s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const ranked = getRanked(players);
  const title = matchName.trim() || "Partida";
  const now = new Date().toLocaleString("pt-BR");
  const W = 210;
  const totalGols = players.reduce((s, p) => s + p.gols, 0);
  const totalAssists = players.reduce((s, p) => s + p.assistencias, 0);

  doc.setFillColor(15, 51, 24); doc.rect(0, 0, W, 297, "F");
  doc.setFillColor(26, 92, 42); doc.rect(0, 0, W, 52, "F");
  doc.setFillColor(245, 200, 66); doc.rect(0, 50, W, 3, "F");
  doc.setFont("helvetica", "bold"); doc.setFontSize(28); doc.setTextColor(245, 200, 66);
  doc.text("PLACAR DA PELADA", W / 2, 22, { align: "center" });
  doc.setFontSize(11); doc.setFont("helvetica", "normal"); doc.setTextColor(200, 230, 200);
  doc.text(title.toUpperCase(), W / 2, 33, { align: "center" });
  doc.setFontSize(9); doc.setTextColor(150, 200, 160);
  doc.text(`Gerado em: ${now}`, W / 2, 42, { align: "center" });

  const bY = 60, bH = 20, gap = 6, bW = (W - 30 - gap * 2) / 3;
  [
    { label: "JOGADORES", value: String(players.length), color: [255, 255, 255] },
    { label: "GOLS", value: String(totalGols), color: [245, 200, 66] },
    { label: "ASSIST.", value: String(totalAssists), color: [78, 197, 240] },
  ].forEach((s, i) => {
    const x = 15 + i * (bW + gap);
    doc.setFillColor(0, 0, 0); doc.roundedRect(x, bY, bW, bH, 3, 3, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(...s.color);
    doc.text(s.value, x + bW / 2, bY + 11, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(160, 200, 170);
    doc.text(s.label, x + bW / 2, bY + 17, { align: "center" });
  });

  let y = 90;
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(245, 200, 66);
  doc.text("RANKING DE JOGADORES", 15, y); y += 3;
  doc.setDrawColor(245, 200, 66); doc.setLineWidth(0.5); doc.line(15, y, W - 15, y); y += 7;

  const cols = { pos: 15, name: 28, goals: 120, assists: 148, pts: 176 };
  doc.setFillColor(245, 200, 66); doc.rect(15, y - 4, W - 30, 8, "F");
  doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(20, 50, 25);
  doc.text("#", cols.pos, y, { align: "center" }); doc.text("JOGADOR", cols.name, y);
  doc.text("GOLS", cols.goals, y, { align: "center" }); doc.text("ASSIST.", cols.assists, y, { align: "center" });
  doc.text("PONTOS", cols.pts, y, { align: "center" }); y += 6;

  ranked.forEach((p, i) => {
    const rowH = 10, isTop = i === 0;
    if (i % 2 === 0) { doc.setFillColor(255, 255, 255); doc.rect(15, y - 5, W - 30, rowH, "F"); }
    if (isTop) { doc.setFillColor(245, 200, 66); doc.roundedRect(15, y - 5, W - 30, rowH, 2, 2, "F"); }
    const posLabel = i < 3 ? ["1°", "2°", "3°"][i] : `${i + 1}`;
    doc.setFont("helvetica", "bold"); doc.setFontSize(isTop ? 9 : 8);
    doc.setTextColor(isTop ? 80 : 100, isTop ? 50 : 100, isTop ? 10 : 100);
    doc.text(posLabel, cols.pos, y, { align: "center" });
    doc.setFont("helvetica", isTop ? "bold" : "normal"); doc.setFontSize(9);
    doc.setTextColor(isTop ? 20 : 40, 40, isTop ? 10 : 40); doc.text(p.nome, cols.name, y);
    doc.setFont("helvetica", "bold"); doc.setFontSize(9);
    doc.setTextColor(isTop ? 120 : 30, isTop ? 80 : 100, isTop ? 10 : 30);
    doc.text(String(p.gols), cols.goals, y, { align: "center" });
    doc.setTextColor(20, 100, 130); doc.text(String(p.assistencias), cols.assists, y, { align: "center" });
    doc.setTextColor(isTop ? 80 : 60, isTop ? 50 : 60, isTop ? 10 : 60); doc.setFontSize(isTop ? 11 : 9);
    doc.text(String(p.gols * 3 + p.assistencias), cols.pts, y, { align: "center" });
    y += rowH;
    doc.setDrawColor(200, 200, 200); doc.setLineWidth(0.2); doc.line(15, y - 3, W - 15, y - 3);
  });

  y += 8;
  doc.setFont("helvetica", "italic"); doc.setFontSize(8); doc.setTextColor(120, 170, 130);
  doc.text("Pontuação: 3 pontos por gol · 1 ponto por assistência", W / 2, y, { align: "center" });

  if (ranked.length > 0) {
    const top = ranked[0]; y += 14;
    doc.setFillColor(26, 92, 42); doc.roundedRect(15, y, W - 30, 28, 4, 4, "F");
    doc.setDrawColor(245, 200, 66); doc.setLineWidth(0.8); doc.roundedRect(15, y, W - 30, 28, 4, 4, "S");
    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(245, 200, 66);
    doc.text("CRAQUE DA PELADA", W / 2, y + 8, { align: "center" });
    doc.setFontSize(16); doc.setTextColor(255, 255, 255);
    doc.text(top.nome.toUpperCase(), W / 2, y + 18, { align: "center" });
    doc.setFontSize(8); doc.setTextColor(200, 230, 200);
    doc.text(`${top.gols} gols   ${top.assistencias} assist.   ${top.gols * 3 + top.assistencias} pontos`, W / 2, y + 24, { align: "center" });
  }
  doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(80, 120, 90);
  doc.text("Placar da Pelada  •  Gerado automaticamente", W / 2, 290, { align: "center" });
  const safe = (matchName.trim() || "pelada").replace(/[^a-zA-Z0-9-_ ]/g, "").replace(/ /g, "_");
  doc.save(`placar_${safe}.pdf`);
}

async function downloadXLSX(players, matchName) {
  if (!window.XLSX) {
    await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
      s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  const XLSX = window.XLSX;
  const ranked = getRanked(players);
  const title = matchName.trim() || "Pelada";
  const now = new Date().toLocaleString("pt-BR");
  const totalGols = players.reduce((s, p) => s + p.gols, 0);
  const totalAssists = players.reduce((s, p) => s + p.assistencias, 0);
  const rankData = [
    [`Placar da Pelada — ${title}`], [`Gerado em: ${now}`], [],
    ["Posição", "Jogador", "Gols", "Assistências", "Pontos"],
    ...ranked.map((p, i) => [i + 1, p.nome, p.gols, p.assistencias, p.gols * 3 + p.assistencias]),
    [], ["TOTAL", "", totalGols, totalAssists, ""], [],
    ["Pontuação: 3 pts por gol · 1 pt por assistência"],
  ];
  const detailData = [
    ["Jogador", "Gols", "Assistências", "Pontos", "% dos Gols", "% das Assist."],
    ...ranked.map(p => [p.nome, p.gols, p.assistencias, p.gols * 3 + p.assistencias,
      totalGols > 0 ? +(p.gols / totalGols * 100).toFixed(1) : 0,
      totalAssists > 0 ? +(p.assistencias / totalAssists * 100).toFixed(1) : 0]),
  ];
  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.aoa_to_sheet(rankData);
  ws1["!cols"] = [{ wch: 10 }, { wch: 28 }, { wch: 8 }, { wch: 14 }, { wch: 10 }];
  ws1["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 4 } }];
  XLSX.utils.book_append_sheet(wb, ws1, "Ranking");
  const ws2 = XLSX.utils.aoa_to_sheet(detailData);
  ws2["!cols"] = [{ wch: 28 }, { wch: 8 }, { wch: 14 }, { wch: 10 }, { wch: 14 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, ws2, "Estatísticas");
  XLSX.writeFile(wb, `placar_${title.replace(/[^a-zA-Z0-9 ]/g, "").replace(/ /g, "_")}.xlsx`);
}

function ExportBtn({ onClick, loading, color, hoverColor, icon, label }) {
  const [hover, setHover] = useState(false);
  return (
    <button onClick={onClick} disabled={loading}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        flex: 1, background: hover ? hoverColor : color,
        border: "none", borderRadius: 11, padding: "11px 6px",
        fontFamily: "'Bebas Neue','Impact',sans-serif",
        fontSize: 13, letterSpacing: 1.8, color: "white",
        cursor: loading ? "not-allowed" : "pointer",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
        opacity: loading ? 0.65 : 1, whiteSpace: "nowrap",
        transition: "background 0.2s, transform 0.1s",
        transform: hover && !loading ? "translateY(-1px)" : "none",
      }}
    >{icon} {loading ? "..." : label}</button>
  );
}

function PlayerCard({ player, onGoal, onAssist, onRemove }) {
  const [goalFlash, setGoalFlash] = useState(false);
  const [assistFlash, setAssistFlash] = useState(false);
  const handleGoal = () => { onGoal(); setGoalFlash(true); setTimeout(() => setGoalFlash(false), 500); };
  const handleAssist = () => { onAssist(); setAssistFlash(true); setTimeout(() => setAssistFlash(false), 500); };

  return (
    <div style={{
      background: CARD_BG, border: "1.5px solid rgba(245,200,66,0.18)",
      borderRadius: 18, padding: "18px 16px 14px",
      display: "flex", flexDirection: "column", gap: 10,
      backdropFilter: "blur(8px)", boxShadow: "0 4px 24px rgba(0,0,0,0.22)",
      position: "relative",
    }}>
      <button onClick={onRemove} style={{
        position: "absolute", top: 8, right: 10, background: "none", border: "none",
        color: "rgba(255,100,100,0.6)", fontSize: 18, cursor: "pointer", lineHeight: 1, padding: 2,
      }}
        onMouseOver={e => e.target.style.color = "#ff5555"}
        onMouseOut={e => e.target.style.color = "rgba(255,100,100,0.6)"}
      >×</button>

      <div style={{
        fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 20,
        letterSpacing: 2, color: WHITE, textAlign: "center", paddingRight: 20,
        textShadow: "0 2px 8px rgba(0,0,0,0.4)",
      }}>{player.nome}</div>

      <div style={{ display: "flex", gap: 8 }}>
        <div style={{
          flex: 1, background: goalFlash ? "rgba(245,200,66,0.3)" : "rgba(0,0,0,0.25)",
          borderRadius: 10, padding: "6px 4px", textAlign: "center", transition: "background 0.3s",
        }}>
          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: 1, marginBottom: 2 }}>⚽ GOLS</div>
          <div style={{ fontSize: 28, fontFamily: "'Bebas Neue','Impact',sans-serif", color: WHITE, lineHeight: 1 }}>{player.gols}</div>
        </div>
        <div style={{
          flex: 1, background: assistFlash ? "rgba(100,200,255,0.25)" : "rgba(0,0,0,0.25)",
          borderRadius: 10, padding: "6px 4px", textAlign: "center", transition: "background 0.3s",
        }}>
          <div style={{ fontSize: 11, color: "#80dfff", fontWeight: 700, letterSpacing: 1, marginBottom: 2 }}>🎯 ASSIST</div>
          <div style={{ fontSize: 28, fontFamily: "'Bebas Neue','Impact',sans-serif", color: WHITE, lineHeight: 1 }}>{player.assistencias}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={handleGoal} style={{
          flex: 1, background: "linear-gradient(135deg,#f5c842,#e6a800)",
          border: "none", borderRadius: 10, padding: "10px 4px",
          fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 15, letterSpacing: 1.5,
          color: "#1a1a1a", cursor: "pointer", fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}
          onMouseDown={e => e.currentTarget.style.transform = "scale(0.95)"}
          onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
        ><Ball size={16} /> GOL</button>
        <button onClick={handleAssist} style={{
          flex: 1, background: "linear-gradient(135deg,#4ec5f0,#1a8fbf)",
          border: "none", borderRadius: 10, padding: "10px 4px",
          fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 15, letterSpacing: 1.5,
          color: "white", cursor: "pointer", fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}
          onMouseDown={e => e.currentTarget.style.transform = "scale(0.95)"}
          onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
        ><BootIcon size={16} /> ASSIST</button>
      </div>
    </div>
  );
}

export default function App() {
  const [partidas, setPartidas] = useState([]);
  const [partidaAtual, setPartidaAtual] = useState(null);
  const [players, setPlayers] = useState([]);
  const [inputName, setInputName] = useState("");
  const [matchName, setMatchName] = useState("");
  const [tab, setTab] = useState("jogo");
  const [tela, setTela] = useState("home");
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [loadingXLS, setLoadingXLS] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [syncStatus, setSyncStatus] = useState("conectando");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2800); };

  // ── Realtime subscription ─────────────────────────────────────────────────
  useEffect(() => {
    if (!partidaAtual) return;

    setSyncStatus("conectando");

    const channel = supabase
      .channel(`partida-${partidaAtual.id}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "jogadores",
        filter: `partida_id=eq.${partidaAtual.id}`,
      }, (payload) => {
        if (payload.eventType === "INSERT") {
          setPlayers(p => {
            if (p.find(pl => pl.id === payload.new.id)) return p;
            return [...p, payload.new];
          });
        } else if (payload.eventType === "UPDATE") {
          setPlayers(p => p.map(pl => pl.id === payload.new.id ? payload.new : pl));
        } else if (payload.eventType === "DELETE") {
          setPlayers(p => p.filter(pl => pl.id !== payload.old.id));
        }
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setSyncStatus("sincronizado");
        if (status === "CLOSED") setSyncStatus("desconectado");
      });

    return () => { supabase.removeChannel(channel); };
  }, [partidaAtual]);

  useEffect(() => {
    if (tela === "historico") carregarPartidas();
  }, [tela]);

  const carregarPartidas = async () => {
    setLoading(true);
    const { data } = await supabase.from("partidas").select("*").order("criado_em", { ascending: false });
    setPartidas(data || []);
    setLoading(false);
  };

  const carregarJogadores = async (partida_id) => {
    const { data } = await supabase.from("jogadores").select("*").eq("partida_id", partida_id);
    setPlayers(data || []);
  };

  const criarPartida = async () => {
    const nome = matchName.trim() || "Pelada";
    const { data, error } = await supabase.from("partidas").insert({ nome }).select().single();
    if (error) { showToast("❌ Erro ao criar partida"); return; }
    setPartidaAtual(data);
    setPlayers([]);
    setTela("jogo");
    showToast(`✅ Partida "${nome}" criada!`);
  };

  const addPlayer = async () => {
    const nome = inputName.trim();
    if (!nome || !partidaAtual) return;
    const { data, error } = await supabase.from("jogadores")
      .insert({ nome, partida_id: partidaAtual.id, gols: 0, assistencias: 0 }).select().single();
    if (error) { showToast("❌ Erro ao adicionar jogador"); return; }
    setPlayers(p => [...p, data]);
    setInputName("");
  };

  const handleGoal = async (id) => {
    const player = players.find(p => p.id === id);
    const novoGols = player.gols + 1;
    setPlayers(p => p.map(pl => pl.id === id ? { ...pl, gols: novoGols } : pl));
    await supabase.from("jogadores").update({ gols: novoGols }).eq("id", id);
  };

  const handleAssist = async (id) => {
    const player = players.find(p => p.id === id);
    const novaAssist = player.assistencias + 1;
    setPlayers(p => p.map(pl => pl.id === id ? { ...pl, assistencias: novaAssist } : pl));
    await supabase.from("jogadores").update({ assistencias: novaAssist }).eq("id", id);
  };

  const removePlayer = async (id) => {
    await supabase.from("jogadores").delete().eq("id", id);
  };

  const resetAll = async () => {
    if (!window.confirm("Zerar todos os gols e assistências?")) return;
    await supabase.from("jogadores").update({ gols: 0, assistencias: 0 }).eq("partida_id", partidaAtual.id);
  };

  const abrirPartida = async (partida) => {
    setPartidaAtual(partida);
    setMatchName(partida.nome);
    await carregarJogadores(partida.id);
    setTela("jogo");
  };

  const deletarPartida = async (id) => {
    if (!window.confirm("Deletar esta partida?")) return;
    await supabase.from("partidas").delete().eq("id", id);
    setPartidas(p => p.filter(pt => pt.id !== id));
    showToast("🗑️ Partida deletada!");
  };

  const handlePDF = async () => {
    setLoadingPDF(true);
    try { await downloadPDF(players, partidaAtual?.nome || ""); showToast("✅ PDF baixado!"); }
    catch { alert("Erro ao gerar PDF."); }
    setLoadingPDF(false);
  };
  const handleCSV = () => { downloadCSV(players, partidaAtual?.nome || ""); showToast("✅ CSV exportado!"); };
  const handleXLSX = async () => {
    setLoadingXLS(true);
    try { await downloadXLSX(players, partidaAtual?.nome || ""); showToast("✅ Excel baixado!"); }
    catch { alert("Erro ao gerar Excel."); }
    setLoadingXLS(false);
  };

  const ranked = getRanked(players);
  const totalGols = players.reduce((s, p) => s + p.gols, 0);
  const totalAssists = players.reduce((s, p) => s + p.assistencias, 0);
  const hasPlayers = players.length > 0;

  const syncColor = syncStatus === "sincronizado" ? "#4ec5f0" : syncStatus === "conectando" ? GOLD : "#ff6b6b";
  const syncLabel = syncStatus === "sincronizado" ? "⚡ Ao vivo" : syncStatus === "conectando" ? "⏳ Conectando..." : "❌ Offline";

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at 60% 0%, #2d7a3e 0%, #1a5c2a 40%, #0f3318 100%)",
      fontFamily: "'Segoe UI',system-ui,sans-serif", color: WHITE, paddingBottom: 52,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap');
        * { box-sizing: border-box; } input:focus { outline: none; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: rgba(245,200,66,0.3); border-radius: 3px; }
        @keyframes slideDown { from { opacity:0; transform:translate(-50%,-12px); } to { opacity:1; transform:translate(-50%,0); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
      `}</style>

      {toast && (
        <div style={{
          position: "fixed", top: 18, left: "50%", transform: "translateX(-50%)",
          background: "rgba(15,51,24,0.97)", border: "1.5px solid rgba(245,200,66,0.6)",
          borderRadius: 12, padding: "12px 28px", fontSize: 14, fontWeight: 600,
          zIndex: 9999, boxShadow: "0 6px 24px rgba(0,0,0,0.5)",
          animation: "slideDown 0.25s ease", whiteSpace: "nowrap",
        }}>{toast}</div>
      )}

      {/* Header */}
      <div style={{ textAlign: "center", padding: "32px 20px 20px", borderBottom: "1px solid rgba(245,200,66,0.15)" }}>
        <div style={{ fontSize: 44, lineHeight: 1 }}>⚽</div>
        <h1 style={{
          fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 38,
          letterSpacing: 5, color: GOLD, margin: "6px 0 2px",
          textShadow: "0 3px 16px rgba(0,0,0,0.5)",
        }}>PLACAR DA PELADA</h1>
        <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, letterSpacing: 2 }}>
          CONTROLE DE GOLS E ASSISTÊNCIAS
        </div>

        {/* Sync status — só aparece na tela de jogo */}
        {tela === "jogo" && partidaAtual && (
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: "rgba(0,0,0,0.25)", borderRadius: 20,
            padding: "4px 14px", marginTop: 8, fontSize: 12,
            color: syncColor, fontWeight: 600,
            animation: syncStatus === "conectando" ? "pulse 1.5s infinite" : "none",
          }}>{syncLabel}</div>
        )}

        {hasPlayers && (
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 12, flexWrap: "wrap" }}>
            <div style={{ background: "rgba(245,200,66,0.12)", borderRadius: 10, padding: "6px 18px", fontSize: 13 }}>
              ⚽ <b style={{ color: GOLD }}>{totalGols}</b> gols
            </div>
            <div style={{ background: "rgba(78,197,240,0.12)", borderRadius: 10, padding: "6px 18px", fontSize: 13 }}>
              🎯 <b style={{ color: "#80dfff" }}>{totalAssists}</b> assistências
            </div>
          </div>
        )}

        {/* Nav */}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14 }}>
          {[["home", "🏠 INÍCIO"], ["jogo", "🎮 PARTIDA"], ["historico", "📋 HISTÓRICO"]].map(([t, label]) => (
            <button key={t} onClick={() => setTela(t)} style={{
              padding: "8px 14px",
              background: tela === t ? "rgba(245,200,66,0.2)" : "rgba(0,0,0,0.2)",
              border: tela === t ? "1.5px solid rgba(245,200,66,0.5)" : "1.5px solid rgba(255,255,255,0.08)",
              borderRadius: 10, color: tela === t ? GOLD : "rgba(255,255,255,0.5)",
              fontFamily: "'Bebas Neue','Impact',sans-serif",
              fontSize: 13, letterSpacing: 1.5, cursor: "pointer", transition: "all 0.2s",
            }}>{label}</button>
          ))}
        </div>
      </div>

      {/* ── HOME ── */}
      {tela === "home" && (
        <div style={{ maxWidth: 480, margin: "40px auto 0", padding: "0 16px", textAlign: "center" }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>⚽</div>
          <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 24, letterSpacing: 3, marginBottom: 8 }}>
            NOVA PARTIDA
          </div>
          <input value={matchName} onChange={e => setMatchName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && criarPartida()}
            placeholder="Nome da partida (ex: Pelada do Sábado)..."
            style={{
              width: "100%", background: "rgba(0,0,0,0.3)",
              border: "1.5px solid rgba(245,200,66,0.3)",
              borderRadius: 12, padding: "14px 16px", color: WHITE,
              fontSize: 15, fontFamily: "inherit", marginBottom: 12,
            }}
            onFocus={e => e.target.style.borderColor = GOLD}
            onBlur={e => e.target.style.borderColor = "rgba(245,200,66,0.3)"}
          />
          <button onClick={criarPartida} style={{
            width: "100%", background: `linear-gradient(135deg,${GOLD},#c8920a)`,
            border: "none", borderRadius: 12, padding: "14px 0",
            fontFamily: "'Bebas Neue','Impact',sans-serif",
            fontSize: 20, letterSpacing: 3, color: "#1a1a1a",
            cursor: "pointer", fontWeight: 800,
            boxShadow: "0 4px 20px rgba(245,200,66,0.3)",
          }}>⚽ INICIAR PARTIDA</button>

          <div style={{
            marginTop: 20, background: "rgba(78,197,240,0.08)",
            border: "1px solid rgba(78,197,240,0.2)",
            borderRadius: 12, padding: "14px 16px",
            fontSize: 13, color: "rgba(255,255,255,0.6)", lineHeight: 1.6,
          }}>
            ⚡ <b style={{ color: "#80dfff" }}>Sincronização em tempo real ativada!</b><br/>
            Compartilhe o link com os amigos — gols e assistências aparecem na hora em todos os celulares.
          </div>
        </div>
      )}

      {/* ── JOGO ── */}
      {tela === "jogo" && (
        <div>
          {partidaAtual && (
            <div style={{ textAlign: "center", padding: "12px 16px 0" }}>
              <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 18, color: GOLD, letterSpacing: 2 }}>
                {partidaAtual.nome}
              </div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>
                {new Date(partidaAtual.criado_em).toLocaleDateString("pt-BR")}
              </div>
            </div>
          )}

          <div style={{ maxWidth: 520, margin: "0 auto", padding: "0 16px" }}>
            {!partidaAtual ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "rgba(255,255,255,0.4)" }}>
                <div style={{ fontSize: 14 }}>Vá para <b>Início</b> e crie uma partida primeiro!</div>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                  <input value={inputName} onChange={e => setInputName(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && addPlayer()}
                    placeholder="Nome do jogador..."
                    style={{
                      flex: 1, background: "rgba(0,0,0,0.3)",
                      border: "1.5px solid rgba(245,200,66,0.3)",
                      borderRadius: 12, padding: "13px 16px", color: WHITE,
                      fontSize: 15, fontFamily: "inherit",
                    }}
                    onFocus={e => e.target.style.borderColor = GOLD}
                    onBlur={e => e.target.style.borderColor = "rgba(245,200,66,0.3)"}
                  />
                  <button onClick={addPlayer} style={{
                    background: `linear-gradient(135deg,${GOLD},#c8920a)`,
                    border: "none", borderRadius: 12, padding: "0 20px",
                    fontFamily: "'Bebas Neue','Impact',sans-serif",
                    fontSize: 18, letterSpacing: 2, color: "#1a1a1a",
                    cursor: "pointer", fontWeight: 800,
                  }}>+ ADD</button>
                </div>

                {hasPlayers && (
                  <div style={{
                    marginTop: 12, background: "rgba(0,0,0,0.2)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 14, padding: "12px 14px",
                  }}>
                    <div style={{ fontSize: 10, letterSpacing: 2.5, color: "rgba(255,255,255,0.4)", fontWeight: 700, marginBottom: 9, textAlign: "center" }}>
                      📤 EXPORTAR RESULTADOS
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <ExportBtn onClick={handlePDF} loading={loadingPDF} color="rgba(180,40,30,0.8)" hoverColor="rgba(192,57,43,1)" icon={<PDFIcon />} label="PDF" />
                      <ExportBtn onClick={handleCSV} loading={false} color="rgba(30,140,70,0.8)" hoverColor="rgba(39,174,96,1)" icon={<CSVIcon />} label="CSV" />
                      <ExportBtn onClick={handleXLSX} loading={loadingXLS} color="rgba(30,100,165,0.8)" hoverColor="rgba(41,128,185,1)" icon={<XLSXIcon />} label="EXCEL" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {hasPlayers && (
            <div style={{ display: "flex", maxWidth: 520, margin: "14px auto 0", padding: "0 16px", gap: 8 }}>
              {["jogo", "ranking"].map(t => (
                <button key={t} onClick={() => setTab(t)} style={{
                  flex: 1, padding: "9px 0",
                  background: tab === t ? "rgba(245,200,66,0.18)" : "rgba(0,0,0,0.2)",
                  border: tab === t ? "1.5px solid rgba(245,200,66,0.5)" : "1.5px solid rgba(255,255,255,0.08)",
                  borderRadius: 10, color: tab === t ? GOLD : "rgba(255,255,255,0.5)",
                  fontFamily: "'Bebas Neue','Impact',sans-serif",
                  fontSize: 16, letterSpacing: 2, cursor: "pointer", transition: "all 0.2s",
                }}>{t === "jogo" ? "🎮 JOGADORES" : "🏆 RANKING"}</button>
              ))}
            </div>
          )}

          {tab === "jogo" && (
            <div style={{
              maxWidth: 960, margin: "16px auto 0", padding: "0 16px",
              display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 14,
            }}>
              {players.map(player => (
                <PlayerCard key={player.id} player={player}
                  onGoal={() => handleGoal(player.id)}
                  onAssist={() => handleAssist(player.id)}
                  onRemove={() => removePlayer(player.id)}
                />
              ))}
            </div>
          )}

          {tab === "ranking" && (
            <div style={{ maxWidth: 520, margin: "16px auto 0", padding: "0 16px" }}>
              {ranked.map((p, i) => (
                <div key={p.id} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  background: i === 0 ? "rgba(245,200,66,0.12)" : CARD_BG,
                  border: i === 0 ? "1.5px solid rgba(245,200,66,0.35)" : "1.5px solid rgba(255,255,255,0.07)",
                  borderRadius: 14, padding: "12px 16px", marginBottom: 8, backdropFilter: "blur(6px)",
                }}>
                  <div style={{
                    fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 22,
                    color: i === 0 ? GOLD : i === 1 ? "#c0c0c0" : i === 2 ? "#cd7f32" : "rgba(255,255,255,0.3)",
                    minWidth: 28, textAlign: "center",
                  }}>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 18, letterSpacing: 1.5 }}>{p.nome}</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>
                      ⚽ {p.gols} gols · 🎯 {p.assistencias} assist
                    </div>
                  </div>
                  <div style={{
                    fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 26,
                    color: i === 0 ? GOLD : WHITE,
                    textShadow: i === 0 ? "0 0 12px rgba(245,200,66,0.5)" : "none", textAlign: "right",
                  }}>
                    {p.gols * 3 + p.assistencias}
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", display: "block", fontFamily: "sans-serif" }}>pts</span>
                  </div>
                </div>
              ))}
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", textAlign: "center", marginTop: 8 }}>
                Pontuação: 3pts por gol · 1pt por assistência
              </div>
            </div>
          )}

          {hasPlayers && (
            <div style={{ textAlign: "center", marginTop: 28 }}>
              <button onClick={resetAll} style={{
                background: "rgba(255,80,80,0.1)", border: "1px solid rgba(255,80,80,0.25)",
                borderRadius: 10, padding: "8px 22px", color: "rgba(255,120,120,0.8)",
                fontSize: 13, cursor: "pointer", letterSpacing: 1, transition: "all 0.2s",
              }}
                onMouseOver={e => { e.currentTarget.style.background = "rgba(255,80,80,0.2)"; e.currentTarget.style.color = "#ff8080"; }}
                onMouseOut={e => { e.currentTarget.style.background = "rgba(255,80,80,0.1)"; e.currentTarget.style.color = "rgba(255,120,120,0.8)"; }}
              >🔄 Zerar Placar</button>
            </div>
          )}
        </div>
      )}

      {/* ── HISTÓRICO ── */}
      {tela === "historico" && (
        <div style={{ maxWidth: 520, margin: "20px auto 0", padding: "0 16px" }}>
          <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 22, letterSpacing: 3, marginBottom: 16, textAlign: "center", color: GOLD }}>
            📋 HISTÓRICO DE PARTIDAS
          </div>
          {loading && <div style={{ textAlign: "center", color: "rgba(255,255,255,0.4)", padding: 40 }}>Carregando...</div>}
          {!loading && partidas.length === 0 && (
            <div style={{ textAlign: "center", color: "rgba(255,255,255,0.35)", padding: 40 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
              <div>Nenhuma partida salva ainda.</div>
              <div style={{ fontSize: 13, marginTop: 6 }}>Vá em Início e crie uma partida!</div>
            </div>
          )}
          {partidas.map(partida => (
            <div key={partida.id} style={{
              background: CARD_BG, border: "1.5px solid rgba(245,200,66,0.15)",
              borderRadius: 14, padding: "14px 16px", marginBottom: 10, backdropFilter: "blur(6px)",
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 18, letterSpacing: 1.5 }}>
                    {partida.nome}
                  </div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>
                    {new Date(partida.criado_em).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => abrirPartida(partida)} style={{
                    background: "rgba(245,200,66,0.15)", border: "1px solid rgba(245,200,66,0.3)",
                    borderRadius: 8, padding: "6px 14px", color: GOLD,
                    fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 13, letterSpacing: 1, cursor: "pointer",
                  }}>ABRIR</button>
                  <button onClick={() => deletarPartida(partida.id)} style={{
                    background: "rgba(255,80,80,0.1)", border: "1px solid rgba(255,80,80,0.25)",
                    borderRadius: 8, padding: "6px 10px", color: "rgba(255,120,120,0.8)",
                    fontSize: 14, cursor: "pointer",
                  }}>🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/>
    <line x1="9" y1="9" x2="9" y2="21"/><line x1="15" y1="9" x2="15" y2="21"/>
  </svg>
);
const XLSXIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <path d="M9 13l2 2 4-4"/><line x1="9" y1="17" x2="15" y2="17"/>
  </svg>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getRanked(players) {
  return [...players].sort((a, b) => (b.gols * 3 + b.assistencias) - (a.gols * 3 + a.assistencias));
}

function downloadCSV(players, matchName) {
  const ranked = getRanked(players);
  const title = matchName.trim() || "Pelada";
  const now = new Date().toLocaleString("pt-BR");
  const totalGols = players.reduce((s, p) => s + p.gols, 0);
  const totalAssists = players.reduce((s, p) => s + p.assistencias, 0);
  const lines = [
    `"Placar da Pelada - ${title}"`,
    `"Gerado em: ${now}"`,
    ``,
    `"Posição","Jogador","Gols","Assistências","Pontos"`,
    ...ranked.map((p, i) => `${i + 1},"${p.nome}",${p.gols},${p.assistencias},${p.gols * 3 + p.assistencias}`),
    ``,
    `"TOTAL","",${totalGols},${totalAssists},""`,
    ``,
    `"Pontuação: 3 pts por gol · 1 pt por assistência"`,
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `placar_${title.replace(/[^a-zA-Z0-9]/g, "_")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

async function downloadPDF(players, matchName) {
  if (!window.jspdf) {
    await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const ranked = getRanked(players);
  const title = matchName.trim() || "Partida";
  const now = new Date().toLocaleString("pt-BR");
  const W = 210;
  const totalGols = players.reduce((s, p) => s + p.gols, 0);
  const totalAssists = players.reduce((s, p) => s + p.assistencias, 0);

  doc.setFillColor(15, 51, 24); doc.rect(0, 0, W, 297, "F");
  doc.setFillColor(26, 92, 42); doc.rect(0, 0, W, 52, "F");
  doc.setFillColor(245, 200, 66); doc.rect(0, 50, W, 3, "F");

  doc.setFont("helvetica", "bold"); doc.setFontSize(28); doc.setTextColor(245, 200, 66);
  doc.text("PLACAR DA PELADA", W / 2, 22, { align: "center" });
  doc.setFontSize(11); doc.setFont("helvetica", "normal"); doc.setTextColor(200, 230, 200);
  doc.text(title.toUpperCase(), W / 2, 33, { align: "center" });
  doc.setFontSize(9); doc.setTextColor(150, 200, 160);
  doc.text(`Gerado em: ${now}`, W / 2, 42, { align: "center" });

  const bY = 60, bH = 20, gap = 6, bW = (W - 30 - gap * 2) / 3;
  [
    { label: "JOGADORES", value: String(players.length), color: [255, 255, 255] },
    { label: "GOLS", value: String(totalGols), color: [245, 200, 66] },
    { label: "ASSIST.", value: String(totalAssists), color: [78, 197, 240] },
  ].forEach((s, i) => {
    const x = 15 + i * (bW + gap);
    doc.setFillColor(0, 0, 0); doc.roundedRect(x, bY, bW, bH, 3, 3, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(...s.color);
    doc.text(s.value, x + bW / 2, bY + 11, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(160, 200, 170);
    doc.text(s.label, x + bW / 2, bY + 17, { align: "center" });
  });

  let y = 90;
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(245, 200, 66);
  doc.text("RANKING DE JOGADORES", 15, y); y += 3;
  doc.setDrawColor(245, 200, 66); doc.setLineWidth(0.5); doc.line(15, y, W - 15, y); y += 7;

  const cols = { pos: 15, name: 28, goals: 120, assists: 148, pts: 176 };
  doc.setFillColor(245, 200, 66); doc.rect(15, y - 4, W - 30, 8, "F");
  doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(20, 50, 25);
  doc.text("#", cols.pos, y, { align: "center" });
  doc.text("JOGADOR", cols.name, y);
  doc.text("GOLS", cols.goals, y, { align: "center" });
  doc.text("ASSIST.", cols.assists, y, { align: "center" });
  doc.text("PONTOS", cols.pts, y, { align: "center" });
  y += 6;

  ranked.forEach((p, i) => {
    const rowH = 10, isTop = i === 0;
    if (i % 2 === 0) { doc.setFillColor(255, 255, 255); doc.rect(15, y - 5, W - 30, rowH, "F"); }
    if (isTop) { doc.setFillColor(245, 200, 66); doc.roundedRect(15, y - 5, W - 30, rowH, 2, 2, "F"); }
    const posLabel = i < 3 ? ["1°", "2°", "3°"][i] : `${i + 1}`;
    doc.setFont("helvetica", "bold"); doc.setFontSize(isTop ? 9 : 8);
    doc.setTextColor(isTop ? 80 : 100, isTop ? 50 : 100, isTop ? 10 : 100);
    doc.text(posLabel, cols.pos, y, { align: "center" });
    doc.setFont("helvetica", isTop ? "bold" : "normal"); doc.setFontSize(9);
    doc.setTextColor(isTop ? 20 : 40, 40, isTop ? 10 : 40);
    doc.text(p.nome, cols.name, y);
    doc.setFont("helvetica", "bold"); doc.setFontSize(9);
    doc.setTextColor(isTop ? 120 : 30, isTop ? 80 : 100, isTop ? 10 : 30);
    doc.text(String(p.gols), cols.goals, y, { align: "center" });
    doc.setTextColor(20, 100, 130);
    doc.text(String(p.assistencias), cols.assists, y, { align: "center" });
    doc.setTextColor(isTop ? 80 : 60, isTop ? 50 : 60, isTop ? 10 : 60); doc.setFontSize(isTop ? 11 : 9);
    doc.text(String(p.gols * 3 + p.assistencias), cols.pts, y, { align: "center" });
    y += rowH;
    doc.setDrawColor(200, 200, 200); doc.setLineWidth(0.2); doc.line(15, y - 3, W - 15, y - 3);
  });

  y += 8;
  doc.setFont("helvetica", "italic"); doc.setFontSize(8); doc.setTextColor(120, 170, 130);
  doc.text("Pontuação: 3 pontos por gol · 1 ponto por assistência", W / 2, y, { align: "center" });

  if (ranked.length > 0) {
    const top = ranked[0]; y += 14;
    doc.setFillColor(26, 92, 42); doc.roundedRect(15, y, W - 30, 28, 4, 4, "F");
    doc.setDrawColor(245, 200, 66); doc.setLineWidth(0.8); doc.roundedRect(15, y, W - 30, 28, 4, 4, "S");
    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(245, 200, 66);
    doc.text("CRAQUE DA PELADA", W / 2, y + 8, { align: "center" });
    doc.setFontSize(16); doc.setTextColor(255, 255, 255);
    doc.text(top.nome.toUpperCase(), W / 2, y + 18, { align: "center" });
    doc.setFontSize(8); doc.setTextColor(200, 230, 200);
    doc.text(`${top.gols} gols   ${top.assistencias} assist.   ${top.gols * 3 + top.assistencias} pontos`, W / 2, y + 24, { align: "center" });
  }

  doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(80, 120, 90);
  doc.text("Placar da Pelada  •  Gerado automaticamente", W / 2, 290, { align: "center" });
  const safe = (matchName.trim() || "pelada").replace(/[^a-zA-Z0-9-_ ]/g, "").replace(/ /g, "_");
  doc.save(`placar_${safe}.pdf`);
}

async function downloadXLSX(players, matchName) {
  if (!window.XLSX) {
    await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  const XLSX = window.XLSX;
  const ranked = getRanked(players);
  const title = matchName.trim() || "Pelada";
  const now = new Date().toLocaleString("pt-BR");
  const totalGols = players.reduce((s, p) => s + p.gols, 0);
  const totalAssists = players.reduce((s, p) => s + p.assistencias, 0);

  const rankData = [
    [`Placar da Pelada — ${title}`],
    [`Gerado em: ${now}`],
    [],
    ["Posição", "Jogador", "Gols", "Assistências", "Pontos"],
    ...ranked.map((p, i) => [i + 1, p.nome, p.gols, p.assistencias, p.gols * 3 + p.assistencias]),
    [],
    ["TOTAL", "", totalGols, totalAssists, ""],
    [],
    ["Pontuação: 3 pts por gol · 1 pt por assistência"],
  ];
  const detailData = [
    ["Jogador", "Gols", "Assistências", "Pontos", "% dos Gols", "% das Assist."],
    ...ranked.map(p => [
      p.nome, p.gols, p.assistencias, p.gols * 3 + p.assistencias,
      totalGols > 0 ? +(p.gols / totalGols * 100).toFixed(1) : 0,
      totalAssists > 0 ? +(p.assistencias / totalAssists * 100).toFixed(1) : 0,
    ]),
  ];

  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.aoa_to_sheet(rankData);
  ws1["!cols"] = [{ wch: 10 }, { wch: 28 }, { wch: 8 }, { wch: 14 }, { wch: 10 }];
  ws1["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 4 } }];
  XLSX.utils.book_append_sheet(wb, ws1, "Ranking");
  const ws2 = XLSX.utils.aoa_to_sheet(detailData);
  ws2["!cols"] = [{ wch: 28 }, { wch: 8 }, { wch: 14 }, { wch: 10 }, { wch: 14 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, ws2, "Estatísticas");

  const safe = title.replace(/[^a-zA-Z0-9 ]/g, "").replace(/ /g, "_");
  XLSX.writeFile(wb, `placar_${safe}.xlsx`);
}

// ─── Export Button ────────────────────────────────────────────────────────────
function ExportBtn({ onClick, loading, color, hoverColor, icon, label }) {
  const [hover, setHover] = useState(false);
  return (
    <button onClick={onClick} disabled={loading}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        flex: 1, background: hover ? hoverColor : color,
        border: "none", borderRadius: 11, padding: "11px 6px",
        fontFamily: "'Bebas Neue','Impact',sans-serif",
        fontSize: 13, letterSpacing: 1.8, color: "white",
        cursor: loading ? "not-allowed" : "pointer",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
        opacity: loading ? 0.65 : 1,
        boxShadow: "0 2px 12px rgba(0,0,0,0.25)",
        transition: "background 0.2s, transform 0.1s",
        transform: hover && !loading ? "translateY(-1px)" : "none",
        whiteSpace: "nowrap",
      }}
    >{icon} {loading ? "..." : label}</button>
  );
}

// ─── Player Card ──────────────────────────────────────────────────────────────
function PlayerCard({ player, onGoal, onAssist, onRemove }) {
  const [goalFlash, setGoalFlash] = useState(false);
  const [assistFlash, setAssistFlash] = useState(false);

  const handleGoal = () => { onGoal(); setGoalFlash(true); setTimeout(() => setGoalFlash(false), 500); };
  const handleAssist = () => { onAssist(); setAssistFlash(true); setTimeout(() => setAssistFlash(false), 500); };

  return (
    <div style={{
      background: CARD_BG, border: "1.5px solid rgba(245,200,66,0.18)",
      borderRadius: 18, padding: "18px 16px 14px",
      display: "flex", flexDirection: "column", gap: 10,
      backdropFilter: "blur(8px)", boxShadow: "0 4px 24px rgba(0,0,0,0.22)",
      position: "relative",
    }}>
      <button onClick={onRemove} style={{
        position: "absolute", top: 8, right: 10, background: "none", border: "none",
        color: "rgba(255,100,100,0.6)", fontSize: 18, cursor: "pointer", lineHeight: 1, padding: 2,
      }}
        onMouseOver={e => e.target.style.color = "#ff5555"}
        onMouseOut={e => e.target.style.color = "rgba(255,100,100,0.6)"}
      >×</button>

      <div style={{
        fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 20,
        letterSpacing: 2, color: WHITE, textAlign: "center", paddingRight: 20,
        textShadow: "0 2px 8px rgba(0,0,0,0.4)",
      }}>{player.nome}</div>

      <div style={{ display: "flex", gap: 8 }}>
        <div style={{
          flex: 1, background: goalFlash ? "rgba(245,200,66,0.3)" : "rgba(0,0,0,0.25)",
          borderRadius: 10, padding: "6px 4px", textAlign: "center", transition: "background 0.3s",
        }}>
          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: 1, marginBottom: 2 }}>⚽ GOLS</div>
          <div style={{ fontSize: 28, fontFamily: "'Bebas Neue','Impact',sans-serif", color: WHITE, lineHeight: 1 }}>{player.gols}</div>
        </div>
        <div style={{
          flex: 1, background: assistFlash ? "rgba(100,200,255,0.25)" : "rgba(0,0,0,0.25)",
          borderRadius: 10, padding: "6px 4px", textAlign: "center", transition: "background 0.3s",
        }}>
          <div style={{ fontSize: 11, color: "#80dfff", fontWeight: 700, letterSpacing: 1, marginBottom: 2 }}>🎯 ASSIST</div>
          <div style={{ fontSize: 28, fontFamily: "'Bebas Neue','Impact',sans-serif", color: WHITE, lineHeight: 1 }}>{player.assistencias}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={handleGoal} style={{
          flex: 1, background: "linear-gradient(135deg,#f5c842,#e6a800)",
          border: "none", borderRadius: 10, padding: "10px 4px",
          fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 15, letterSpacing: 1.5,
          color: "#1a1a1a", cursor: "pointer", fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}
          onMouseDown={e => e.currentTarget.style.transform = "scale(0.95)"}
          onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
        ><Ball size={16} /> GOL</button>

        <button onClick={handleAssist} style={{
          flex: 1, background: "linear-gradient(135deg,#4ec5f0,#1a8fbf)",
          border: "none", borderRadius: 10, padding: "10px 4px",
          fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 15, letterSpacing: 1.5,
          color: "white", cursor: "pointer", fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}
          onMouseDown={e => e.currentTarget.style.transform = "scale(0.95)"}
          onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
        ><BootIcon size={16} /> ASSIST</button>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [partidas, setPartidas] = useState([]);
  const [partidaAtual, setPartidaAtual] = useState(null);
  const [players, setPlayers] = useState([]);
  const [inputName, setInputName] = useState("");
  const [matchName, setMatchName] = useState("");
  const [tab, setTab] = useState("jogo");
  const [tela, setTela] = useState("home"); // "home" | "jogo" | "historico"
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [loadingXLS, setLoadingXLS] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2800); };

  // ── Carregar partidas salvas ──────────────────────────────────────────────
  useEffect(() => {
    if (tela === "historico") carregarPartidas();
  }, [tela]);

  const carregarPartidas = async () => {
    setLoading(true);
    const { data } = await supabase.from("partidas").select("*").order("criado_em", { ascending: false });
    setPartidas(data || []);
    setLoading(false);
  };

  // ── Carregar jogadores de uma partida ─────────────────────────────────────
  const carregarJogadores = async (partida_id) => {
    const { data } = await supabase.from("jogadores").select("*").eq("partida_id", partida_id);
    setPlayers(data || []);
  };

  // ── Criar nova partida ────────────────────────────────────────────────────
  const criarPartida = async () => {
    const nome = matchName.trim() || "Pelada";
    const { data, error } = await supabase.from("partidas").insert({ nome }).select().single();
    if (error) { showToast("❌ Erro ao criar partida"); return; }
    setPartidaAtual(data);
    setPlayers([]);
    setTela("jogo");
    showToast(`✅ Partida "${nome}" criada!`);
  };

  // ── Adicionar jogador ─────────────────────────────────────────────────────
  const addPlayer = async () => {
    const nome = inputName.trim();
    if (!nome || !partidaAtual) return;
    const { data, error } = await supabase.from("jogadores").insert({ nome, partida_id: partidaAtual.id, gols: 0, assistencias: 0 }).select().single();
    if (error) { showToast("❌ Erro ao adicionar jogador"); return; }
    setPlayers(p => [...p, data]);
    setInputName("");
  };

  // ── Atualizar gol ─────────────────────────────────────────────────────────
  const handleGoal = async (id) => {
    const player = players.find(p => p.id === id);
    const novoGols = player.gols + 1;
    await supabase.from("jogadores").update({ gols: novoGols }).eq("id", id);
    setPlayers(p => p.map(pl => pl.id === id ? { ...pl, gols: novoGols } : pl));
  };

  // ── Atualizar assistência ─────────────────────────────────────────────────
  const handleAssist = async (id) => {
    const player = players.find(p => p.id === id);
    const novaAssist = player.assistencias + 1;
    await supabase.from("jogadores").update({ assistencias: novaAssist }).eq("id", id);
    setPlayers(p => p.map(pl => pl.id === id ? { ...pl, assistencias: novaAssist } : pl));
  };

  // ── Remover jogador ───────────────────────────────────────────────────────
  const removePlayer = async (id) => {
    await supabase.from("jogadores").delete().eq("id", id);
    setPlayers(p => p.filter(pl => pl.id !== id));
  };

  // ── Zerar placar ──────────────────────────────────────────────────────────
  const resetAll = async () => {
    if (!window.confirm("Zerar todos os gols e assistências?")) return;
    await supabase.from("jogadores").update({ gols: 0, assistencias: 0 }).eq("partida_id", partidaAtual.id);
    setPlayers(p => p.map(pl => ({ ...pl, gols: 0, assistencias: 0 })));
  };

  // ── Abrir partida do histórico ────────────────────────────────────────────
  const abrirPartida = async (partida) => {
    setPartidaAtual(partida);
    setMatchName(partida.nome);
    await carregarJogadores(partida.id);
    setTela("jogo");
  };

  // ── Deletar partida ───────────────────────────────────────────────────────
  const deletarPartida = async (id) => {
    if (!window.confirm("Deletar esta partida?")) return;
    await supabase.from("partidas").delete().eq("id", id);
    setPartidas(p => p.filter(pt => pt.id !== id));
    showToast("🗑️ Partida deletada!");
  };

  const handlePDF = async () => {
    setLoadingPDF(true);
    try { await downloadPDF(players, partidaAtual?.nome || ""); showToast("✅ PDF baixado!"); }
    catch { alert("Erro ao gerar PDF."); }
    setLoadingPDF(false);
  };
  const handleCSV = () => { downloadCSV(players, partidaAtual?.nome || ""); showToast("✅ CSV exportado!"); };
  const handleXLSX = async () => {
    setLoadingXLS(true);
    try { await downloadXLSX(players, partidaAtual?.nome || ""); showToast("✅ Excel baixado!"); }
    catch { alert("Erro ao gerar Excel."); }
    setLoadingXLS(false);
  };

  const ranked = getRanked(players);
  const totalGols = players.reduce((s, p) => s + p.gols, 0);
  const totalAssists = players.reduce((s, p) => s + p.assistencias, 0);
  const hasPlayers = players.length > 0;

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at 60% 0%, #2d7a3e 0%, #1a5c2a 40%, #0f3318 100%)",
      fontFamily: "'Segoe UI',system-ui,sans-serif", color: WHITE, paddingBottom: 52,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap');
        * { box-sizing: border-box; }
        input:focus { outline: none; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: rgba(245,200,66,0.3); border-radius: 3px; }
        @keyframes slideDown { from { opacity:0; transform:translate(-50%,-12px); } to { opacity:1; transform:translate(-50%,0); } }
      `}</style>

      {/* ── Toast ── */}
      {toast && (
        <div style={{
          position: "fixed", top: 18, left: "50%", transform: "translateX(-50%)",
          background: "rgba(15,51,24,0.97)", border: "1.5px solid rgba(245,200,66,0.6)",
          borderRadius: 12, padding: "12px 28px", fontSize: 14, fontWeight: 600,
          zIndex: 9999, boxShadow: "0 6px 24px rgba(0,0,0,0.5)",
          animation: "slideDown 0.25s ease", whiteSpace: "nowrap",
        }}>{toast}</div>
      )}

      {/* ── Header ── */}
      <div style={{ textAlign: "center", padding: "32px 20px 20px", borderBottom: "1px solid rgba(245,200,66,0.15)" }}>
        <div style={{ fontSize: 44, lineHeight: 1 }}>⚽</div>
        <h1 style={{
          fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 38,
          letterSpacing: 5, color: GOLD, margin: "6px 0 2px",
          textShadow: "0 3px 16px rgba(0,0,0,0.5)",
        }}>PLACAR DA PELADA</h1>
        <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, letterSpacing: 2 }}>
          CONTROLE DE GOLS E ASSISTÊNCIAS
        </div>

        {/* Nav tabs */}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
          {[["home", "🏠 INÍCIO"], ["jogo", "🎮 PARTIDA"], ["historico", "📋 HISTÓRICO"]].map(([t, label]) => (
            <button key={t} onClick={() => setTela(t)} style={{
              padding: "8px 14px",
              background: tela === t ? "rgba(245,200,66,0.2)" : "rgba(0,0,0,0.2)",
              border: tela === t ? "1.5px solid rgba(245,200,66,0.5)" : "1.5px solid rgba(255,255,255,0.08)",
              borderRadius: 10, color: tela === t ? GOLD : "rgba(255,255,255,0.5)",
              fontFamily: "'Bebas Neue','Impact',sans-serif",
              fontSize: 13, letterSpacing: 1.5, cursor: "pointer", transition: "all 0.2s",
            }}>{label}</button>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          TELA HOME
      ══════════════════════════════════════════════════════════════════════ */}
      {tela === "home" && (
        <div style={{ maxWidth: 480, margin: "40px auto 0", padding: "0 16px", textAlign: "center" }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>⚽</div>
          <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 24, letterSpacing: 3, marginBottom: 8 }}>
            NOVA PARTIDA
          </div>
          <input value={matchName} onChange={e => setMatchName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && criarPartida()}
            placeholder="Nome da partida (ex: Pelada do Sábado)..."
            style={{
              width: "100%", background: "rgba(0,0,0,0.3)",
              border: "1.5px solid rgba(245,200,66,0.3)",
              borderRadius: 12, padding: "14px 16px", color: WHITE,
              fontSize: 15, fontFamily: "inherit", marginBottom: 12,
            }}
            onFocus={e => e.target.style.borderColor = GOLD}
            onBlur={e => e.target.style.borderColor = "rgba(245,200,66,0.3)"}
          />
          <button onClick={criarPartida} style={{
            width: "100%", background: `linear-gradient(135deg,${GOLD},#c8920a)`,
            border: "none", borderRadius: 12, padding: "14px 0",
            fontFamily: "'Bebas Neue','Impact',sans-serif",
            fontSize: 20, letterSpacing: 3, color: "#1a1a1a",
            cursor: "pointer", fontWeight: 800,
            boxShadow: "0 4px 20px rgba(245,200,66,0.3)",
          }}>⚽ INICIAR PARTIDA</button>

          <div style={{ marginTop: 32, color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
            Os resultados são salvos automaticamente no banco de dados e podem ser consultados no <b style={{ color: "rgba(255,255,255,0.6)" }}>Histórico</b>.
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TELA JOGO
      ══════════════════════════════════════════════════════════════════════ */}
      {tela === "jogo" && (
        <div>
          {/* Info da partida */}
          {partidaAtual && (
            <div style={{ textAlign: "center", padding: "12px 16px 0" }}>
              <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 18, color: GOLD, letterSpacing: 2 }}>
                {partidaAtual.nome}
              </div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>
                {new Date(partidaAtual.criado_em).toLocaleDateString("pt-BR")}
              </div>
            </div>
          )}

          {hasPlayers && (
            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 12, flexWrap: "wrap" }}>
              <div style={{ background: "rgba(245,200,66,0.12)", borderRadius: 10, padding: "6px 18px", fontSize: 13 }}>
                ⚽ <b style={{ color: GOLD }}>{totalGols}</b> gols
              </div>
              <div style={{ background: "rgba(78,197,240,0.12)", borderRadius: 10, padding: "6px 18px", fontSize: 13 }}>
                🎯 <b style={{ color: "#80dfff" }}>{totalAssists}</b> assistências
              </div>
            </div>
          )}

          <div style={{ maxWidth: 520, margin: "0 auto", padding: "0 16px" }}>
            {/* Add player */}
            {!partidaAtual ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "rgba(255,255,255,0.4)" }}>
                <div style={{ fontSize: 14 }}>Vá para <b>Início</b> e crie uma partida primeiro!</div>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                  <input value={inputName} onChange={e => setInputName(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && addPlayer()}
                    placeholder="Nome do jogador..."
                    style={{
                      flex: 1, background: "rgba(0,0,0,0.3)",
                      border: "1.5px solid rgba(245,200,66,0.3)",
                      borderRadius: 12, padding: "13px 16px", color: WHITE,
                      fontSize: 15, fontFamily: "inherit",
                    }}
                    onFocus={e => e.target.style.borderColor = GOLD}
                    onBlur={e => e.target.style.borderColor = "rgba(245,200,66,0.3)"}
                  />
                  <button onClick={addPlayer} style={{
                    background: `linear-gradient(135deg,${GOLD},#c8920a)`,
                    border: "none", borderRadius: 12, padding: "0 20px",
                    fontFamily: "'Bebas Neue','Impact',sans-serif",
                    fontSize: 18, letterSpacing: 2, color: "#1a1a1a",
                    cursor: "pointer", fontWeight: 800,
                  }}>+ ADD</button>
                </div>

                {/* Export */}
                {hasPlayers && (
                  <div style={{
                    marginTop: 12, background: "rgba(0,0,0,0.2)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 14, padding: "12px 14px",
                  }}>
                    <div style={{ fontSize: 10, letterSpacing: 2.5, color: "rgba(255,255,255,0.4)", fontWeight: 700, marginBottom: 9, textAlign: "center" }}>
                      📤 EXPORTAR RESULTADOS
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <ExportBtn onClick={handlePDF} loading={loadingPDF} color="rgba(180,40,30,0.8)" hoverColor="rgba(192,57,43,1)" icon={<PDFIcon />} label="PDF" />
                      <ExportBtn onClick={handleCSV} loading={false} color="rgba(30,140,70,0.8)" hoverColor="rgba(39,174,96,1)" icon={<CSVIcon />} label="CSV" />
                      <ExportBtn onClick={handleXLSX} loading={loadingXLS} color="rgba(30,100,165,0.8)" hoverColor="rgba(41,128,185,1)" icon={<XLSXIcon />} label="EXCEL" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sub-tabs */}
          {hasPlayers && (
            <div style={{ display: "flex", maxWidth: 520, margin: "14px auto 0", padding: "0 16px", gap: 8 }}>
              {["jogo", "ranking"].map(t => (
                <button key={t} onClick={() => setTab(t)} style={{
                  flex: 1, padding: "9px 0",
                  background: tab === t ? "rgba(245,200,66,0.18)" : "rgba(0,0,0,0.2)",
                  border: tab === t ? "1.5px solid rgba(245,200,66,0.5)" : "1.5px solid rgba(255,255,255,0.08)",
                  borderRadius: 10, color: tab === t ? GOLD : "rgba(255,255,255,0.5)",
                  fontFamily: "'Bebas Neue','Impact',sans-serif",
                  fontSize: 16, letterSpacing: 2, cursor: "pointer", transition: "all 0.2s",
                }}>
                  {t === "jogo" ? "🎮 JOGADORES" : "🏆 RANKING"}
                </button>
              ))}
            </div>
          )}

          {/* Players grid */}
          {tab === "jogo" && (
            <div style={{
              maxWidth: 960, margin: "16px auto 0", padding: "0 16px",
              display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 14,
            }}>
              {players.map(player => (
                <PlayerCard key={player.id} player={player}
                  onGoal={() => handleGoal(player.id)}
                  onAssist={() => handleAssist(player.id)}
                  onRemove={() => removePlayer(player.id)}
                />
              ))}
            </div>
          )}

          {/* Ranking */}
          {tab === "ranking" && (
            <div style={{ maxWidth: 520, margin: "16px auto 0", padding: "0 16px" }}>
              {ranked.map((p, i) => (
                <div key={p.id} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  background: i === 0 ? "rgba(245,200,66,0.12)" : CARD_BG,
                  border: i === 0 ? "1.5px solid rgba(245,200,66,0.35)" : "1.5px solid rgba(255,255,255,0.07)",
                  borderRadius: 14, padding: "12px 16px", marginBottom: 8,
                  backdropFilter: "blur(6px)",
                }}>
                  <div style={{
                    fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 22,
                    color: i === 0 ? GOLD : i === 1 ? "#c0c0c0" : i === 2 ? "#cd7f32" : "rgba(255,255,255,0.3)",
                    minWidth: 28, textAlign: "center",
                  }}>
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 18, letterSpacing: 1.5 }}>{p.nome}</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>
                      ⚽ {p.gols} gols · 🎯 {p.assistencias} assist
                    </div>
                  </div>
                  <div style={{
                    fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 26,
                    color: i === 0 ? GOLD : WHITE,
                    textShadow: i === 0 ? "0 0 12px rgba(245,200,66,0.5)" : "none", textAlign: "right",
                  }}>
                    {p.gols * 3 + p.assistencias}
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", display: "block", fontFamily: "sans-serif" }}>pts</span>
                  </div>
                </div>
              ))}
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", textAlign: "center", marginTop: 8 }}>
                Pontuação: 3pts por gol · 1pt por assistência
              </div>
            </div>
          )}

          {/* Reset */}
          {hasPlayers && (
            <div style={{ textAlign: "center", marginTop: 28 }}>
              <button onClick={resetAll} style={{
                background: "rgba(255,80,80,0.1)", border: "1px solid rgba(255,80,80,0.25)",
                borderRadius: 10, padding: "8px 22px", color: "rgba(255,120,120,0.8)",
                fontSize: 13, cursor: "pointer", letterSpacing: 1, transition: "all 0.2s",
              }}
                onMouseOver={e => { e.currentTarget.style.background = "rgba(255,80,80,0.2)"; e.currentTarget.style.color = "#ff8080"; }}
                onMouseOut={e => { e.currentTarget.style.background = "rgba(255,80,80,0.1)"; e.currentTarget.style.color = "rgba(255,120,120,0.8)"; }}
              >🔄 Zerar Placar</button>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TELA HISTÓRICO
      ══════════════════════════════════════════════════════════════════════ */}
      {tela === "historico" && (
        <div style={{ maxWidth: 520, margin: "20px auto 0", padding: "0 16px" }}>
          <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 22, letterSpacing: 3, marginBottom: 16, textAlign: "center", color: GOLD }}>
            📋 HISTÓRICO DE PARTIDAS
          </div>

          {loading && (
            <div style={{ textAlign: "center", color: "rgba(255,255,255,0.4)", padding: 40 }}>Carregando...</div>
          )}

          {!loading && partidas.length === 0 && (
            <div style={{ textAlign: "center", color: "rgba(255,255,255,0.35)", padding: 40 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
              <div>Nenhuma partida salva ainda.</div>
              <div style={{ fontSize: 13, marginTop: 6 }}>Vá em Início e crie uma partida!</div>
            </div>
          )}

          {partidas.map(partida => (
            <div key={partida.id} style={{
              background: CARD_BG, border: "1.5px solid rgba(245,200,66,0.15)",
              borderRadius: 14, padding: "14px 16px", marginBottom: 10,
              backdropFilter: "blur(6px)",
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 18, letterSpacing: 1.5 }}>
                    {partida.nome}
                  </div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>
                    {new Date(partida.criado_em).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => abrirPartida(partida)} style={{
                    background: "rgba(245,200,66,0.15)", border: "1px solid rgba(245,200,66,0.3)",
                    borderRadius: 8, padding: "6px 14px", color: GOLD,
                    fontFamily: "'Bebas Neue','Impact',sans-serif", fontSize: 13, letterSpacing: 1, cursor: "pointer",
                  }}>ABRIR</button>
                  <button onClick={() => deletarPartida(partida.id)} style={{
                    background: "rgba(255,80,80,0.1)", border: "1px solid rgba(255,80,80,0.25)",
                    borderRadius: 8, padding: "6px 10px", color: "rgba(255,120,120,0.8)",
                    fontSize: 14, cursor: "pointer",
                  }}>🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
