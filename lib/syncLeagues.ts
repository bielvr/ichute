import { supabase } from './supabase';

const API_KEY = process.env.FOOTBALL_DATA_API_KEY!;

export async function syncBrasileirao() {
  // O código 'BSA' é o que aparece na sua imagem para o Brasileirão
  const response = await fetch('https://api.football-data.org/v4/competitions/BSA/matches', {
    headers: { 'X-Auth-Token': API_KEY }
  });

  const data = await response.json();
  
  // Pegamos o ID da liga no seu banco
  const { data: league } = await supabase
    .from('leagues')
    .select('id')
    .eq('name', 'Brasileirão 2026')
    .single();

  if (!league) return console.error("Crie a liga 'Brasileirão 2026' no Supabase primeiro!");

  for (const m of data.matches) {
    const { error } = await supabase.from('matches').upsert({
      home_team: m.homeTeam.name,
      away_team: m.awayTeam.name,
      match_date: m.utcDate,
      league_id: league.id,
      status: m.status.toLowerCase(),
      home_score: m.score.fullTime.home,
      away_score: m.score.fullTime.away
    }, {
      // Isso garante que se o jogo já existir (mesmo time e data), ele só atualize o placar
      onConflict: 'home_team, away_team, match_date' 
    });
  }
  console.log('Brasileirão sincronizado com sucesso!');
}