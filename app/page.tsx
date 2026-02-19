'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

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

export default function ChutesPage() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(1);
  const [isRodadaMenuOpen, setIsRodadaMenuOpen] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUserDataAndMatches();
  }, []);
  
  async function fetchUserDataAndMatches() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const { data: matchesData } = await supabase
      .from('matches')
      .select(`*, predictions!left (home_score, away_score, user_id)`)
      .eq('predictions.user_id', user.id)
      .order('matchday', { ascending: true })
      .order('match_date', { ascending: true });

    if (matchesData) {
      const formatted = matchesData.map(m => ({
        ...m,
        my_home_guess: m.predictions?.[0]?.home_score ?? '',
        my_away_guess: m.predictions?.[0]?.away_score ?? ''
      }));
      setMatches(formatted);
      const futureMatch = formatted.find(m => new Date(m.match_date) > new Date());
      if (futureMatch) setActiveTab(futureMatch.matchday);
    }
    setLoading(false);
  }

  const handleInputChange = (matchId: string, side: 'home' | 'away', value: string) => {
    setMatches(prev => prev.map(m => 
      m.id === matchId ? { ...m, [side === 'home' ? 'my_home_guess' : 'my_away_guess']: value } : m
    ));
  };

  const savePredictions = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const updates = filteredMatches.map(m => ({
      user_id: user.id,
      match_id: m.id,
      home_score: parseInt(m.my_home_guess),
      away_score: parseInt(m.my_away_guess)
    })).filter(u => !isNaN(u.home_score) && !isNaN(u.away_score));

    const { error } = await supabase.from('predictions').upsert(updates, { onConflict: 'user_id,match_id' });

    if (!error) {
      setShowPopup(true);
      setTimeout(() => setShowPopup(false), 2000);
    }
    setSaving(false);
  };

  const filteredMatches = matches.filter(m => m.matchday === activeTab);
  const totalTabs = Array.from(new Set(matches.map(m => m.matchday)));

  if (loading) return <div className="h-screen flex items-center justify-center bg-gray-50 font-black text-green-700 text-xs">CARREGANDO...</div>;

  return (
    <div className="min-h-screen pb-32 bg-gray-50">
      {showPopup && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-top-full">
          <div className="bg-black text-white px-8 py-4 rounded-full font-black uppercase text-[10px] tracking-widest shadow-2xl">
            Palpites Salvos! ⚽
          </div>
        </div>
      )}

      <header className="bg-green-700 text-white pt-24 pb-16 px-6 rounded-b-[60px] shadow-2xl text-center relative overflow-hidden">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter leading-none relative z-10">Palpites</h1>
      </header>

      <main className="max-w-md mx-auto p-4 -mt-10 relative z-20">
        <button onClick={() => setIsRodadaMenuOpen(!isRodadaMenuOpen)} className="w-full bg-yellow-400 text-green-900 p-4 rounded-3xl font-black text-sm uppercase flex items-center justify-between shadow-lg mb-6">
          <span>{activeTab}ª Rodada</span>
          <span>▼</span>
        </button>

        {isRodadaMenuOpen && (
          <div className="absolute top-20 left-4 right-4 bg-white rounded-[30px] shadow-2xl border border-gray-100 p-2 z-[100] grid grid-cols-4 gap-2">
            {totalTabs.map((num) => (
              <button key={num} onClick={() => { setActiveTab(num); setIsRodadaMenuOpen(false); }} className={`py-3 rounded-2xl font-black text-[10px] ${activeTab === num ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-400'}`}>{num}ª</button>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-4">
          {filteredMatches.map((match) => {
            const isPast = new Date(match.match_date) < new Date();
            
            return (
              <div key={match.id} className="bg-white rounded-[45px] p-6 shadow-xl border border-gray-100">
                <div className="flex flex-col items-center mb-4 text-[8px] font-black text-gray-300 uppercase italic">
                  {new Date(match.match_date).toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit' })}
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  {/* TIME CASA - SEMPRE COLORIDO */}
                  <div className="flex flex-col items-center text-center">
                    <img src={match.home_team_crest} alt="" className="w-12 h-12 object-contain mb-2" />
                    <span className="text-[9px] font-black uppercase leading-none break-words w-full px-1 text-black">
                      {teamNameMapper[match.home_team] || match.home_team}
                    </span>
                  </div>

                  {/* PLACAR - ESCALA DE CINZA SE FOR PASSADO */}
                  <div className={`flex items-center gap-1 p-2 rounded-[32px] border border-gray-100 shadow-inner h-fit self-start -mt-1 ${isPast ? 'bg-gray-200 grayscale opacity-60' : 'bg-gray-50'}`}>
                    <input 
                      type="number" 
                      disabled={isPast}
                      value={match.my_home_guess}
                      onChange={(e) => handleInputChange(match.id, 'home', e.target.value)}
                      className={`w-10 h-14 rounded-2xl text-center font-black text-2xl shadow-lg outline-none ${isPast ? 'bg-zinc-100 text-zinc-400' : 'bg-white text-gray-900 focus:ring-2 focus:ring-green-500'}`}
                      placeholder="-"
                    />
                    <span className="text-gray-300 font-black text-lg mx-0.5">×</span>
                    <input 
                      type="number" 
                      disabled={isPast}
                      value={match.my_away_guess}
                      onChange={(e) => handleInputChange(match.id, 'away', e.target.value)}
                      className={`w-10 h-14 rounded-2xl text-center font-black text-2xl shadow-lg outline-none ${isPast ? 'bg-zinc-100 text-zinc-400' : 'bg-white text-gray-900 focus:ring-2 focus:ring-green-500'}`}
                      placeholder="-"
                    />
                  </div>

                  {/* TIME FORA - SEMPRE COLORIDO */}
                  <div className="flex flex-col items-center text-center">
                    <img src={match.away_team_crest} alt="" className="w-12 h-12 object-contain mb-2" />
                    <span className="text-[9px] font-black uppercase leading-none break-words w-full px-1 text-black">
                      {teamNameMapper[match.away_team] || match.away_team}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <div className="fixed bottom-6 left-0 right-0 px-6 z-50">
        <button 
          onClick={savePredictions}
          disabled={saving}
          className="w-full max-w-md mx-auto bg-green-600 hover:bg-green-500 text-white p-5 rounded-[30px] font-black text-sm uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 transition-all active:scale-95"
        >
          {saving ? 'SALVANDO...' : 'SALVAR PALPITES'}
        </button>
      </div>
    </div>
  );
}