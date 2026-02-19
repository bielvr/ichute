'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      alert("Erro ao entrar: " + error.message);
    } else {
      router.push('/'); // Manda para a página de palpites
    }
    setLoading(false);
  };

  const handleSignUp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) alert(error.message);
    else alert("Verifique seu e-mail para confirmar o cadastro!");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center p-6">
      <div className="max-w-md w-full mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-black text-green-700 italic tracking-tighter">iChute</h1>
          <p className="text-gray-500 mt-2 font-medium">Sua arena de palpites para 2026</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">E-mail</label>
            <input 
              type="email" 
              className="w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="seu@email.com"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">Senha</label>
            <input 
              type="password" 
              className="w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-green-200 active:scale-95 transition-all"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>

          <button 
            type="button"
            onClick={handleSignUp}
            className="w-full text-green-700 font-bold py-2 text-sm hover:underline"
          >
            Criar nova conta
          </button>
        </form>
      </div>
    </div>
  );
}