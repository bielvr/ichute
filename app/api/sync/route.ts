import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const API_KEY = 'b715b9bf74114e74b66e8c6b3cb78b32';
  
  try {
    // 1. Busca na API de Futebol (BSA = Brasileirão)
    const res = await fetch('https://api.football-data.org/v4/competitions/BSA/matches', {
      headers: { 'X-Auth-Token': API_KEY },
      cache: 'no-store'
    });

    const data = await res.json();

    if (!data.matches) {
      return NextResponse.json({ error: "API não retornou jogos." }, { status: 500 });
    }

    // 2. Busca o ID da liga "Brasileirão 2026" no seu banco
const { data: league, error: leagueError } = await supabase
  .from('leagues')
  .select('id')
  .ilike('name', 'Brasileirão 2026') // ilike é Case-Insensitive
  .single();

    if (leagueError || !league) {
      return NextResponse.json({ error: "Liga 'Brasileirão 2026' não encontrada no banco." }, { status: 404 });
    }

    // 3. Prepara os dados para o formato da sua tabela 'matches'
    const matchesToInsert = data.matches.map((m: any) => ({
  home_team: m.homeTeam.name,
  home_team_crest: m.homeTeam.crest,
  away_team: m.awayTeam.name,
  away_team_crest: m.awayTeam.crest,
  match_date: m.utcDate,
  league_id: league.id,
  status: m.status.toLowerCase(),
  matchday: m.matchday, // <-- ADICIONE ESTA LINHA
  home_score: m.score.fullTime.home,
  away_score: m.score.fullTime.away
}));

    // 4. Upsert: Insere novos ou atualiza existentes (evita duplicatas)
    const { error: upsertError } = await supabase
      .from('matches')
      .upsert(matchesToInsert, {
        onConflict: 'home_team, away_team, match_date'
      });

    if (upsertError) throw upsertError;

    return NextResponse.json({ 
      message: `Sucesso! ${matchesToInsert.length} jogos processados.` 
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}