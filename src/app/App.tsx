import { useState } from "react";
import {
  Home,
  Sprout,
  TrendingUp,
  Bot,
  User,
  Eye,
  EyeOff,
  CloudRain,
  Droplets,
  Wind,
  ChevronUp,
  ChevronDown,
  Plus,
  Bell,
  Settings,
  HelpCircle,
  Wifi,
  ArrowUpRight,
  ArrowDownRight,
  Leaf,
  BarChart2,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Calendar,
  ChevronRight,
  Zap,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { supabase } from "../lib/supabaseClient";

// ─── Types ────────────────────────────────────────────────────────────────────
type Screen = "login" | "home" | "plantacoes" | "mercado" | "ia" | "perfil";

// ─── Market data ─────────────────────────────────────────────────────────────
const generatePriceData = (base: number, volatility: number) =>
  Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    price: +(base + (Math.random() - 0.45) * volatility + i * 0.03).toFixed(2),
  }));

const marketData = {
  tomate: { label: "Tomate", base: 6.2, volatility: 1.2, unit: "kg", trend: "up" as const, current: 6.4, change: +4.8 },
  mandioca: { label: "Mandioca", base: 1.8, volatility: 0.4, unit: "kg", trend: "down" as const, current: 1.72, change: -2.1 },
  milho: { label: "Milho", base: 2.9, volatility: 0.6, unit: "kg", trend: "up" as const, current: 3.05, change: +2.9 },
  feijao: { label: "Feijão", base: 8.4, volatility: 1.0, unit: "kg", trend: "up" as const, current: 8.9, change: +5.2 },
};

const seriesData = {
  tomate: generatePriceData(6.2, 1.2),
  mandioca: generatePriceData(1.8, 0.4),
  milho: generatePriceData(2.9, 0.6),
  feijao: generatePriceData(8.4, 1.0),
};

// ─── Shared UI ────────────────────────────────────────────────────────────────
function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card rounded-2xl shadow-sm border border-border p-4 ${className}`}>
      {children}
    </div>
  );
}

function Badge({ children, color = "green" }: { children: React.ReactNode; color?: "green" | "orange" | "red" | "blue" }) {
  const colors = {
    green: "bg-secondary text-primary",
    orange: "bg-orange-50 text-orange-600",
    red: "bg-red-50 text-red-600",
    blue: "bg-blue-50 text-blue-600",
  };
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors[color]}`}>
      {children}
    </span>
  );
}

// ─── Bottom Navigation ────────────────────────────────────────────────────────
const navItems: { id: Screen; label: string; Icon: React.ElementType }[] = [
  { id: "home", label: "Início", Icon: Home },
  { id: "plantacoes", label: "Plantações", Icon: Sprout },
  { id: "mercado", label: "Mercado", Icon: TrendingUp },
  { id: "ia", label: "IA", Icon: Bot },
  { id: "perfil", label: "Perfil", Icon: User },
];

function BottomNav({ active, onChange }: { active: Screen; onChange: (s: Screen) => void }) {
  return (
    <nav className="absolute bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around px-2 py-2 z-50">
      {navItems.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all duration-200 ${
              isActive ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <Icon
              size={22}
              strokeWidth={isActive ? 2.5 : 1.8}
              className={isActive ? "text-primary" : "text-muted-foreground"}
            />
            <span className={`text-[10px] font-semibold ${isActive ? "text-primary" : "text-muted-foreground"}`}>
              {label}
            </span>
            {isActive && (
              <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary" />
            )}
          </button>
        );
      })}
    </nav>
  );
}

// ─── Screen: Login ────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError(null);
    setInfo(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      setError("E-mail ou senha inválidos.");
      return;
    }
    onLogin();
  }

  async function handleSignUp() {
    setError(null);
    setInfo(null);

    if (password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    // Se a confirmação por e-mail estiver desativada no Supabase, já vem uma sessão ativa
    if (data.session) {
      onLogin();
      return;
    }

    // Caso contrário, o Supabase exige confirmar o e-mail antes do primeiro login
    setInfo("Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar.");
    setMode("login");
  }

  function handleSubmit() {
    if (mode === "login") {
      handleLogin();
    } else {
      handleSignUp();
    }
  }

  return (
    <div className="flex flex-col h-full bg-card overflow-y-auto">
      {/* Hero */}
      <div
        className="flex flex-col items-center justify-center pt-16 pb-10 px-6"
        style={{ background: "linear-gradient(160deg, #1B5E20 0%, #2E7D32 55%, #388E3C 100%)" }}
      >
        {/* Logo */}
        <div className="w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-sm flex items-center justify-center mb-4 shadow-lg">
          <div className="relative">
            <Leaf size={32} className="text-accent" />
            <BarChart2 size={18} className="text-white absolute -bottom-1 -right-2" />
          </div>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Agro Delta</h1>
        <p className="text-green-200 text-sm mt-1 font-medium">Tecnologia para o campo</p>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 pt-8 pb-6 bg-card rounded-t-3xl -mt-6">
        <h2 className="text-xl font-bold text-foreground mb-1">
          {mode === "login" ? "Bem-vindo de volta" : "Criar conta gratuita"}
        </h2>
        <p className="text-muted-foreground text-sm mb-7">
          {mode === "login" ? "Acesse sua conta para continuar" : "Leva menos de 1 minuto"}
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
              E-mail
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com.br"
              className="w-full bg-input-background rounded-xl px-4 py-3.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
              Senha
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-input-background rounded-xl px-4 py-3.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all pr-12"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="text-right">
            <button className="text-sm text-primary font-semibold hover:underline">
              Esqueci minha senha
            </button>
          </div>

          {error && (
            <p className="text-sm text-red-600 font-medium -mt-1">{error}</p>
          )}
          {info && (
            <p className="text-sm text-primary font-medium -mt-1">{info}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 rounded-xl text-primary-foreground font-bold text-base transition-all active:scale-95 shadow-md disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #2E7D32, #43A047)" }}
          >
            {loading
              ? mode === "login" ? "Entrando..." : "Criando conta..."
              : mode === "login" ? "Entrar" : "Criar conta"}
          </button>

          <div className="flex items-center gap-3 my-2">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">ou</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <button
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError(null);
              setInfo(null);
            }}
            className="w-full py-3.5 rounded-xl border border-border text-foreground font-semibold text-sm hover:bg-secondary transition-all"
          >
            {mode === "login" ? "Criar conta gratuita" : "Já tenho uma conta"}
          </button>
        </div>
      </div>
    </div>
  );
}