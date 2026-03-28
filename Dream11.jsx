import { useState, useEffect, useCallback, useMemo } from "react";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MATCHES = [
  { id: 1, team1: "MI", team1Full: "Mumbai Indians", team2: "CSK", team2Full: "Chennai Super Kings", time: "Today, 7:30 PM", venue: "Wankhede Stadium, Mumbai", status: "live", timeLeft: "2h 15m", prize: "₹25 Lakhs", spots: 12450, filledPct: 78 },
  { id: 2, team1: "RCB", team1Full: "Royal Challengers Bengaluru", team2: "KKR", team2Full: "Kolkata Knight Riders", time: "Tomorrow, 3:30 PM", venue: "M. Chinnaswamy Stadium, Bengaluru", status: "upcoming", timeLeft: "18h 30m", prize: "₹15 Lakhs", spots: 8900, filledPct: 42 },
  { id: 3, team1: "DC", team1Full: "Delhi Capitals", team2: "SRH", team2Full: "Sunrisers Hyderabad", time: "Tomorrow, 7:30 PM", venue: "Arun Jaitley Stadium, Delhi", status: "upcoming", timeLeft: "22h 30m", prize: "₹20 Lakhs", spots: 10200, filledPct: 31 },
  { id: 4, team1: "GT", team1Full: "Gujarat Titans", team2: "LSG", team2Full: "Lucknow Super Giants", time: "28 Mar, 7:30 PM", venue: "Narendra Modi Stadium, Ahmedabad", status: "upcoming", timeLeft: "1d 22h", prize: "₹18 Lakhs", spots: 9500, filledPct: 15 },
];

const TEAM_COLORS = {
  MI: { primary: "#004BA0", secondary: "#D4AF37", gradient: "linear-gradient(135deg, #004BA0 0%, #002D62 100%)" },
  CSK: { primary: "#FFCB05", secondary: "#0081E9", gradient: "linear-gradient(135deg, #FFCB05 0%, #F5A623 100%)" },
  RCB: { primary: "#EC1C24", secondary: "#2B2A29", gradient: "linear-gradient(135deg, #EC1C24 0%, #8B0000 100%)" },
  KKR: { primary: "#3A225D", secondary: "#D4AF37", gradient: "linear-gradient(135deg, #3A225D 0%, #1A0A30 100%)" },
  DC: { primary: "#004C93", secondary: "#EF1B23", gradient: "linear-gradient(135deg, #004C93 0%, #002B5C 100%)" },
  SRH: { primary: "#FF822A", secondary: "#000000", gradient: "linear-gradient(135deg, #FF822A 0%, #CC5500 100%)" },
  GT: { primary: "#1C1C2B", secondary: "#B8860B", gradient: "linear-gradient(135deg, #1C1C2B 0%, #0D0D15 100%)" },
  LSG: { primary: "#A72056", secondary: "#FFCC00", gradient: "linear-gradient(135deg, #A72056 0%, #6B0F36 100%)" },
};

const TEAM_LOGOS = {
  MI: "🏏", CSK: "🦁", RCB: "👑", KKR: "⚔️", DC: "🦅", SRH: "☀️", GT: "🛡️", LSG: "🐯"
};

