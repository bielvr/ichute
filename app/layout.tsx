'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const menuItems = [
    { name: 'Chutes', path: '/', icon: '⚽' },
    { name: 'Classificação', path: '/ranking', icon: '🏆' },
    { name: 'Tabela e Estatísticas', path: '/what-if', icon: '📊' },
  ];

  return (
    <html lang="pt-br">
      <body className="bg-gray-50 text-gray-900 antialiased">
        {/* BOTÃO HAMBÚRGUER FIXO */}
        <div className="fixed top-6 left-6 z-[100]">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="w-12 h-12 bg-black/20 backdrop-blur-lg border border-white/20 rounded-2xl flex flex-col items-center justify-center gap-1.5 shadow-xl active:scale-90 transition-all"
          >
            <span className={`w-6 h-0.5 bg-white transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
            <span className={`w-6 h-0.5 bg-white transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`}></span>
            <span className={`w-6 h-0.5 bg-white transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
          </button>
        </div>

        {/* MENU OVERLAY EXPANSÍVEL */}
        {isOpen && (
          <div className="fixed inset-0 bg-green-900/98 backdrop-blur-2xl z-[90] flex flex-col p-10 pt-32 animate-in fade-in slide-in-from-left duration-300">
            <h2 className="text-green-400 text-[10px] font-black uppercase tracking-[0.3em] mb-10 ml-2">Menu Principal</h2>
            
            <nav className="flex flex-col gap-4">
              {menuItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => {
                    router.push(item.path);
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-5 p-4 rounded-3xl hover:bg-white/5 transition-all group active:scale-95"
                >
                  <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-2xl group-hover:bg-green-500 transition-colors shadow-inner">
                    {item.icon}
                  </div>
                  <span className="text-white text-2xl font-black italic uppercase tracking-tighter">
                    {item.name}
                  </span>
                </button>
              ))}
            </nav>

            <div className="mt-auto border-t border-white/10 pt-8 pb-4">
              <p className="text-white/20 text-[9px] font-black uppercase tracking-widest">iCHUTE v2.0 • BRASILEIRÃO 2026</p>
            </div>
          </div>
        )}

        {/* CONTEÚDO DAS PÁGINAS */}
        <div className={isOpen ? 'blur-sm' : ''}>
          {children}
        </div>
      </body>
    </html>
  );
}