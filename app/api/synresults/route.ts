import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function GET() {
  try {
    // 1. Buscar jogos sem resultado que já deveriam ter acontecido
    const { data: pendingMatches } = await supabase
      .from('matches')
      .select('id, api_id, matchday')
      .is('home_score', null)
      .lte('match_date', new Date().toISOString());

    if (!pendingMatches || pendingMatches.length === 0) {
      return NextResponse.json({ message: "Nenhum jogo pendente para atualizar." });
    }

    // 2. Consultar a API de Futebol (Exemplo usando API-Football)
    // Você precisará da sua API_KEY e do ID da Liga
    const response = await fetch(`https://v3.football.api-sports.io/fixtures?league=71&season=2026&round=Regular%20Season%20-%20${pendingMatches[0].matchday}`, {
      headers: {
        'x-rapidapi-key': process.env.FOOTBALL_API_KEY!,
        'x-rapidapi-host': 'v3.football.api-sports.io'
      }
    });

    const apiData = await response.json();

    // 3. Cruzar dados e atualizar o Supabase
    const updates = pendingMatches.map(match => {
      const liveData = apiData.response.find((r: any) => r.fixture.id === match.api_id);
      
      if (liveData && liveData.fixture.status.short === 'FT') { // FT = Full Time
        return {
          id: match.id,
          home_score: liveData.goals.home,
          away_score: liveData.goals.away
        };
      }
      return null;
    }).filter(Boolean);

    if (updates.length > 0) {
      await supabase.from('matches').upsert(updates);
    }

    return NextResponse.json({ updated: updates.length });
  } catch (error) {
    return NextResponse.json({ error: "Falha na sincronização" }, { status: 500 });
  }
}