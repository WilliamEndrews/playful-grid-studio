import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Sparkles, SlidersHorizontal, Minus, RotateCcw, Zap, Moon, Sun, MoveUpRight, Asterisk, CircuitBoard, Hexagon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useFluidMeshEngine, type MeshSettings } from '@/components/fluid/useFluidMeshEngine';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Fluid Studio — Onde a tecnologia encontra a criatividade' },
    { name: 'description', content: 'Ideias em movimento. Explore uma malha viva de tecnologia, inovação e criatividade em uma experiência interativa original.' },
    { property: 'og:title', content: 'Fluid Studio — Onde a tecnologia encontra a criatividade' },
    { property: 'og:description', content: 'Um encontro entre o traço humano e as possibilidades da tecnologia. Entre no playground Fluid Studio.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});
const INITIAL: MeshSettings = { viscosity: 90, force: 50, connection: 220, density: 0, strokeWeight: 100, dark: false, pattern: 'doodles' };
function Index() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [settings, setSettings] = useState<MeshSettings>(INITIAL);
  const [panelOpen, setPanelOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [pulsing, setPulsing] = useState(false);
  const { pulse } = useFluidMeshEngine(canvasRef, settings);
  useEffect(() => { setPanelOpen(window.innerWidth >= 1000); }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.dark);
    return () => document.documentElement.classList.remove('dark');
  }, [settings.dark]);
  useEffect(() => {
    if (!pulsing) return;
    const timer = window.setTimeout(() => setPulsing(false), 900);
    return () => window.clearTimeout(timer);
  }, [pulsing]);
  const energy = () => { pulse(); setPulsing(true); };
  return (
    <div className="fluid-page">
      <canvas ref={canvasRef} className="fluid-canvas" aria-label="Malha interativa com desenhos de tecnologia e criatividade" />
      <div className="page-overlay">
        <header className="site-header">
          <a href="/" className="wordmark" aria-label="Fluid Studio, início"><Asterisk aria-hidden="true" /><span>fluid<span className="brand-dot">.</span><small>studio</small></span></a>
          <nav aria-label="Navegação principal" className="site-nav">
            <Button variant="ghost" onClick={() => setAboutOpen(true)}>O conceito</Button>
            <Button variant="ghost" className="nav-playground" onClick={() => setPanelOpen(true)}>Playground <ArrowUpRight /></Button>
          </nav>
          <span className="header-note"><span className="live-dot" /> IDEIAS EM MOVIMENTO</span>
        </header>
        <main className="hero">
          <div className="hero-content">
            <div className="eyebrow"><span className="tiny-star">✳</span> MENOS LIMITES. MAIS POSSIBILIDADES.</div>
            <h1>Onde a tecnologia<br className="desktop-break" /> encontra a<br /> <span className="creative-word">criatividade <em>fluida.</em><svg viewBox="0 0 500 22" preserveAspectRatio="none" aria-hidden="true"><path d="M5 12 Q150 0 265 9 T495 9 M20 18 Q210 8 480 15" /></svg></span></h1>
            <p className="hero-description">O rigor da tecnologia. A liberdade de criar.<br />Um universo de ideias que se conectam, se transformam<br className="desktop-break" /> e encontram novos caminhos.</p>
            <div className="hero-actions">
              <Button variant="editorial" size="lg" onClick={() => setPanelOpen(true)}>Explorar o playground <ArrowUpRight /></Button>
              <Button variant="glass" size="lg" onClick={() => setAboutOpen(true)}>Conheça o conceito <ArrowRight /></Button>
            </div>
            <div className="hero-signoff"><span className="drawn-spark">✧</span> Feito de conexões. Movido pela curiosidade.</div>
          </div>
          <div className="margin-note">um pouco de lógica,<br /><em>um tanto de imaginação.</em><svg viewBox="0 0 70 42" aria-hidden="true"><path d="M2 4 Q50 1 53 34 M43 26 L53 35 L62 24" /></svg></div>
        </main>
        <footer className="site-footer">
          <span className="footer-label">UM ESPAÇO PARA O QUE VEM A SEGUIR</span>
          <div className="footer-disciplines"><span><span className="discipline-dot peach" />Tecnologia</span><span><span className="discipline-dot blue" />Inovação</span><span><span className="discipline-dot sage" />Criatividade</span></div>
          <span className="footer-edition">EXPERIMENTO Nº 001 <MoveUpRight size={13} /></span>
        </footer>
      </div>
      <aside className={`playground ${panelOpen ? 'is-open' : ''}`} aria-label="Controles do playground">
        <div className="panel-heading">
          <Button variant="ghost" className="panel-toggle" aria-expanded={panelOpen} aria-controls="playground-settings" onClick={() => setPanelOpen(!panelOpen)}><SlidersHorizontal size={15} /> Playground <span className="panel-live" /></Button>
          {panelOpen && <Button variant="ghost" size="icon" aria-label="Recolher playground" title="Recolher playground" onClick={() => setPanelOpen(false)}><Minus /></Button>}
        </div>
        {panelOpen && <div id="playground-settings" className="panel-body">
          <div className="control"><label id="viscosity-label">Viscosidade <span>{settings.viscosity > 100 ? 'Gel · ' : ''}{settings.viscosity}%</span></label><Slider aria-labelledby="viscosity-label" min={80} max={200} step={1} value={[settings.viscosity]} onValueChange={([value]) => { if (value !== undefined) setSettings(s => ({ ...s, viscosity: value })); }} /></div>
          <div className="control"><label id="force-label">Força do cursor <span>{settings.force}%</span></label><Slider aria-labelledby="force-label" min={10} max={100} step={1} value={[settings.force]} onValueChange={([value]) => { if (value !== undefined) setSettings(s => ({ ...s, force: value })); }} /></div>
          <div className="control"><label id="connection-label">Raio de conexão <span>{settings.connection} px</span></label><Slider aria-labelledby="connection-label" min={100} max={350} step={10} value={[settings.connection]} onValueChange={([value]) => { if (value !== undefined) setSettings(s => ({ ...s, connection: value })); }} /></div>
          <div className="control"><label id="density-label">Ícones por m² <span>{settings.density}%</span></label><Slider aria-labelledby="density-label" min={0} max={200} step={5} value={[settings.density]} onValueChange={([value]) => { if (value !== undefined) setSettings(s => ({ ...s, density: value })); }} /></div>
          <div className="control"><label id="stroke-label">Peso do traço <span>{settings.strokeWeight}%</span></label><Slider aria-labelledby="stroke-label" min={100} max={250} step={10} value={[settings.strokeWeight]} onValueChange={([value]) => { if (value !== undefined) setSettings(s => ({ ...s, strokeWeight: value })); }} /></div>
          <div className="pattern-control"><label id="pattern-label">Padrão da malha</label><div role="group" aria-labelledby="pattern-label" className="pattern-options">
            <Button variant={settings.pattern === 'doodles' ? 'editorial' : 'ghost'} size="icon" aria-label="Padrão Desenhos" aria-pressed={settings.pattern === 'doodles'} title="Desenhos" onClick={() => setSettings(s => ({ ...s, pattern: 'doodles' }))}><Sparkles size={17} /></Button>
            <Button variant={settings.pattern === 'circuits' ? 'editorial' : 'ghost'} size="icon" aria-label="Padrão Circuitos" aria-pressed={settings.pattern === 'circuits'} title="Circuitos" onClick={() => setSettings(s => ({ ...s, pattern: 'circuits' }))}><CircuitBoard size={17} /></Button>
            <Button variant={settings.pattern === 'honeycomb' ? 'editorial' : 'ghost'} size="icon" aria-label="Padrão Colmeia" aria-pressed={settings.pattern === 'honeycomb'} title="Colmeia" onClick={() => setSettings(s => ({ ...s, pattern: 'honeycomb' }))}><Hexagon size={17} /></Button>
          </div></div>
          <div className="theme-row"><label htmlFor="blueprint"><span>{settings.dark ? <Moon size={14} /> : <Sun size={14} />}{settings.dark ? 'Blueprint' : 'Papel creme'}</span></label><Switch id="blueprint" aria-label="Alternar tema blueprint" checked={settings.dark} onCheckedChange={dark => setSettings(s => ({ ...s, dark }))} /></div>
          <div className="panel-actions"><Button variant="editorial" className="pulse-button" onClick={energy}><Zap size={14} />{pulsing ? 'Energia em movimento' : 'Pulso de energia'}</Button><Button variant="ghost" size="icon" aria-label="Restaurar ajustes" title="Restaurar ajustes" onClick={() => setSettings(INITIAL)}><RotateCcw size={14} /></Button></div>
        </div>}
      </aside>
      <Dialog open={aboutOpen} onOpenChange={setAboutOpen}><DialogContent className="concept-dialog"><DialogHeader><div className="concept-symbol"><Sparkles /></div><DialogTitle>O futuro não nasce em linha reta.</DialogTitle><DialogDescription>Nasce no encontro entre ideias.</DialogDescription></DialogHeader><p>Fluid Studio é um laboratório de possibilidades. Um encontro entre a precisão digital e a imperfeição bonita do traço humano.</p><p>Aqui, tecnologia, ciência e design não vivem em caixas separadas. Fazem parte de uma mesma rede: viva, curiosa e em constante transformação.</p><Button variant="editorial" onClick={() => { setAboutOpen(false); setPanelOpen(true); }}>Entrar no playground <ArrowUpRight /></Button></DialogContent></Dialog>
    </div>
  );
}
