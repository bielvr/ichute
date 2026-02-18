import { supabase } from './lib/supabase';

const games = [
  { home_team: 'Flamengo', away_team: 'Palmeiras', match_date: '2026-01-28T21:00:00Z', league_name: 'Brasileirão 2026' },
  { home_team: 'São Paulo', away_team: 'Corinthians', match_date: '2026-01-28T21:00:00Z', league_name: 'Brasileirão 2026' },
  { home_team: 'Detroit Red Wings', away_team: 'Toronto Maple Leafs', match_date: '2026-02-17T22:00:00Z', league_name: 'NHL 25/26' },
];

async function seed() {
  console.log('Iniciando inserção de dados...');

  for (const game of games) {
    // 1. Primeiro buscamos o ID da liga pelo nome
    const { data: league } = await supabase
      .from('leagues')
      .select('id')
      .eq('name', game.league_name)
      .single();

    if (league) {
      // 2. Inserimos o jogo vinculado àquela liga
      const { error } = await supabase.from('matches').insert({
        home_team: game.home_team,
        away_team: game.away_team,
        match_date: game.match_date,
        league_id: league.id,
        status: 'scheduled'
      });

      if (error) console.error(`Erro no jogo ${game.home_team}:`, error.message);
      else console.log(`Sucesso: ${game.home_team} vs ${game.away_team}`);
    }
  }
}

seed();