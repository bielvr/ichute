'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function RankingPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchRanking();
  }, []);

  async function fetchRanking() {
    setLoading(true);
    
    // 1. Identifica o usuário logado para o destaque
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUser(user?.id || null);

    // 2. Busca dados: perfis, jogos com resultado e palpites
    const { data: users } = await supabase.from('profiles').select('id, full_name');
    const { data: matches } = await supabase.from('matches').select('*').not('home_score', 'is', null);
    const { data: predictions } = await supabase.from('predictions').select('*');

    if (!users || !matches) return setLoading(false);

    const rankingData = users.map(u => {
      let pts = 0;
      let cravadas = 0;
      let vBonus = 0;
      let vComum = 0;
      const userPreds = predictions?.filter(p => p.user_id === u.id) || [];

      userPreds.forEach(pred => {
        const m = matches.find(match => match.id === pred.match_id);
        if (!m) return;

        const p_h = pred.home_score;
        const p_a = pred.away_score;
        const m_h = m.home_score;
        const m_a = m.away_score;

        const acertouVenc = Math.sign(p_h - p_a) === Math.sign(m_h - m_a);
        const cravou = p_h === m_h && p_a === m_a;
        const bonus = p_h === m_h || p_a === m_a;

        if (cravou) { pts += 3; cravadas++; }
        else if (acertouVenc && bonus) { pts += 2; vBonus++; }
        else if (acertouVenc) { pts += 1; vComum++; }
      });

      return {
        id: u.id,
        nome: u.full_name,
        pontos: pts,
        cravadas,
        bonus: vBonus,
        vencedor: vComum
      };
    });

    // Ordenação: Pontos > Cravadas > V+B
    const sorted = rankingData.sort((a, b) => b.pontos - a.pontos || b.cravadas - a.cravadas);
    setLeaderboard(sorted);
    setLoading(false);
  }

  if (loading) return (
    <div className="flex justify-center items-center h-screen font-black text-green-700 animate-pulse">
      PROCESSANDO PLACARES...
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      <header className="bg-green-700 text-white pt-10 pb-16 px-6 rounded-b-[60px] shadow-2xl text-center">
        <h1 className="text-3xl font-black italic tracking-tighter uppercase leading-none">Ranking Geral</h1>
        <p className="text-green-200 text-[10px] font-bold uppercase mt-2 tracking-widest">Temporada Brasileirão 2026</p>
      </header>

      <main className="max-w-md mx-auto p-2 -mt-10">
        <div className="bg-white rounded-[35px] shadow-2xl overflow-hidden border border-gray-100">
          <table className="w-full text-left table-fixed">
            <thead>
              <tr className="bg-gray-50 text-[8px] font-black uppercase text-gray-400 border-b border-gray-100">
                <th className="w-[12%] py-5 text-center">Pos</th>
                <th className="w-[34%] py-5 pl-2">Nome</th>
                <th className="w-[12%] py-5 text-center">Pts</th>
                <th className="w-[14%] py-5 text-center bg-green-50/50 text-green-600">Crav</th>
                <th className="w-[14%] py-5 text-center bg-orange-50/50 text-orange-600">V+B</th>
                <th className="w-[14%] py-5 text-center">Venc</th>
              </tr>
            </thead>
            <tbody className="text-[11px] font-bold text-gray-700">
              {leaderboard.map((player, i) => {
                const isMe = player.id === currentUser;
                return (
                  <tr key={player.id} className={`border-b border-gray-50 transition-all ${isMe ? 'bg-green-600 text-white' : i < 3 ? 'bg-yellow-50/10' : ''}`}>
                    <td className="py-4 text-center">
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                    </td>
                    <td className={`py-4 pl-2 truncate ${isMe ? 'text-white font-black scale-105' : 'text-gray-900'}`}>
                      {player.nome} {isMe}
                    </td>
                    <td className={`py-4 text-center text-[13px] font-black ${isMe ? 'text-white' : 'text-green-700'}`}>
                      {player.pontos}
                    </td>
                    <td className={`py-4 text-center font-black ${isMe ? 'bg-white/10' : 'bg-green-50/20 text-green-700'}`}>
                      {player.cravadas}
                    </td>
                    <td className={`py-4 text-center font-black ${isMe ? 'bg-white/10' : 'bg-orange-50/20 text-orange-700'}`}>
                      {player.bonus}
                    </td>
                    <td className={`py-4 text-center text-[10px] ${isMe ? 'text-green-100' : 'text-gray-400'}`}>
                      {player.vencedor}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Legenda de Pontos */}
        <div className="mt-6 grid grid-cols-3 gap-2 px-4">
          <div className="bg-green-100/50 p-2 rounded-xl text-center">
            <p className="text-[14px] font-black text-green-700">3 pts</p>
            <p className="text-[7px] font-bold text-green-600 uppercase">Cravada</p>
          </div>
          <div className="bg-orange-100/50 p-2 rounded-xl text-center">
            <p className="text-[14px] font-black text-orange-700">2 pts</p>
            <p className="text-[7px] font-bold text-orange-600 uppercase">Venc + Bônus</p>
          </div>
          <div className="bg-gray-100/50 p-2 rounded-xl text-center">
            <p className="text-[14px] font-black text-gray-700">1 pt</p>
            <p className="text-[7px] font-bold text-gray-500 uppercase">Vencedor</p>
          </div>
        </div>
      </main>

      {/* Navegação Inferior */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t p-6 flex justify-around items-center z-50">
        <button onClick={() => router.push('/')} className="flex flex-col items-center gap-1 group">
          <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-xl">⚽</div>
          <span className="text-[10px] font-black uppercase text-gray-400">Chutes</span>
        </button>
        <button className="flex flex-col items-center gap-1">
          <div className="w-14 h-14 bg-yellow-100 rounded-3xl flex items-center justify-center text-2xl shadow-sm">🏆</div>
          <span className="text-[10px] font-black uppercase text-yellow-700">Ranking</span>
        </button>
      </nav>
    </div>
  );
}