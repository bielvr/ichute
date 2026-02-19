'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

// DICIONÁRIO NO TOPO DO ARQUIVO
const teamNameMapper: Record<string, string> = {
  'SC Internacional': 'Internacional',
  'CA Mineiro': 'Atlético-MG',
  'Chapecoense AF': 'Chapecoense',
  'SC Corinthians Paulista': 'Corinthians',
  'CR Vasco da Gama': 'Vasco',
  'RB Bragantino': 'Bragantino',
  'Grêmio FBPA': 'Grêmio',
  'Botafogo FR': 'Botafogo',
  'São Paulo FC': 'São Paulo',
  'Fluminense FC': 'Fluminense',
  'CR Flamengo': 'Flamengo',
  'SE Palmeiras': 'Palmeiras',
  'Santos FC': 'Santos',
  'EC Bahia': 'Bahia',
  'CA Paranaense': 'Athletico-PR',
  'EC Vitória': 'Vitória',
  'Cruzeiro EC': 'Cruzeiro',
  'Coritiba FBC': 'Coritiba',
  'Mirassol FC': 'Mirassol',
  'Clube do Remo': 'Remo'
}

export default function WhatIfPage() {
  const [standings, setStandings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    setLoading(true);
    const { data: usersData } = await supabase.from('profiles').select('*');
    if (usersData?.length) {
      setUsers(usersData);
      setSelectedUser(usersData[0]);
      generateTable(usersData[0].id);
    }
  }

  async function generateTable(userId: string) {
    setLoading(true);
    const { data: matches } = await supabase.from('matches').select('*').not('home_score', 'is', null);
    const { data: predictions } = await supabase.from('predictions').select('*').eq('user_id', userId);

    const stats: any = {};
    matches?.forEach(m => {
      const hName = teamNameMapper[m.home_team] || m.home_team;
      const aName = teamNameMapper[m.away_team] || m.away_team;

      if (!stats[m.home_team]) stats[m.home_team] = { name: hName, crest: m.home_team_crest, j: 0, pts: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, sg: 0, ac_vit: 0, ac_em: 0, ac_bon: 0, ac_cra: 0 };
      if (!stats[m.away_team]) stats[m.away_team] = { name: aName, crest: m.away_team_crest, j: 0, pts: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, sg: 0, ac_vit: 0, ac_em: 0, ac_bon: 0, ac_cra: 0 };

      const p = predictions?.find(pred => pred.match_id === m.id);
      if (p) {
        const h = stats[m.home_team], a = stats[m.away_team];
        h.j++; a.j++;
        h.gp += p.home_score; h.gc += p.away_score;
        a.gp += p.away_score; a.gc += p.home_score;

        if (p.home_score > p.away_score) { h.pts += 3; h.v++; a.d++; }
        else if (p.home_score < p.away_score) { a.pts += 3; a.v++; h.d++; }
        else { h.pts += 1; a.pts += 1; h.e++; a.e++; }
        h.sg = h.gp - h.gc; a.sg = a.gp - a.gc;

        // Lógica de Acertos (Para exibir no clique)
        const rH = m.home_score; const rA = m.away_score;
        const pH = p.home_score; const pA = p.away_score;
        if (rH === pH && rA === pA) { h.ac_cra++; a.ac_cra++; } 
        else if ((rH > rA && pH > pA) || (rH < rA && pH < pA) || (rH === rA && pH === pA)) { h.ac_bon++; a.ac_bon++; }
        if (rH > rA && pH > pA) h.ac_vit++;
        if (rH === rA && pH === pA) { h.ac_em++; a.ac_em++; }
        if (rH < rA && pH < pA) a.ac_vit++;
      }
    });

    // DESEMPATE FIEL À VIDA REAL (Times)
    const sortedStandings = Object.values(stats).sort((a: any, b: any) => {
      if (b.pts !== a.pts) return b.pts - a.pts; // 1º Pontos
      if (b.v !== a.v) return b.v - a.v;         // 2º Vitórias (Critério Real)
      return b.sg - a.sg;                        // 3º Saldo de Gols
    });

    setStandings(sortedStandings);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center overflow-x-hidden">
      {/* HEADER FIXO */}
      <header className="w-full bg-[#0f172a] text-white pt-10 pb-6 px-4 rounded-b-[35px] shadow-lg z-50 fixed top-0">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button className="p-2 hover:bg-white/10 rounded-lg">
             <div className="w-5 h-0.5 bg-white mb-1"></div>
             <div className="w-5 h-0.5 bg-white mb-1"></div>
             <div className="w-5 h-0.5 bg-white"></div>
          </button>
          <h1 className="text-base font-black italic uppercase tracking-tighter text-center flex-1">Mundo Paralelo</h1>
          <div className="relative">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="bg-blue-600 text-[9px] font-black py-1.5 px-3 rounded-xl shadow-md">
              {selectedUser?.full_name?.split(' ')[0] || 'User'} <span>▼</span>
            </button>
            {isMenuOpen && (
              <div className="absolute top-full right-0 mt-1 bg-blue-600 rounded-xl shadow-2xl min-w-[110px] border border-white/10 overflow-hidden">
                {users.map(u => (
                  <button key={u.id} onClick={() => { setSelectedUser(u); generateTable(u.id); setIsMenuOpen(false); }} className="w-full py-2 px-3 text-[9px] font-black text-center text-white border-b border-white/5 last:border-none uppercase">{u.full_name}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* CONTEÚDO CENTRALIZADO */}
      <main className="w-full max-w-4xl p-2 mt-32 mb-10 flex flex-col items-center">
        <div className="w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-200">
          <div className="overflow-x-auto no-scrollbar flex justify-center">
            <table className="w-full text-[8.5px] border-collapse min-w-[500px]">
              <thead>
                <tr className="bg-gray-100 text-gray-400 font-black uppercase border-b border-gray-200">
                  <th className="sticky left-0 bg-gray-100 p-1.5 text-left pl-4 w-[160px] z-10 border-r">Time</th>
                  {['J', 'Pts', 'V', 'E', 'D', 'GP', 'GC', 'SG', '%'].map(h => (
                    <th key={h} className="p-1.5 text-center px-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-bold">
                {standings.map((t, i) => (
                  <React.Fragment key={t.name}>
                    <tr onClick={() => setExpandedTeam(expandedTeam === t.name ? null : t.name)}
                      className={`border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${i < 4 ? 'bg-green-50/15' : i > 15 ? 'bg-red-50/15' : ''}`}>
                      <td className="sticky left-0 bg-white p-1 text-left pl-4 flex items-center z-10 border-r border-gray-50 w-[160px]">
                        <span className="text-[7px] text-gray-300 w-4 font-black flex-shrink-0">{i + 1}</span>
                        {/* ESCUDO ALINHADO */}
                        <div className="w-6 flex justify-center items-center flex-shrink-0 mr-2">
                          <img src={t.crest} alt="" className="w-4 h-4 object-contain" />
                        </div>
                        <span className="text-gray-900 font-black uppercase tracking-tighter text-[9px] truncate">{t.name}</span>
                      </td>
                      <td className="p-1 text-center text-gray-400">{t.j}</td>
                      <td className="p-1 text-center text-gray-900 font-black text-[10px]">{t.pts}</td>
                      {[t.v, t.e, t.d, t.gp, t.gc].map((val, idx) => (<td key={idx} className="p-1 text-center text-gray-500">{val}</td>))}
                      <td className={`p-1 text-center font-black ${t.sg > 0 ? 'text-blue-600' : t.sg < 0 ? 'text-red-600' : 'text-gray-400'}`}>{t.sg > 0 ? `+${t.sg}` : t.sg}</td>
                      <td className="p-1 text-center pr-4 text-gray-300 font-black text-[7px]">{t.j > 0 ? ((t.pts / (t.j * 3)) * 100).toFixed(0) : 0}%</td>
                    </tr>
                    {expandedTeam === t.name && (
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <td colSpan={10} className="p-2 px-4 text-center">
                          <div className="flex justify-around items-center bg-white rounded-xl p-2 shadow-inner border border-gray-100 max-w-sm mx-auto">
                            {[{ label: 'Vit', val: t.ac_vit, color: 'text-gray-600' }, { label: 'Emp', val: t.ac_em, color: 'text-gray-600' }, { label: 'Bônus', val: t.ac_bon, color: 'text-orange-500' }, { label: 'Cravada', val: t.ac_cra, color: 'text-green-600' }].map((stat, idx) => (
                              <div key={idx} className="flex flex-col items-center">
                                <span className="text-[6px] text-gray-400 uppercase font-black">{stat.label}</span>
                                <span className={`${stat.color} font-black text-[10px]`}>{stat.val}</span>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}