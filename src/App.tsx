import { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Terminal, 
  Settings, 
  BarChart3, 
  Image as ImageIcon, 
  Layers, 
  Activity,
  Cpu,
  MonitorPlay,
  Share2,
  Trash2,
  CheckCircle2,
  Loader2,
  Plus
} from 'lucide-react';
import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Simulated data for the GAN training charts
const generateStats = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    iteration: i,
    genLoss: Math.random() * 0.5 + Math.exp(-i / 20) * 2,
    disLoss: Math.random() * 0.3 + 0.1,
    accuracy: 50 + Math.random() * 40,
  }));
};

const INITIAL_STATS = generateStats(50);

const GALLERY_SAMPLES = [
  { 
    id: 1, 
    prompt: "Cyberpunk City Sunset", 
    image: "/gan_cyberpunk_output_1774099328163.png",
    model: "cGAN-v2" 
  },
  { 
    id: 2, 
    prompt: "Neural Abstract Network", 
    image: "/gan_neural_abstract_1774099441179.png",
    model: "AttnGAN" 
  },
  { 
    id: 3, 
    prompt: "Mystical Forest", 
    image: "/gan_fantasy_forest_1774099505458.png",
    model: "StyleGAN-T" 
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'generate' | 'gallery' | 'models'>('generate');
  const [stats] = useState(INITIAL_STATS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [prompt, setPrompt] = useState('A sleek futuristic lab with glowing neural interfaces');
  const [iteration, setIteration] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Initial noise for the canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const imageData = ctx.createImageData(128, 128);
        for (let i = 0; i < imageData.data.length; i += 4) {
          const val = Math.random() * 255;
          imageData.data[i] = val;
          imageData.data[i+1] = val;
          imageData.data[i+2] = val;
          imageData.data[i+3] = 255;
        }
        ctx.putImageData(imageData, 0, 0);
      }
    }
  }, []);

  const runSynthesis = async () => {
    if (!prompt.trim() || isGenerating) return;
    
    setIsGenerating(true);
    setIteration(0);
    setLogs(["[SYSTEM] Initializing Latent Space...", "[INFO] Text Embedding created."]);
    
    const maxIter = 100;
    for (let i = 1; i <= maxIter; i++) {
      await new Promise(r => setTimeout(r, 40));
      setIteration(i);
      
      // Update canvas with "refining" noise
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const progress = i / maxIter;
          ctx.filter = `blur(${(1-progress)*5}px) contrast(${progress*2 + 1})`;
          const imageData = ctx.createImageData(128, 128);
          for (let j = 0; j < imageData.data.length; j += 4) {
            const noise = Math.random() * 255;
            imageData.data[j] = noise * (1-progress) + 99 * progress;
            imageData.data[j+1] = noise * (1-progress) + 102 * progress;
            imageData.data[j+2] = noise * (1-progress) + 241 * progress;
            imageData.data[j+3] = 255;
          }
          ctx.putImageData(imageData, 0, 0);
        }
      }

      if (i % 20 === 0) {
        setLogs(prev => [...prev, `[ITER ${i}] Generator Loss: ${(Math.random()*0.4).toFixed(4)}`]);
      }
    }

    setLogs(prev => [...prev, "[SUCCESS] Synthesis Complete."]);
    setIsGenerating(false);
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      {/* Background Glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[120px]" />

      {/* Sidebar */}
      <nav className="w-20 lg:w-64 border-r border-white/5 flex flex-col p-6 z-10 glass-panel">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/25">
            <Cpu className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-extrabold hidden lg:block tracking-tight">NeuralSynth</span>
        </div>

        <div className="flex flex-col gap-2 flex-grow">
          <NavItem icon={Sparkles} label="Lab" active={activeTab === 'generate'} onClick={() => setActiveTab('generate')} />
          <NavItem icon={ImageIcon} label="Gallery" active={activeTab === 'gallery'} onClick={() => setActiveTab('gallery')} />
          <NavItem icon={Layers} label="Architecture" active={activeTab === 'models'} onClick={() => setActiveTab('models')} />
          <NavItem icon={BarChart3} label="Analytics" />
          <div className="mt-12 opacity-50 uppercase text-[10px] font-bold tracking-widest hidden lg:block px-3">System</div>
          <NavItem icon={Settings} label="Settings" />
        </div>

        <div className="mt-auto p-4 glass-panel rounded-2xl hidden lg:block border border-white/5">
          <div className="text-xs font-semibold text-slate-400 mb-2">GPU LOAD</div>
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-primary w-2/3 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
          </div>
          <div className="flex justify-between mt-2 font-mono text-[10px] text-slate-500">
            <span>RTX 4090</span>
            <span>67%</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow overflow-y-auto z-10 p-6 lg:p-10">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">
              {activeTab === 'generate' && "Generation Laboratory"}
              {activeTab === 'gallery' && "Model Output Gallery"}
              {activeTab === 'models' && "GAN Architecture"}
            </h1>
            <p className="text-slate-400 text-sm">
              Exploring the boundaries of adversarial synthesis and text-to-image conditioning.
            </p>
          </div>
          <div className="flex gap-4">
            <button className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>
            <div className="h-10 w-10 sm:w-auto sm:px-4 flex items-center gap-3 bg-primary/10 text-primary border border-primary/20 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="hidden sm:inline font-bold text-xs">V1.28 LIVE</span>
            </div>
          </div>
        </header>

        {activeTab === 'generate' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            {/* Input & Control Section */}
            <div className="xl:col-span-4 flex flex-col gap-6">
              <section className="glass-panel p-8 rounded-3xl">
                <div className="flex items-center gap-2 mb-6">
                  <Terminal className="w-5 h-5 text-primary" />
                  <h3 className="font-bold">Command Center</h3>
                </div>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Synthesis Prompt</label>
                    <textarea 
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none h-32"
                      placeholder="Describe anything you can imagine..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Latent Dim</label>
                      <select className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-primary outline-none">
                        <option>128-float32</option>
                        <option>256-float32</option>
                        <option>512-float32</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Optimizer</label>
                      <select className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-primary outline-none">
                        <option>Adam (Lr=0.002)</option>
                        <option>RMSProp</option>
                        <option>SGD</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    onClick={runSynthesis}
                    disabled={isGenerating}
                    className="w-full py-4 bg-gradient-to-r from-primary to-indigo-600 rounded-2xl font-bold flex items-center justify-center gap-3 hover:shadow-lg hover:shadow-primary/30 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Synthesizing...</span>
                      </>
                    ) : (
                      <>
                        <MonitorPlay className="w-5 h-5" />
                        <span>Start Generation</span>
                      </>
                    )}
                  </button>
                </div>
              </section>

              {/* Logs */}
              <section className="glass-panel p-6 rounded-3xl flex-grow flex flex-col overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-sm">System Logs</h3>
                  <div className="px-2 py-1 bg-white/5 rounded-md text-[10px] font-mono text-slate-500 uppercase">Live</div>
                </div>
                <div className="font-mono text-[10px] space-y-2 overflow-y-auto flex-grow max-h-[300px] scrollbar-hide">
                  {logs.length === 0 && <span className="text-slate-600 opacity-50 italic">Awaiting commands...</span>}
                  {logs.map((log, i) => (
                    <div key={i} className={cn(
                      "flex gap-2",
                      log.includes('[SUCCESS]') ? "text-emerald-400" : 
                      log.includes('[ITER') ? "text-primary" : "text-slate-300"
                    )}>
                      <span className="opacity-30">{i+1}</span>
                      <span>{log}</span>
                    </div>
                  ))}
                  {isGenerating && <div className="text-primary animate-pulse">Running process...</div>}
                </div>
              </section>
            </div>

            {/* Visualizer & Stats Section */}
            <div className="xl:col-span-8 flex flex-col gap-8">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Canvas Container */}
                <div className="md:col-span-7 lg:col-span-8 glass-panel p-2 rounded-[40px] relative aspect-square group">
                  <canvas 
                    ref={canvasRef}
                    width={512}
                    height={512}
                    className="w-full h-full rounded-[32px] object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-[32px] flex items-center justify-center pointer-events-none backdrop-blur-sm">
                    <div className="text-center">
                      <p className="font-bold mb-1">Synthesized Tensor</p>
                      <p className="text-xs text-slate-400">Dimensions: 512x512x3</p>
                    </div>
                  </div>
                  <div className="absolute top-6 right-6">
                    <div className="px-4 py-2 glass-panel rounded-full text-xs font-bold border border-primary/40 bg-primary/10 text-primary">
                      ITERATION: {iteration}/100
                    </div>
                  </div>
                </div>

                {/* Stats Block */}
                <div className="md:col-span-5 lg:col-span-4 flex flex-col gap-6">
                  <StatCard 
                    label="Generator Performance" 
                    value="42.8 FPS" 
                    subValue="-5% from prev"
                    icon={Cpu} 
                    trend="down"
                  />
                  <StatCard 
                    label="Discriminator Accuracy" 
                    value="91.4%" 
                    subValue="+2.1% improvement"
                    icon={CheckCircle2} 
                    trend="up"
                    color="text-emerald-400"
                  />
                  <div className="glass-panel p-6 rounded-3xl flex-grow overflow-hidden relative">
                    <div className="flex items-center gap-2 mb-4">
                      <Activity className="w-4 h-4 text-primary" />
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Loss Dynamics</span>
                    </div>
                    <div className="h-[180px] w-full mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats}>
                          <Line type="monotone" dataKey="genLoss" stroke="#6366f1" strokeWidth={2} dot={false} />
                          <Line type="monotone" dataKey="disLoss" stroke="#ec4899" strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        <span className="text-[10px] text-slate-400">Gen Loss</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-secondary" />
                        <span className="text-[10px] text-slate-400">Dis Loss</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
            {GALLERY_SAMPLES.map((sample) => (
              <motion.div 
                key={sample.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -8 }}
                className="glass-panel rounded-3xl overflow-hidden group cursor-pointer"
              >
                <div className="aspect-square relative overflow-hidden">
                  <img src={sample.image} alt={sample.prompt} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-8">
                    <div className="flex gap-4 mb-4">
                      <button className="p-2 bg-white/10 rounded-lg hover:bg-white/20"><MonitorPlay className="w-5 h-5" /></button>
                      <button className="p-2 bg-white/10 rounded-lg hover:bg-white/20"><Trash2 className="w-5 h-5 text-red-400" /></button>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <span className="text-[10px] font-bold text-primary px-2 py-1 bg-primary/10 rounded-full">{sample.model}</span>
                  <h4 className="mt-3 font-bold group-hover:text-primary transition-colors">"{sample.prompt}"</h4>
                  <div className="mt-4 flex justify-between items-center pt-4 border-t border-white/5 opacity-50 text-[10px]">
                    <span>Resolution: 1024x1024</span>
                    <span>March 21, 2026</span>
                  </div>
                </div>
              </motion.div>
            ))}
            <div className="aspect-square border-2 border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center group hover:bg-white/5 hover:border-primary/50 transition-all cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Plus className="w-6 h-6 text-slate-500 group-hover:text-primary" />
              </div>
              <p className="mt-4 text-xs font-bold text-slate-500 group-hover:text-white transition-colors">Generate New Model</p>
            </div>
          </div>
        )}

        {activeTab === 'models' && (
          <div className="glass-panel rounded-3xl p-12 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center mb-8">
              <Layers className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Architecture Deep-Dive</h2>
            <p className="max-w-2xl text-slate-400 mb-10 leading-relaxed">
              Explore the inner layers of the Dual-Network Adversarial system. 
              Our models use <strong>Transposed Convolutional Layers</strong> for upsampling and 
              <strong>Conditional Latent Embeddings</strong> to guide the generation process.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
              <div className="p-8 bg-slate-900/50 rounded-3xl border border-white/5">
                <div className="text-secondary font-bold text-xs uppercase mb-2">The Generator (G)</div>
                <h4 className="text-xl font-bold mb-4">Latent Artist</h4>
                <ul className="text-left text-sm space-y-3 opacity-70 font-mono">
                  <li>• Input: z (128d) + Text Embedding</li>
                  <li>• Rescaling Layers: 4x4 → 64x64</li>
                  <li>• Activation: ReLU/Tanh</li>
                </ul>
              </div>
              <div className="p-8 bg-slate-900/50 rounded-3xl border border-white/5">
                <div className="text-accent font-bold text-xs uppercase mb-2">The Discriminator (D)</div>
                <h4 className="text-xl font-bold mb-4">Neural Critic</h4>
                <ul className="text-left text-sm space-y-3 opacity-70 font-mono">
                  <li>• Input: Real/Fake Image + Condition</li>
                  <li>• Downsampling Layers: 64x64 → 1</li>
                  <li>• Activation: LeakyReLU/Sigmoid</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 px-3 py-3 rounded-xl transition-all relative group",
        active ? "bg-white/10 text-white" : "text-slate-500 hover:text-slate-300"
      )}
    >
      <Icon className={cn("w-5 h-5", active ? "text-primary shadow-[0_0_10px_rgba(99,102,241,0.5)]" : "")} />
      <span className="font-bold text-sm hidden lg:block">{label}</span>
      {active && (
        <motion.div 
          layoutId="nav-active"
          className="absolute left-0 w-1 h-6 bg-primary rounded-full"
        />
      )}
    </button>
  );
}

function StatCard({ label, value, subValue, icon: Icon, trend = 'up', color = "text-white" }: any) {
  return (
    <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <Icon className="w-16 h-16" />
      </div>
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</div>
      <div className={cn("text-2xl font-black mb-1", color)}>{value}</div>
      <div className={cn(
        "text-[10px] font-bold",
        trend === 'up' ? "text-emerald-500" : "text-rose-500"
      )}>
        {subValue}
      </div>
    </div>
  );
}
