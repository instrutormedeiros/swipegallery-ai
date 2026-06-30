/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Shield, Sparkles, Smartphone, Trash2, CheckCircle } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = React.useState(1);

  const steps = [
    {
      title: "Seja bem-vindo ao SwipeGallery AI",
      description: "Organize sua galeria de fotos local de maneira incrivelmente rápida, intuitiva e divertida, inspirada nos gestos do Tinder.",
      icon: Smartphone,
      color: "from-indigo-500 to-purple-600"
    },
    {
      title: "Gestos Simples e Poderosos",
      description: "Deslize para a Esquerda para marcar para apagar, Direita para manter, Cima para favoritar e Baixo para revisar mais tarde.",
      icon: Sparkles,
      color: "from-pink-500 to-rose-600",
      details: [
        { label: "👈 Deslizar Esquerda", desc: "Mover para Lixeira de Revisão" },
        { label: "👉 Deslizar Direita", desc: "Manter na Galeria Principal" },
        { label: "👆 Deslizar Cima", desc: "Adicionar aos Favoritos" },
        { label: "👇 Deslizar Baixo", desc: "Pular / Revisar depois" }
      ]
    },
    {
      title: "Privacidade Transparente",
      description: "Suas decisões ficam salvas neste navegador. Fotos da demo funcionam localmente; quando você importar uma foto e a IA online estiver configurada, apenas essa imagem escolhida é enviada ao servidor para análise.",
      icon: Shield,
      color: "from-teal-500 to-emerald-600"
    },
    {
      title: "Solicitação de Acesso",
      description: "Para começarmos, vamos abrir uma galeria de demonstração. Suas imagens originais permanecem intactas e nenhuma remoção acontece sem passar pela revisão final.",
      icon: Trash2,
      color: "from-blue-500 to-indigo-600"
    }
  ];

  const current = steps[step - 1];
  const Icon = current.icon;

  const nextStep = () => {
    if (step < steps.length) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div id="onboarding-container" className="absolute inset-0 z-50 flex flex-col justify-between bg-white text-slate-800 p-6 md:p-8 font-sans">
      {/* Skip Button */}
      <div className="flex justify-between items-center">
        <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Onboarding {step}/{steps.length}</span>
        {step < steps.length && (
          <button 
            id="btn-skip-onboarding"
            onClick={onComplete}
            className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
          >
            Pular
          </button>
        )}
      </div>

      {/* Main Slide Content */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-sm mx-auto text-center py-8">
        <motion.div
          key={step}
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: -10 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="flex flex-col items-center"
        >
          {/* Animated Glow Icon */}
          <div className={`p-5 rounded-3xl bg-gradient-to-br ${current.color} shadow-xl shadow-indigo-500/10 mb-8`}>
            <Icon className="w-12 h-12 text-white" />
          </div>

          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 leading-tight mb-4">
            {current.title}
          </h2>

          <p className="text-slate-600 text-sm md:text-base leading-relaxed mb-6">
            {current.description}
          </p>

          {/* Details list for gesture slide */}
          {current.details && (
            <div className="grid grid-cols-2 gap-3 w-full text-left mt-2">
              {current.details.map((d, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-xs">
                  <span className="text-xs font-semibold text-slate-800 block mb-1">{d.label}</span>
                  <span className="text-[10px] text-slate-500 leading-tight">{d.desc}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Progress indicators and next button */}
      <div className="flex flex-col items-center gap-6 max-w-sm mx-auto w-full">
        <div className="flex gap-2">
          {steps.map((_, idx) => (
            <div 
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx + 1 === step ? 'w-8 bg-indigo-600' : 'w-2 bg-slate-200'
              }`}
            />
          ))}
        </div>

        <button
          id="btn-next-onboarding"
          onClick={nextStep}
          className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-2xl shadow-lg shadow-indigo-600/10 active:scale-98 transition-all flex justify-center items-center gap-2"
        >
          {step === steps.length ? (
            <>
              <CheckCircle className="w-5 h-5" /> Permitir Acesso & Iniciar
            </>
          ) : (
            "Continuar"
          )}
        </button>
      </div>
    </div>
  );
}