const generatePlayers = (team1, team2) => {
  const roles = { WK: "Wicket-Keeper", BAT: "Batsman", AR: "All-Rounder", BOWL: "Bowler" };
  const playerData = {
    MI: [
      { name: "Ishan Kishan", role: "WK", credits: 9.0, pts: 186, selPct: 72, bat: "LHB" },
      { name: "Rohit Sharma", role: "BAT", credits: 10.5, pts: 245, selPct: 88, bat: "RHB" },
      { name: "Suryakumar Yadav", role: "BAT", credits: 10.0, pts: 232, selPct: 85, bat: "RHB" },
      { name: "Tilak Varma", role: "BAT", credits: 8.0, pts: 165, selPct: 55, bat: "LHB" },
      { name: "Tim David", role: "BAT", credits: 8.5, pts: 178, selPct: 42, bat: "RHB" },
      { name: "Hardik Pandya", role: "AR", credits: 9.5, pts: 210, selPct: 78, bat: "RHB" },
      { name: "Sunil Narine", role: "AR", credits: 8.5, pts: 175, selPct: 48, bat: "LHB" },
      { name: "Jasprit Bumrah", role: "BOWL", credits: 9.0, pts: 198, selPct: 82, bat: "RHB" },
      { name: "Piyush Chawla", role: "BOWL", credits: 7.5, pts: 142, selPct: 35, bat: "RHB" },
      { name: "Akash Madhwal", role: "BOWL", credits: 7.0, pts: 128, selPct: 28, bat: "RHB" },
      { name: "Gerald Coetzee", role: "BOWL", credits: 8.0, pts: 155, selPct: 38, bat: "RHB" },
    ],
    CSK: [
      { name: "MS Dhoni", role: "WK", credits: 8.5, pts: 168, selPct: 65, bat: "RHB" },
      { name: "Devon Conway", role: "BAT", credits: 9.0, pts: 195, selPct: 68, bat: "LHB" },
      { name: "Ruturaj Gaikwad", role: "BAT", credits: 9.5, pts: 220, selPct: 82, bat: "RHB" },
      { name: "Shivam Dube", role: "BAT", credits: 8.5, pts: 172, selPct: 58, bat: "LHB" },
      { name: "Ajinkya Rahane", role: "BAT", credits: 8.0, pts: 155, selPct: 42, bat: "RHB" },
      { name: "Ravindra Jadeja", role: "AR", credits: 9.5, pts: 225, selPct: 85, bat: "LHB" },
      { name: "Moeen Ali", role: "AR", credits: 8.5, pts: 180, selPct: 52, bat: "LHB" },
      { name: "Deepak Chahar", role: "BOWL", credits: 8.5, pts: 175, selPct: 55, bat: "RHB" },
      { name: "Tushar Deshpande", role: "BOWL", credits: 7.5, pts: 138, selPct: 32, bat: "RHB" },
      { name: "Matheesha Pathirana", role: "BOWL", credits: 8.0, pts: 162, selPct: 48, bat: "RHB" },
      { name: "Maheesh Theekshana", role: "BOWL", credits: 7.5, pts: 145, selPct: 35, bat: "RHB" },
    ],
    RCB: [
      { name: "Dinesh Karthik", role: "WK", credits: 8.0, pts: 155, selPct: 45, bat: "RHB" },
      { name: "Virat Kohli", role: "BAT", credits: 11.0, pts: 268, selPct: 92, bat: "RHB" },
      { name: "Faf du Plessis", role: "BAT", credits: 9.5, pts: 215, selPct: 75, bat: "RHB" },
      { name: "Glenn Maxwell", role: "AR", credits: 9.5, pts: 205, selPct: 72, bat: "RHB" },
      { name: "Rajat Patidar", role: "BAT", credits: 8.0, pts: 160, selPct: 48, bat: "RHB" },
      { name: "Cameron Green", role: "AR", credits: 9.0, pts: 188, selPct: 62, bat: "LHB" },
      { name: "Anuj Rawat", role: "BAT", credits: 7.0, pts: 125, selPct: 22, bat: "LHB" },
      { name: "Wanindu Hasaranga", role: "BOWL", credits: 8.5, pts: 178, selPct: 58, bat: "RHB" },
      { name: "Mohammed Siraj", role: "BOWL", credits: 8.5, pts: 182, selPct: 65, bat: "RHB" },
      { name: "Josh Hazlewood", role: "BOWL", credits: 8.0, pts: 165, selPct: 52, bat: "LHB" },
      { name: "Yash Dayal", role: "BOWL", credits: 7.5, pts: 135, selPct: 28, bat: "LHB" },
    ],
    KKR: [
      { name: "Rahmanullah Gurbaz", role: "WK", credits: 9.0, pts: 195, selPct: 68, bat: "RHB" },
      { name: "Shreyas Iyer", role: "BAT", credits: 9.5, pts: 218, selPct: 78, bat: "RHB" },
      { name: "Venkatesh Iyer", role: "AR", credits: 8.5, pts: 172, selPct: 55, bat: "LHB" },
      { name: "Nitish Rana", role: "BAT", credits: 8.0, pts: 158, selPct: 45, bat: "LHB" },
      { name: "Andre Russell", role: "AR", credits: 9.5, pts: 225, selPct: 82, bat: "RHB" },
      { name: "Rinku Singh", role: "BAT", credits: 8.5, pts: 178, selPct: 62, bat: "LHB" },
      { name: "Phil Salt", role: "BAT", credits: 8.5, pts: 180, selPct: 58, bat: "RHB" },
      { name: "Sunil Narine", role: "AR", credits: 9.0, pts: 198, selPct: 72, bat: "LHB" },
      { name: "Varun Chakravarthy", role: "BOWL", credits: 8.5, pts: 185, selPct: 65, bat: "RHB" },
      { name: "Mitchell Starc", role: "BOWL", credits: 9.0, pts: 192, selPct: 70, bat: "LHB" },
      { name: "Harshit Rana", role: "BOWL", credits: 7.5, pts: 140, selPct: 32, bat: "RHB" },
    ],
    DC: [
      { name: "Rishabh Pant", role: "WK", credits: 10.0, pts: 235, selPct: 85, bat: "LHB" },
      { name: "David Warner", role: "BAT", credits: 9.5, pts: 215, selPct: 75, bat: "LHB" },
      { name: "Prithvi Shaw", role: "BAT", credits: 7.5, pts: 142, selPct: 38, bat: "RHB" },
      { name: "Mitchell Marsh", role: "AR", credits: 9.0, pts: 188, selPct: 62, bat: "RHB" },
      { name: "Tristan Stubbs", role: "BAT", credits: 7.5, pts: 138, selPct: 32, bat: "RHB" },
      { name: "Axar Patel", role: "AR", credits: 8.5, pts: 175, selPct: 58, bat: "LHB" },
      { name: "Lalit Yadav", role: "AR", credits: 7.0, pts: 128, selPct: 25, bat: "RHB" },
      { name: "Anrich Nortje", role: "BOWL", credits: 8.5, pts: 178, selPct: 55, bat: "RHB" },
      { name: "Kuldeep Yadav", role: "BOWL", credits: 8.5, pts: 182, selPct: 62, bat: "LHB" },
      { name: "Khaleel Ahmed", role: "BOWL", credits: 7.5, pts: 140, selPct: 35, bat: "LHB" },
      { name: "Mukesh Kumar", role: "BOWL", credits: 7.0, pts: 125, selPct: 22, bat: "RHB" },
    ],
    SRH: [
      { name: "Heinrich Klaasen", role: "WK", credits: 9.5, pts: 218, selPct: 78, bat: "RHB" },
      { name: "Travis Head", role: "BAT", credits: 9.5, pts: 222, selPct: 80, bat: "LHB" },
      { name: "Aiden Markram", role: "BAT", credits: 8.5, pts: 172, selPct: 52, bat: "RHB" },
      { name: "Abhishek Sharma", role: "AR", credits: 8.0, pts: 158, selPct: 45, bat: "LHB" },
      { name: "Abdul Samad", role: "BAT", credits: 7.5, pts: 138, selPct: 32, bat: "RHB" },
      { name: "Washington Sundar", role: "AR", credits: 8.0, pts: 162, selPct: 48, bat: "LHB" },
      { name: "Rahul Tripathi", role: "BAT", credits: 7.5, pts: 142, selPct: 35, bat: "RHB" },
      { name: "Bhuvneshwar Kumar", role: "BOWL", credits: 8.5, pts: 175, selPct: 58, bat: "RHB" },
      { name: "Pat Cummins", role: "BOWL", credits: 9.0, pts: 195, selPct: 72, bat: "RHB" },
      { name: "T Natarajan", role: "BOWL", credits: 7.5, pts: 140, selPct: 35, bat: "LHB" },
      { name: "Jaydev Unadkat", role: "BOWL", credits: 7.0, pts: 128, selPct: 25, bat: "LHB" },
    ],
    GT: [
      { name: "Wriddhiman Saha", role: "WK", credits: 8.0, pts: 155, selPct: 42, bat: "RHB" },
      { name: "Shubman Gill", role: "BAT", credits: 10.0, pts: 238, selPct: 85, bat: "RHB" },
      { name: "Sai Sudharsan", role: "BAT", credits: 8.0, pts: 162, selPct: 48, bat: "LHB" },
      { name: "David Miller", role: "BAT", credits: 8.5, pts: 175, selPct: 55, bat: "LHB" },
      { name: "Vijay Shankar", role: "AR", credits: 7.5, pts: 142, selPct: 35, bat: "RHB" },
      { name: "Rashid Khan", role: "AR", credits: 9.5, pts: 215, selPct: 78, bat: "RHB" },
      { name: "Rahul Tewatia", role: "AR", credits: 8.0, pts: 158, selPct: 42, bat: "LHB" },
      { name: "Mohammed Shami", role: "BOWL", credits: 9.0, pts: 198, selPct: 72, bat: "RHB" },
      { name: "Noor Ahmad", role: "BOWL", credits: 7.5, pts: 138, selPct: 32, bat: "LHB" },
      { name: "Alzarri Joseph", role: "BOWL", credits: 8.0, pts: 165, selPct: 48, bat: "RHB" },
      { name: "Umesh Yadav", role: "BOWL", credits: 7.0, pts: 125, selPct: 22, bat: "RHB" },
    ],
    LSG: [
      { name: "KL Rahul", role: "WK", credits: 10.0, pts: 232, selPct: 82, bat: "RHB" },
      { name: "Quinton de Kock", role: "BAT", credits: 9.5, pts: 218, selPct: 75, bat: "LHB" },
      { name: "Devdutt Padikkal", role: "BAT", credits: 8.0, pts: 158, selPct: 45, bat: "LHB" },
      { name: "Nicholas Pooran", role: "BAT", credits: 8.5, pts: 175, selPct: 55, bat: "LHB" },
      { name: "Marcus Stoinis", role: "AR", credits: 9.0, pts: 195, selPct: 68, bat: "RHB" },
      { name: "Krunal Pandya", role: "AR", credits: 8.0, pts: 162, selPct: 42, bat: "LHB" },
      { name: "Deepak Hooda", role: "AR", credits: 7.5, pts: 142, selPct: 35, bat: "RHB" },
      { name: "Mark Wood", role: "BOWL", credits: 8.5, pts: 178, selPct: 58, bat: "RHB" },
      { name: "Ravi Bishnoi", role: "BOWL", credits: 8.0, pts: 165, selPct: 52, bat: "RHB" },
      { name: "Avesh Khan", role: "BOWL", credits: 7.5, pts: 140, selPct: 35, bat: "RHB" },
      { name: "Mohsin Khan", role: "BOWL", credits: 7.0, pts: 128, selPct: 25, bat: "LHB" },
    ],
  };
  return [
    ...(playerData[team1] || []).map((p, i) => ({ ...p, id: `${team1}-${i}`, team: team1, roleLabel: roles[p.role] })),
    ...(playerData[team2] || []).map((p, i) => ({ ...p, id: `${team2}-${i}`, team: team2, roleLabel: roles[p.role] })),
  ];
};

