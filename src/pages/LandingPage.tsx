import { Mail, Phone, Gift, BookOpen, Headphones, ArrowRight, Users } from 'lucide-react';
import { Header } from '../components/Header';
import { Button } from '../components/Button';
import { PageHead } from '../components/PageHead';
import { useState } from 'react';

export function LandingPage() {
  const [activeTab, setActiveTab] = useState('servicos');

  const whatsappMessage = (type: string) => {
    const messages = {
      restaurante: 'Olá! Sou proprietário de um restaurante e gostaria de receber mais informações sobre os serviços da Casa do Ludo.',
      evento: 'Olá! Gostaria de solicitar um orçamento para adicionar jogos de tabuleiro em um evento.'
    };
    return encodeURIComponent(messages[type as keyof typeof messages] || '');
  };

  return (
    <>
      <PageHead
        title="Casa do Ludo - Jogos de Tabuleiro para Restaurantes"
        description="Transforme sua experiência no restaurante! Casa do Ludo oferece uma ampla seleção de jogos de tabuleiro para diversão garantida. Peça online, pague na hora."
        ogImage="/casa_do_ludo.png"
      />
    <div className="min-h-screen bg-white">
      <Header />

      <section className="relative bg-[#EE2020] text-white py-24 md:py-32">
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Diversão para suas mesas
              </h1>
              <p className="text-lg md:text-xl text-white/95">
                Ofereça experiências inesquecíveis com jogos de tabuleiro de qualidade
              </p>
            </div>
            <div className="hidden md:flex justify-center">
              <img src="/casa_do_ludo.png" alt="Casa do Ludo" className="w-64 drop-shadow-xl" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-gray-50 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex justify-center gap-3 flex-wrap">
            {[
              { id: 'servicos', label: 'Restaurantes' },
              { id: 'eventos', label: 'Eventos' },
              { id: 'contato', label: 'Contato' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#EE2020] text-white shadow-md'
                    : 'bg-white text-gray-800 border border-gray-300 hover:border-[#EE2020]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {activeTab === 'servicos' && (
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-black mb-4">Serviço Totalmente Gratuito</h2>
              <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                Sem taxa inicial. Sem custo fixo. Você lucra com o aumento da permanência e consumo dos clientes.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-gray-50 rounded-lg p-8 border border-gray-200 hover:border-[#EE2020] transition-colors">
                <div className="bg-[#EE2020] w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Gift className="text-white" size={24} />
                </div>
                <h3 className="text-xl font-bold text-black mb-3">Stand Físico</h3>
                <p className="text-gray-700">Fornecemos e mantemos o stand com todos os jogos organizados e em perfeito estado</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-8 border border-gray-200 hover:border-[#EE2020] transition-colors">
                <div className="bg-[#EE2020] w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <BookOpen className="text-white" size={24} />
                </div>
                <h3 className="text-xl font-bold text-black mb-3">Catálogo Digital</h3>
                <p className="text-gray-700">Página personalizada com QR code para clientes pedirem jogos pelo celular</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-8 border border-gray-200 hover:border-[#EE2020] transition-colors">
                <div className="bg-[#EE2020] w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Headphones className="text-white" size={24} />
                </div>
                <h3 className="text-xl font-bold text-black mb-3">Suporte Completo</h3>
                <p className="text-gray-700">Equipe dedicada para reposição, manutenção e suporte operacional</p>
              </div>
            </div>

            <div className="bg-gray-100 rounded-lg p-10 text-center border border-gray-300">
              <p className="text-gray-800 mb-2">
                <span className="font-bold">Stand da Casa do Ludo</span> + <span className="font-bold">Catálogo de Jogos Pagos</span>
              </p>
              <p className="text-gray-700">
                Seus clientes pagam pelos jogos. Seu restaurante lucra com o tempo e o aumento de consumo.
              </p>
            </div>

            <div className="mt-12 text-center">
              <a href={`https://wa.me/5521993090464?text=${whatsappMessage('restaurante')}`} target="_blank" rel="noopener noreferrer">
                <Button className="text-lg px-8 py-3 font-semibold">
                  Solicitar Orçamento
                  <ArrowRight className="ml-2" size={20} />
                </Button>
              </a>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'eventos' && (
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-black mb-4">Jogos para Eventos</h2>
              <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                Transforme seus eventos em experiências memoráveis com nosso serviço de jogos de tabuleiro
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-10 border border-gray-200 mb-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-bold text-black mb-4">O que oferecemos:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <span className="text-[#EE2020] font-bold text-lg mt-0.5">✓</span>
                      <span className="text-gray-800">Catálogo completo de jogos de tabuleiro</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-[#EE2020] font-bold text-lg mt-0.5">✓</span>
                      <span className="text-gray-800">Equipe especializada no dia do evento</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-[#EE2020] font-bold text-lg mt-0.5">✓</span>
                      <span className="text-gray-800">Suporte e organização completa</span>
                    </li>
                  </ul>
                </div>
                <div className="bg-white rounded-lg p-8 border-l-4 border-[#EE2020]">
                  <p className="text-gray-800 mb-4">
                    <span className="font-bold">Cada evento é único</span>
                  </p>
                  <p className="text-gray-700 mb-6">
                    Fazemos uma proposta personalizada considerando suas necessidades, número de pessoas e orçamento.
                  </p>
                  <a href={`https://wa.me/5521993090464?text=${whatsappMessage('evento')}`} target="_blank" rel="noopener noreferrer">
                    <Button className="w-full font-semibold">
                      Solicitar Orçamento
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'contato' && (
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-black mb-3">Entre em Contato</h2>
              <p className="text-lg text-gray-700">
                Estamos prontos para ajudar
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-10">
              <a href="tel:+5521993090464" className="bg-white rounded-lg p-8 border-2 border-[#EE2020] hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <Phone className="text-[#EE2020]" size={32} />
                  <div>
                    <p className="text-sm text-gray-600">Telefone</p>
                    <p className="text-2xl font-bold text-black">(21) 99309-0464</p>
                  </div>
                </div>
              </a>

              <a href="mailto:contatocasadoludo@gmail.com" className="bg-white rounded-lg p-8 border-2 border-[#EE2020] hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <Mail className="text-[#EE2020]" size={32} />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="text-lg font-bold text-black break-all">contatocasadoludo@gmail.com</p>
                  </div>
                </div>
              </a>
            </div>

            <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
              <p className="text-center text-lg font-semibold text-black mb-6">O que você procura?</p>
              <div className="grid md:grid-cols-2 gap-4">
                <a href={`https://wa.me/5521993090464?text=${whatsappMessage('restaurante')}`} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full font-semibold">Restaurante</Button>
                </a>
                <a href={`https://wa.me/5521993090464?text=${whatsappMessage('evento')}`} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full font-semibold">Evento</Button>
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      <footer className="bg-black text-white py-10 border-t-4 border-[#EE2020]">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <img src="/casa_do_ludo.png" alt="Casa do Ludo" className="h-10 mb-4" />
              <p className="text-gray-400 text-sm">
                Transformando espaços em experiências através de jogos de tabuleiro.
              </p>
            </div>
            <div>
              <p className="font-bold text-white mb-3">Contato</p>
              <p className="text-gray-400 text-sm mb-2">
                <a href="tel:+5521993090464" className="hover:text-[#EE2020]">(21) 99309-0464</a>
              </p>
              <p className="text-gray-400 text-sm">
                <a href="mailto:contatocasadoludo@gmail.com" className="hover:text-[#EE2020]">contatocasadoludo@gmail.com</a>
              </p>
            </div>
            <div className="text-right">
              <a href="/admin" className="text-gray-400 hover:text-[#EE2020] text-sm">
                Acesso Admin
              </a>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-6 text-center text-gray-500 text-sm">
            <p>&copy; 2026 Casa do Ludo. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
    </>
  );
}