const CONTESTS = [
  { id: 1, name: "Mega Contest", prize: "₹25 Lakhs", entry: "₹49", spots: 50000, filled: 38750, firstPrize: "₹10 Lakhs", type: "mega" },
  { id: 2, name: "Head to Head", prize: "₹90", entry: "₹49", spots: 2, filled: 1, firstPrize: "₹90", type: "h2h" },
  { id: 3, name: "Small League", prize: "₹5,000", entry: "₹25", spots: 250, filled: 182, firstPrize: "₹2,000", type: "small" },
  { id: 4, name: "Grand League", prize: "₹50 Lakhs", entry: "₹99", spots: 100000, filled: 67800, firstPrize: "₹25 Lakhs", type: "grand" },
  { id: 5, name: "Winners Only", prize: "₹10,000", entry: "₹15", spots: 1000, filled: 540, firstPrize: "₹5,000", type: "small" },
  { id: 6, name: "Practice Contest", prize: "₹100", entry: "FREE", spots: 100, filled: 72, firstPrize: "₹100", type: "free" },
];

const LEADERBOARD = [
  { rank: 1, name: "CricketKing99", pts: 892, prize: "₹10,00,000" },
  { rank: 2, name: "Striker_Pro", pts: 878, prize: "₹5,00,000" },
  { rank: 3, name: "BowlMaster", pts: 865, prize: "₹2,50,000" },
  { rank: 4, name: "Mahesh_L", pts: 852, prize: "₹1,00,000" },
  { rank: 5, name: "SixerMachine", pts: 841, prize: "₹50,000" },
  { rank: 6, name: "SpinWizard", pts: 835, prize: "₹25,000" },
  { rank: 7, name: "PacerKing", pts: 828, prize: "₹15,000" },
  { rank: 8, name: "AllRounderX", pts: 815, prize: "₹10,000" },
  { rank: 9, name: "BoundaryHitter", pts: 802, prize: "₹5,000" },
  { rank: 10, name: "YoungGun11", pts: 795, prize: "₹2,500" },
];

// ─── Styles ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --bg-dark: #0A0E17;
    --bg-card: #111827;
    --bg-card-hover: #1A2332;
    --bg-surface: #1F2937;
    --accent-green: #10B981;
    --accent-red: #EF4444;
    --accent-gold: #F59E0B;
    --accent-blue: #3B82F6;
    --accent-purple: #8B5CF6;
    --text-primary: #F9FAFB;
    --text-secondary: #9CA3AF;
    --text-muted: #6B7280;
    --border: #1F2937;
    --border-active: #374151;
    --glow-green: 0 0 20px rgba(16, 185, 129, 0.3);
    --glow-gold: 0 0 20px rgba(245, 158, 11, 0.3);
    --gradient-main: linear-gradient(135deg, #10B981 0%, #3B82F6 100%);
    --gradient-gold: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);
    --gradient-dark: linear-gradient(180deg, #0A0E17 0%, #111827 100%);
  }

  body {
    font-family: 'DM Sans', sans-serif;
    background: var(--bg-dark);
    color: var(--text-primary);
    min-height: 100vh;
  }

  .app-container {
    max-width: 480px;
    margin: 0 auto;
    min-height: 100vh;
    background: var(--gradient-dark);
    position: relative;
    overflow-x: hidden;
  }

  /* ── Header ── */
  .app-header {
    background: linear-gradient(180deg, rgba(16,185,129,0.12) 0%, transparent 100%);
    padding: 16px 20px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    z-index: 100;
    backdrop-filter: blur(20px);
  }

  .app-logo {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 28px;
    letter-spacing: 2px;
    background: var(--gradient-main);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .wallet-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--bg-surface);
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 600;
    border: 1px solid var(--border-active);
  }

  .wallet-badge .amount { color: var(--accent-green); }

  .user-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--gradient-main);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 14px;
    cursor: pointer;
  }

  .header-right { display: flex; align-items: center; gap: 12px; }

  /* ── Tabs ── */
  .nav-tabs {
    display: flex;
    gap: 0;
    padding: 0 20px;
    background: var(--bg-dark);
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 62px;
    z-index: 99;
  }

  .nav-tab {
    flex: 1;
    padding: 12px 0;
    text-align: center;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-muted);
    cursor: pointer;
    border: none;
    background: none;
    position: relative;
    transition: color 0.2s;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .nav-tab.active {
    color: var(--accent-green);
  }

  .nav-tab.active::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 20%;
    right: 20%;
    height: 3px;
    background: var(--gradient-main);
    border-radius: 3px 3px 0 0;
  }

  /* ── Match Cards ── */
  .screen-content { padding: 16px 16px 100px; }

  .section-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 22px;
    letter-spacing: 1.5px;
    color: var(--text-primary);
    margin-bottom: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .match-card {
    background: var(--bg-card);
    border-radius: 16px;
    padding: 0;
    margin-bottom: 14px;
    border: 1px solid var(--border);
    cursor: pointer;
    transition: all 0.25s ease;
    overflow: hidden;
  }

  .match-card:hover {
    border-color: var(--border-active);
    transform: translateY(-2px);
    box-shadow: 0 8px 32px rgba(0,0,0,0.3);
  }

  .match-card-header {
    padding: 12px 16px 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .match-badge {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    padding: 3px 8px;
    border-radius: 4px;
    letter-spacing: 0.5px;
  }

  .badge-live {
    background: rgba(239, 68, 68, 0.15);
    color: var(--accent-red);
    animation: pulse-badge 2s infinite;
  }

  .badge-upcoming {
    background: rgba(59, 130, 246, 0.15);
    color: var(--accent-blue);
  }

  @keyframes pulse-badge {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.6; }
  }

  .match-time-left {
    font-size: 12px;
    color: var(--text-muted);
  }

  .match-teams {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 20px 14px;
  }

  .team-info {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    flex: 1;
  }

  .team-logo {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    border: 2px solid rgba(255,255,255,0.1);
  }

  .team-name {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 20px;
    letter-spacing: 2px;
  }

  .team-full-name {
    font-size: 10px;
    color: var(--text-muted);
    text-align: center;
  }

  .vs-badge {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 16px;
    color: var(--text-muted);
    padding: 0 12px;
  }

  .match-footer {
    background: rgba(255,255,255,0.03);
    padding: 10px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid var(--border);
  }

  .match-footer-item {
    font-size: 11px;
    color: var(--text-secondary);
  }

  .match-footer-item span {
    color: var(--accent-green);
    font-weight: 600;
  }

  /* ── Create Team Screen ── */
  .screen-header {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px 20px;
    background: var(--bg-dark);
    border-bottom: 1px solid var(--border);
    position: sticky;
    top: 0;
    z-index: 100;
    backdrop-filter: blur(20px);
  }

  .back-btn {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    border: 1px solid var(--border-active);
    background: var(--bg-surface);
    color: var(--text-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 18px;
    transition: all 0.2s;
  }

  .back-btn:hover { background: var(--bg-card-hover); }

  .screen-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 22px;
    letter-spacing: 1.5px;
  }

  .credits-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 20px;
    background: linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(59,130,246,0.08) 100%);
    border-bottom: 1px solid var(--border);
  }

  .credits-left {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .credits-label {
    font-size: 11px;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .credits-value {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 28px;
    letter-spacing: 1px;
  }

  .credits-value.warning { color: var(--accent-gold); }
  .credits-value.danger { color: var(--accent-red); }

  .team-count-bar {
    display: flex;
    gap: 2px;
    align-items: center;
  }

  .count-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--border-active);
    transition: all 0.2s;
  }

  .count-dot.filled { background: var(--accent-green); box-shadow: var(--glow-green); }

  .player-count-text {
    font-size: 14px;
    font-weight: 600;
    margin-left: 10px;
    color: var(--text-secondary);
  }

  .player-count-text span { color: var(--accent-green); }

  /* ── Role Filters ── */
  .role-filters {
    display: flex;
    gap: 0;
    padding: 0;
    border-bottom: 1px solid var(--border);
  }

  .role-btn {
    flex: 1;
    padding: 10px 0;
    text-align: center;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-muted);
    cursor: pointer;
    border: none;
    background: none;
    position: relative;
    transition: all 0.2s;
  }

  .role-btn.active { color: var(--accent-green); }

  .role-btn.active::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 25%;
    right: 25%;
    height: 2px;
    background: var(--accent-green);
    border-radius: 2px;
  }

  .role-btn .role-count {
    display: inline-block;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--bg-surface);
    font-size: 10px;
    line-height: 18px;
    margin-left: 4px;
    color: var(--text-secondary);
  }

  .role-btn.active .role-count {
    background: rgba(16,185,129,0.2);
    color: var(--accent-green);
  }

  /* ── Player List ── */
  .player-list-header {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr 1fr;
    padding: 10px 16px;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-muted);
    border-bottom: 1px solid var(--border);
  }

  .player-row {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr 1fr;
    padding: 12px 16px;
    align-items: center;
    border-bottom: 1px solid rgba(255,255,255,0.03);
    transition: all 0.2s;
    cursor: pointer;
  }

  .player-row:hover { background: var(--bg-card-hover); }
  .player-row.selected { background: rgba(16,185,129,0.06); border-left: 3px solid var(--accent-green); }
  .player-row.captain { background: rgba(245,158,11,0.06); border-left: 3px solid var(--accent-gold); }
  .player-row.vice-captain { background: rgba(139,92,246,0.06); border-left: 3px solid var(--accent-purple); }

  .player-info {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .player-avatar {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 700;
    color: white;
    position: relative;
    flex-shrink: 0;
  }

  .player-badge-cap {
    position: absolute;
    top: -4px;
    right: -4px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    font-size: 8px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid var(--bg-card);
  }

  .badge-c { background: var(--accent-gold); color: #000; }
  .badge-vc { background: var(--accent-purple); color: #fff; }

  .player-name {
    font-size: 13px;
    font-weight: 600;
  }

  .player-meta {
    font-size: 10px;
    color: var(--text-muted);
  }

  .player-stat {
    font-size: 13px;
    text-align: center;
    color: var(--text-secondary);
  }

  .player-sel {
    font-size: 11px;
    text-align: center;
    color: var(--text-muted);
  }

  .player-add-btn {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 2px solid var(--border-active);
    background: transparent;
    color: var(--text-muted);
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    justify-self: center;
  }

  .player-add-btn:hover { border-color: var(--accent-green); color: var(--accent-green); }
  .player-add-btn.added { background: var(--accent-green); border-color: var(--accent-green); color: white; }

  /* ── Continue / CTA Button ── */
  .cta-bar {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 480px;
    padding: 16px 20px;
    background: linear-gradient(180deg, transparent 0%, var(--bg-dark) 30%);
    z-index: 100;
  }

  .cta-btn {
    width: 100%;
    padding: 16px;
    border-radius: 14px;
    border: none;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 20px;
    letter-spacing: 2px;
    cursor: pointer;
    transition: all 0.3s;
    position: relative;
    overflow: hidden;
  }

  .cta-btn.primary {
    background: var(--gradient-main);
    color: white;
    box-shadow: 0 4px 20px rgba(16,185,129,0.3);
  }

  .cta-btn.primary:hover { transform: translateY(-2px); box-shadow: 0 6px 30px rgba(16,185,129,0.4); }
  .cta-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none !important; }

  /* ── Captain Selection ── */
  .captain-card {
    background: var(--bg-card);
    border-radius: 14px;
    padding: 16px;
    margin-bottom: 10px;
    border: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: all 0.2s;
  }

  .captain-card:hover { border-color: var(--border-active); }

  .captain-badges {
    display: flex;
    gap: 8px;
  }

  .cap-badge {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    border: 2px solid var(--border-active);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    background: transparent;
    color: var(--text-muted);
  }

  .cap-badge:hover { border-color: var(--accent-gold); }
  .cap-badge.cap-selected { background: var(--accent-gold); border-color: var(--accent-gold); color: #000; }
  .cap-badge.vc-selected { background: var(--accent-purple); border-color: var(--accent-purple); color: #fff; }

  .multiplier-tag {
    font-size: 9px;
    margin-top: 2px;
    color: var(--text-muted);
    text-align: center;
  }

  /* ── Contest Cards ── */
  .contest-card {
    background: var(--bg-card);
    border-radius: 14px;
    padding: 16px;
    margin-bottom: 10px;
    border: 1px solid var(--border);
    cursor: pointer;
    transition: all 0.2s;
  }

  .contest-card:hover { border-color: var(--border-active); transform: translateY(-1px); }

  .contest-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
  }

  .contest-prize {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 26px;
    letter-spacing: 1px;
  }

  .contest-entry {
    padding: 6px 16px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 700;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
  }

  .contest-entry.paid {
    background: var(--gradient-main);
    color: white;
  }

  .contest-entry.free {
    background: rgba(16,185,129,0.15);
    color: var(--accent-green);
    border: 1px solid rgba(16,185,129,0.3);
  }

  .contest-details {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--text-muted);
    margin-bottom: 10px;
  }

  .contest-details span { color: var(--text-secondary); }

  .spots-bar {
    width: 100%;
    height: 4px;
    background: var(--bg-surface);
    border-radius: 4px;
    overflow: hidden;
  }

  .spots-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 0.5s ease;
  }

  .fill-green { background: var(--accent-green); }
  .fill-gold { background: var(--accent-gold); }
  .fill-red { background: var(--accent-red); }

  /* ── Leaderboard ── */
  .leaderboard-row {
    display: grid;
    grid-template-columns: 50px 1fr 80px 100px;
    padding: 14px 16px;
    align-items: center;
    border-bottom: 1px solid rgba(255,255,255,0.03);
    transition: background 0.2s;
  }

  .leaderboard-row:hover { background: var(--bg-card-hover); }
  .leaderboard-row.highlight { background: rgba(16,185,129,0.06); border-left: 3px solid var(--accent-green); }

  .lb-rank {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 20px;
    color: var(--text-muted);
  }

  .lb-rank.gold { color: var(--accent-gold); }
  .lb-rank.silver { color: #C0C0C0; }
  .lb-rank.bronze { color: #CD7F32; }

  .lb-name { font-size: 14px; font-weight: 600; }
  .lb-pts { font-size: 14px; color: var(--accent-green); text-align: center; font-weight: 600; }
  .lb-prize { font-size: 13px; color: var(--accent-gold); text-align: right; font-weight: 600; }

  .leaderboard-header {
    display: grid;
    grid-template-columns: 50px 1fr 80px 100px;
    padding: 10px 16px;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-muted);
    background: var(--bg-surface);
    border-radius: 10px 10px 0 0;
  }

  /* ── Team Preview ── */
  .team-preview {
    background: linear-gradient(180deg, #0D4A2E 0%, #0A3520 40%, #0D2818 100%);
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 16px;
    position: relative;
    overflow: hidden;
    min-height: 300px;
  }

  .pitch-lines {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 120px;
    height: 200px;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 60px;
  }

  .pitch-center {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 30px;
    height: 30px;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 50%;
  }

  .pitch-section {
    position: relative;
    z-index: 1;
    margin-bottom: 16px;
  }

  .pitch-section-label {
    text-align: center;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: rgba(255,255,255,0.3);
    margin-bottom: 8px;
  }

  .pitch-players {
    display: flex;
    justify-content: center;
    gap: 20px;
    flex-wrap: wrap;
  }

  .pitch-player {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .pitch-player-dot {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 700;
    border: 2px solid rgba(255,255,255,0.2);
    position: relative;
  }

  .pitch-player-name {
    font-size: 9px;
    color: rgba(255,255,255,0.7);
    text-align: center;
    max-width: 60px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    background: rgba(0,0,0,0.5);
    padding: 1px 6px;
    border-radius: 3px;
  }

  .pitch-cap-badge {
    position: absolute;
    top: -6px;
    right: -6px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    font-size: 7px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1.5px solid rgba(0,0,0,0.4);
  }

  /* ── Animations ── */
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .animate-in {
    animation: slideUp 0.4s ease forwards;
  }

  .animate-fade {
    animation: fadeIn 0.3s ease forwards;
  }

  /* ── Toast ── */
  .toast {
    position: fixed;
    bottom: 90px;
    left: 50%;
    transform: translateX(-50%);
    padding: 10px 24px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    z-index: 200;
    animation: slideUp 0.3s ease;
    max-width: 400px;
  }

  .toast-success { background: var(--accent-green); color: white; }
  .toast-error { background: var(--accent-red); color: white; }
  .toast-info { background: var(--accent-blue); color: white; }

  /* ── Misc ── */
  .empty-state {
    text-align: center;
    padding: 40px 20px;
    color: var(--text-muted);
  }

  .empty-state-icon {
    font-size: 48px;
    margin-bottom: 12px;
    opacity: 0.5;
  }

  .badge-type {
    display: inline-block;
    font-size: 9px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 2px 6px;
    border-radius: 3px;
    margin-bottom: 4px;
  }

  .type-mega { background: rgba(245,158,11,0.15); color: var(--accent-gold); }
  .type-grand { background: rgba(139,92,246,0.15); color: var(--accent-purple); }
  .type-h2h { background: rgba(59,130,246,0.15); color: var(--accent-blue); }
  .type-small { background: rgba(16,185,129,0.15); color: var(--accent-green); }
  .type-free { background: rgba(255,255,255,0.08); color: var(--text-secondary); }

  .success-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 70vh;
    text-align: center;
    padding: 40px 20px;
  }

  .success-icon {
    font-size: 80px;
    margin-bottom: 20px;
    animation: slideUp 0.5s ease;
  }

  .success-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 32px;
    letter-spacing: 2px;
    margin-bottom: 8px;
    background: var(--gradient-main);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .success-sub {
    color: var(--text-secondary);
    font-size: 14px;
    margin-bottom: 32px;
  }

  .scroll-list { max-height: calc(100vh - 280px); overflow-y: auto; padding-bottom: 100px; }
`;

// ─── Components ───────────────────────────────────────────────────────────────

const Toast = ({ message, type, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 2500); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast toast-${type}`}>{message}</div>;
};

const TeamLogo = ({ team, size = 52 }) => (
  <div className="team-logo" style={{ width: size, height: size, background: TEAM_COLORS[team]?.gradient || "#333", fontSize: size * 0.5 }}>
    {TEAM_LOGOS[team] || "🏏"}
  </div>
);

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function Dream11App() {
  const [screen, setScreen] = useState("home"); // home, createTeam, captain, contests, preview, success, leaderboard
  const [activeTab, setActiveTab] = useState("matches");
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [captain, setCaptain] = useState(null);
  const [viceCaptain, setViceCaptain] = useState(null);
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [toast, setToast] = useState(null);
  const [joinedContest, setJoinedContest] = useState(null);

  const MAX_PLAYERS = 11;
  const TOTAL_CREDITS = 100;
  const ROLE_LIMITS = { WK: { min: 1, max: 4 }, BAT: { min: 3, max: 6 }, AR: { min: 1, max: 4 }, BOWL: { min: 3, max: 6 } };
  const MAX_PER_TEAM = 7;

  const players = useMemo(() => selectedMatch ? generatePlayers(selectedMatch.team1, selectedMatch.team2) : [], [selectedMatch]);

  const usedCredits = useMemo(() => selectedPlayers.reduce((a, p) => a + p.credits, 0), [selectedPlayers]);
  const remainingCredits = TOTAL_CREDITS - usedCredits;

  const roleCount = useCallback((role) => selectedPlayers.filter(p => p.role === role).length, [selectedPlayers]);
  const teamCount = useCallback((team) => selectedPlayers.filter(p => p.team === team).length, [selectedPlayers]);

  const showToast = (message, type = "info") => setToast({ message, type });

  const filteredPlayers = useMemo(() => {
    if (!players.length) return [];
    let list = roleFilter === "ALL" ? players : players.filter(p => p.role === roleFilter);
    return list.sort((a, b) => b.credits - a.credits);
  }, [players, roleFilter]);

  const canAddPlayer = (player) => {
    if (selectedPlayers.length >= MAX_PLAYERS) return false;
    if (selectedPlayers.find(p => p.id === player.id)) return false;
    if (player.credits > remainingCredits) return false;
    if (roleCount(player.role) >= ROLE_LIMITS[player.role].max) return false;
    if (teamCount(player.team) >= MAX_PER_TEAM) return false;
    return true;
  };

  const togglePlayer = (player) => {
    if (selectedPlayers.find(p => p.id === player.id)) {
      setSelectedPlayers(prev => prev.filter(p => p.id !== player.id));
      if (captain?.id === player.id) setCaptain(null);
      if (viceCaptain?.id === player.id) setViceCaptain(null);
    } else {
      if (!canAddPlayer(player)) {
        if (player.credits > remainingCredits) showToast("Not enough credits!", "error");
        else if (selectedPlayers.length >= MAX_PLAYERS) showToast("Team is full (11/11)", "error");
        else if (roleCount(player.role) >= ROLE_LIMITS[player.role].max) showToast(`Max ${ROLE_LIMITS[player.role].max} ${player.roleLabel}s allowed`, "error");
        else if (teamCount(player.team) >= MAX_PER_TEAM) showToast(`Max ${MAX_PER_TEAM} from one team`, "error");
        return;
      }
      setSelectedPlayers(prev => [...prev, player]);
    }
  };

  const isValid = selectedPlayers.length === MAX_PLAYERS &&
    roleCount("WK") >= ROLE_LIMITS.WK.min &&
    roleCount("BAT") >= ROLE_LIMITS.BAT.min &&
    roleCount("AR") >= ROLE_LIMITS.AR.min &&
    roleCount("BOWL") >= ROLE_LIMITS.BOWL.min;

  const handleMatchSelect = (match) => {
    setSelectedMatch(match);
    setSelectedPlayers([]);
    setCaptain(null);
    setViceCaptain(null);
    setScreen("createTeam");
  };

  const handleContinueToCaptain = () => {
    if (!isValid) {
      showToast("Select exactly 11 players with correct role distribution", "error");
      return;
    }
    setScreen("captain");
  };

  const handleContinueToContests = () => {
    if (!captain || !viceCaptain) {
      showToast("Select both Captain & Vice Captain", "error");
      return;
    }
    setScreen("preview");
  };

  const handleJoinContest = (contest) => {
    setJoinedContest(contest);
    setScreen("success");
  };

  const handleReset = () => {
    setScreen("home");
    setSelectedMatch(null);
    setSelectedPlayers([]);
    setCaptain(null);
    setViceCaptain(null);
    setJoinedContest(null);
    setActiveTab("matches");
  };

  // ─── Screens ──────────────────────────────────────────────────────────────

  const renderHome = () => (
    <>
      <div className="app-header">
        <div className="app-logo">FANTASY XI</div>
        <div className="header-right">
          <div className="wallet-badge">
            💰 <span className="amount">₹5,240</span>
          </div>
          <div className="user-avatar">ML</div>
        </div>
      </div>
      <div className="nav-tabs">
        {["matches", "my teams", "winners"].map(tab => (
          <button key={tab} className={`nav-tab ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>
            {tab}
          </button>
        ))}
      </div>
      <div className="screen-content">
        {activeTab === "matches" && (
          <>
            <div className="section-title">🏏 Upcoming Matches</div>
            {MATCHES.map((match, i) => (
              <div key={match.id} className="match-card animate-in" style={{ animationDelay: `${i * 0.08}s` }} onClick={() => handleMatchSelect(match)}>
                <div className="match-card-header">
                  <span className={`match-badge ${match.status === "live" ? "badge-live" : "badge-upcoming"}`}>
                    {match.status === "live" ? "● LIVE" : "UPCOMING"}
                  </span>
                  <span className="match-time-left">{match.timeLeft} left</span>
                </div>
                <div className="match-teams">
                  <div className="team-info">
                    <TeamLogo team={match.team1} />
                    <div className="team-name">{match.team1}</div>
                    <div className="team-full-name">{match.team1Full}</div>
                  </div>
                  <div className="vs-badge">VS</div>
                  <div className="team-info">
                    <TeamLogo team={match.team2} />
                    <div className="team-name">{match.team2}</div>
                    <div className="team-full-name">{match.team2Full}</div>
                  </div>
                </div>
                <div className="match-footer">
                  <div className="match-footer-item">Prize Pool: <span>{match.prize}</span></div>
                  <div className="match-footer-item"><span>{match.filledPct}%</span> filled</div>
                </div>
              </div>
            ))}
          </>
        )}
        {activeTab === "my teams" && (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No teams yet</p>
            <p style={{ fontSize: 13 }}>Select a match and create your dream team!</p>
          </div>
        )}
        {activeTab === "winners" && (
          <>
            <div className="section-title">🏆 Leaderboard</div>
            <div style={{ background: "var(--bg-card)", borderRadius: 14, overflow: "hidden", border: "1px solid var(--border)" }}>
              <div className="leaderboard-header">
                <span>#</span><span>Player</span><span style={{ textAlign: "center" }}>Points</span><span style={{ textAlign: "right" }}>Prize</span>
              </div>
              {LEADERBOARD.map((entry, i) => (
                <div key={i} className={`leaderboard-row ${entry.name === "Mahesh_L" ? "highlight" : ""}`} style={{ animationDelay: `${i * 0.05}s` }}>
                  <span className={`lb-rank ${i === 0 ? "gold" : i === 1 ? "silver" : i === 2 ? "bronze" : ""}`}>
                    {entry.rank}
                  </span>
                  <span className="lb-name">
                    {entry.name} {entry.name === "Mahesh_L" && <span style={{ fontSize: 10, color: "var(--accent-green)" }}>(You)</span>}
                  </span>
                  <span className="lb-pts">{entry.pts}</span>
                  <span className="lb-prize">{entry.prize}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );

  const renderCreateTeam = () => (
    <>
      <div className="screen-header">
        <button className="back-btn" onClick={() => setScreen("home")}>←</button>
        <div>
          <div className="screen-title">{selectedMatch.team1} vs {selectedMatch.team2}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{selectedMatch.time} • {selectedMatch.venue}</div>
        </div>
      </div>
      <div className="credits-bar">
        <div className="credits-left">
          <span className="credits-label">Credits Left</span>
          <span className={`credits-value ${remainingCredits < 15 ? "danger" : remainingCredits < 30 ? "warning" : ""}`}>
            {remainingCredits.toFixed(1)}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
          <div className="team-count-bar">
            {Array.from({ length: MAX_PLAYERS }, (_, i) => (
              <div key={i} className={`count-dot ${i < selectedPlayers.length ? "filled" : ""}`} />
            ))}
          </div>
          <span className="player-count-text"><span>{selectedPlayers.length}</span>/{MAX_PLAYERS} Players</span>
        </div>
      </div>
      <div style={{ padding: "8px 16px", display: "flex", gap: 20, fontSize: 11, color: "var(--text-muted)", background: "rgba(255,255,255,0.02)" }}>
        <span>{selectedMatch.team1}: <strong style={{ color: teamCount(selectedMatch.team1) >= MAX_PER_TEAM ? "var(--accent-red)" : "var(--text-secondary)" }}>{teamCount(selectedMatch.team1)}</strong></span>
        <span>{selectedMatch.team2}: <strong style={{ color: teamCount(selectedMatch.team2) >= MAX_PER_TEAM ? "var(--accent-red)" : "var(--text-secondary)" }}>{teamCount(selectedMatch.team2)}</strong></span>
      </div>
      <div className="role-filters">
        {[
          { key: "ALL", label: "ALL" },
          { key: "WK", label: "WK", min: ROLE_LIMITS.WK.min },
          { key: "BAT", label: "BAT", min: ROLE_LIMITS.BAT.min },
          { key: "AR", label: "AR", min: ROLE_LIMITS.AR.min },
          { key: "BOWL", label: "BOWL", min: ROLE_LIMITS.BOWL.min },
        ].map(r => (
          <button key={r.key} className={`role-btn ${roleFilter === r.key ? "active" : ""}`} onClick={() => setRoleFilter(r.key)}>
            {r.label}
            {r.key !== "ALL" && <span className="role-count">{roleCount(r.key)}</span>}
          </button>
        ))}
      </div>
      <div className="player-list-header">
        <span>Player</span><span style={{ textAlign: "center" }}>Pts</span><span style={{ textAlign: "center" }}>Sel%</span><span style={{ textAlign: "center" }}>Credits</span>
      </div>
      <div className="scroll-list">
        {filteredPlayers.map(player => {
          const isSelected = selectedPlayers.find(p => p.id === player.id);
          return (
            <div key={player.id} className={`player-row ${isSelected ? "selected" : ""}`} onClick={() => togglePlayer(player)}>
              <div className="player-info">
                <div className="player-avatar" style={{ background: TEAM_COLORS[player.team]?.gradient || "#333" }}>
                  {player.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <div className="player-name">{player.name}</div>
                  <div className="player-meta">{player.team} • {player.roleLabel} • {player.bat}</div>
                </div>
              </div>
              <div className="player-stat">{player.pts}</div>
              <div className="player-sel">{player.selPct}%</div>
              <button className={`player-add-btn ${isSelected ? "added" : ""}`} onClick={(e) => { e.stopPropagation(); togglePlayer(player); }}>
                {isSelected ? "✓" : "+"}
              </button>
            </div>
          );
        })}
      </div>
      <div className="cta-bar">
        <button className="cta-btn primary" disabled={!isValid} onClick={handleContinueToCaptain}>
          Continue → Select Captain
        </button>
      </div>
    </>
  );

  const renderCaptainSelection = () => (
    <>
      <div className="screen-header">
        <button className="back-btn" onClick={() => setScreen("createTeam")}>←</button>
        <div className="screen-title">Choose Captain & Vice Captain</div>
      </div>
      <div style={{ padding: "14px 20px", background: "rgba(245,158,11,0.06)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", gap: 20, justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Captain</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: captain ? "var(--accent-gold)" : "var(--text-muted)" }}>
              {captain ? captain.name : "Not selected"}
            </div>
            <div style={{ fontSize: 10, color: "var(--accent-gold)" }}>2× Points</div>
          </div>
          <div style={{ width: 1, background: "var(--border)" }} />
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Vice Captain</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: viceCaptain ? "var(--accent-purple)" : "var(--text-muted)" }}>
              {viceCaptain ? viceCaptain.name : "Not selected"}
            </div>
            <div style={{ fontSize: 10, color: "var(--accent-purple)" }}>1.5× Points</div>
          </div>
        </div>
      </div>
      <div className="scroll-list" style={{ padding: "12px 16px" }}>
        {selectedPlayers.map(player => (
          <div key={player.id} className="captain-card">
            <div className="player-info">
              <div className="player-avatar" style={{ background: TEAM_COLORS[player.team]?.gradient || "#333" }}>
                {player.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                {captain?.id === player.id && <div className="player-badge-cap badge-c">C</div>}
                {viceCaptain?.id === player.id && <div className="player-badge-cap badge-vc">VC</div>}
              </div>
              <div>
                <div className="player-name">{player.name}</div>
                <div className="player-meta">{player.team} • {player.roleLabel} • {player.pts} pts</div>
              </div>
            </div>
            <div className="captain-badges">
              <div>
                <button
                  className={`cap-badge ${captain?.id === player.id ? "cap-selected" : ""}`}
                  onClick={() => { if (viceCaptain?.id === player.id) setViceCaptain(null); setCaptain(player); }}
                >C</button>
                <div className="multiplier-tag">2×</div>
              </div>
              <div>
                <button
                  className={`cap-badge ${viceCaptain?.id === player.id ? "vc-selected" : ""}`}
                  onClick={() => { if (captain?.id === player.id) setCaptain(null); setViceCaptain(player); }}
                >VC</button>
                <div className="multiplier-tag">1.5×</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="cta-bar">
        <button className="cta-btn primary" disabled={!captain || !viceCaptain} onClick={handleContinueToContests}>
          Continue → Preview Team
        </button>
      </div>
    </>
  );

  const renderPreview = () => {
    const grouped = { WK: [], BAT: [], AR: [], BOWL: [] };
    selectedPlayers.forEach(p => grouped[p.role]?.push(p));
    const sectionNames = { WK: "Wicket-Keepers", BAT: "Batsmen", AR: "All-Rounders", BOWL: "Bowlers" };

    return (
      <>
        <div className="screen-header">
          <button className="back-btn" onClick={() => setScreen("captain")}>←</button>
          <div className="screen-title">Team Preview</div>
        </div>
        <div className="screen-content" style={{ paddingBottom: 120 }}>
          <div className="team-preview">
            <div className="pitch-lines" />
            <div className="pitch-center" />
            {Object.entries(grouped).map(([role, pls]) => (
              <div key={role} className="pitch-section">
                <div className="pitch-section-label">{sectionNames[role]}</div>
                <div className="pitch-players">
                  {pls.map(p => (
                    <div key={p.id} className="pitch-player">
                      <div className="pitch-player-dot" style={{ background: TEAM_COLORS[p.team]?.gradient || "#333" }}>
                        {p.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        {captain?.id === p.id && <div className="pitch-cap-badge badge-c">C</div>}
                        {viceCaptain?.id === p.id && <div className="pitch-cap-badge badge-vc">VC</div>}
                      </div>
                      <div className="pitch-player-name">{p.name.split(" ").pop()}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, padding: "0 4px" }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Credits Used: <strong style={{ color: "var(--text-primary)" }}>{usedCredits.toFixed(1)}/100</strong>
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
              {selectedMatch.team1}: <strong>{teamCount(selectedMatch.team1)}</strong> | {selectedMatch.team2}: <strong>{teamCount(selectedMatch.team2)}</strong>
            </div>
          </div>

          <div className="section-title">🏆 Join a Contest</div>
          {CONTESTS.map(contest => {
            const fillPct = (contest.filled / contest.spots) * 100;
            return (
              <div key={contest.id} className="contest-card">
                <div style={{ marginBottom: 8 }}>
                  <span className={`badge-type type-${contest.type}`}>
                    {contest.type === "h2h" ? "Head to Head" : contest.type === "mega" ? "Mega" : contest.type === "grand" ? "Grand" : contest.type === "free" ? "Free" : "Small League"}
                  </span>
                </div>
                <div className="contest-top">
                  <div>
                    <div className="contest-prize">{contest.prize}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>1st Prize: {contest.firstPrize}</div>
                  </div>
                  <button className={`contest-entry ${contest.type === "free" ? "free" : "paid"}`} onClick={() => handleJoinContest(contest)}>
                    {contest.entry}
                  </button>
                </div>
                <div className="contest-details">
                  <span>{contest.filled.toLocaleString()} / <span>{contest.spots.toLocaleString()} spots</span></span>
                </div>
                <div className="spots-bar">
                  <div
                    className={`spots-fill ${fillPct > 80 ? "fill-red" : fillPct > 50 ? "fill-gold" : "fill-green"}`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  };

  const renderSuccess = () => (
    <div className="success-screen animate-fade">
      <div className="success-icon">🎉</div>
      <div className="success-title">You're In!</div>
      <div className="success-sub">
        Successfully joined <strong>{joinedContest?.name}</strong> for {selectedMatch?.team1} vs {selectedMatch?.team2}
      </div>
      <div style={{ background: "var(--bg-card)", borderRadius: 14, padding: 20, width: "100%", maxWidth: 320, marginBottom: 24, border: "1px solid var(--border)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 13 }}>
          <span style={{ color: "var(--text-muted)" }}>Entry Fee</span>
          <span style={{ fontWeight: 600 }}>{joinedContest?.entry}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 13 }}>
          <span style={{ color: "var(--text-muted)" }}>Prize Pool</span>
          <span style={{ fontWeight: 600, color: "var(--accent-gold)" }}>{joinedContest?.prize}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 13 }}>
          <span style={{ color: "var(--text-muted)" }}>Captain</span>
          <span style={{ fontWeight: 600, color: "var(--accent-gold)" }}>{captain?.name}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
          <span style={{ color: "var(--text-muted)" }}>Vice Captain</span>
          <span style={{ fontWeight: 600, color: "var(--accent-purple)" }}>{viceCaptain?.name}</span>
        </div>
      </div>
      <button className="cta-btn primary" style={{ maxWidth: 300 }} onClick={handleReset}>
        Back to Matches
      </button>
    </div>
  );

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        {screen === "home" && renderHome()}
        {screen === "createTeam" && renderCreateTeam()}
        {screen === "captain" && renderCaptainSelection()}
        {screen === "preview" && renderPreview()}
        {screen === "success" && renderSuccess()}
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}