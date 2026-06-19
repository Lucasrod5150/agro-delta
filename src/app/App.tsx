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

    if (data.session) {
      onLogin();
      return;
    }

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

// ─── Screen: Home (Dashboard) ─────────────────────────────────────────────────
function HomeScreen() {
  return (
    <div className="flex flex-col h-full overflow-y-auto bg-background pb-20">
      {/* Header */}
      <div
        className="px-5 pt-12 pb-8"
        style={{ background: "linear-gradient(160deg, #1B5E20 0%, #2E7D32 60%, #388E3C 100%)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-green-200 text-sm font-medium">Quinta-feira, 19 Jun</p>
            <h1 className="text-2xl font-extrabold text-white mt-0.5">Bom dia, Produtor 👨‍🌾</h1>
            <p className="text-green-200 text-xs mt-1">Veja as informações da sua lavoura</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <Bell size={18} className="text-white" />
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-4">
        {/* Clima */}
        <Card className="border-0 shadow-md overflow-hidden">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Clima Hoje</p>
              <p className="text-xs text-muted-foreground mt-0.5">Petrolina, PE</p>
            </div>
            <Badge color="blue">Parcialmente nublado</Badge>
          </div>
          <div className="flex items-end gap-4">
            <div>
              <span className="text-5xl font-extrabold text-foreground">31°</span>
              <span className="text-xl text-muted-foreground">C</span>
            </div>
            <div className="flex flex-col gap-1.5 mb-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Droplets size={13} className="text-blue-400" />
                <span className="font-medium text-foreground">67%</span> umidade
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CloudRain size={13} className="text-blue-500" />
                <span className="font-medium text-foreground">58%</span> chuva
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Wind size={13} className="text-gray-400" />
                <span className="font-medium text-foreground">12 km/h</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Cultura + Mercado */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-0 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center">
                <Sprout size={14} className="text-primary" />
              </div>
              <p className="text-xs font-semibold text-muted-foreground">Minha Cultura</p>
            </div>
            <p className="text-lg font-extrabold text-foreground">Tomate</p>
            <p className="text-xs text-muted-foreground mt-0.5">Área: <span className="font-semibold text-foreground">2,5 ha</span></p>
            <div className="mt-2">
              <Badge color="green">Em crescimento</Badge>
            </div>
          </Card>

          <Card className="border-0 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-orange-50 flex items-center justify-center">
                <TrendingUp size={14} className="text-orange-500" />
              </div>
              <p className="text-xs font-semibold text-muted-foreground">Mercado</p>
            </div>
            <p className="text-lg font-extrabold text-foreground">R$ 6,40</p>
            <p className="text-xs text-muted-foreground mt-0.5">por kg</p>
            <div className="mt-2 flex items-center gap-1">
              <ArrowUpRight size={13} className="text-green-600" />
              <span className="text-xs font-bold text-green-600">Alta 📈</span>
            </div>
          </Card>
        </div>

        {/* Recomendação */}
        <div
          className="rounded-2xl p-4 flex items-start gap-3"
          style={{ background: "linear-gradient(135deg, #1B5E20, #2E7D32)" }}
        >
          <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Zap size={16} className="text-yellow-300" />
          </div>
          <div>
            <p className="text-xs font-bold text-green-200 uppercase tracking-wider">Recomendação Inteligente</p>
            <p className="text-sm font-semibold text-white mt-1 leading-relaxed">
              Mercado favorável para venda nos próximos dias.
            </p>
          </div>
        </div>

        {/* Alertas */}
        <Card className="border-0 shadow-sm">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Alertas Ativos</p>
          <div className="space-y-2.5">
            {[
              { icon: CloudRain, text: "Risco de chuva forte", color: "text-blue-500", bg: "bg-blue-50" },
              { icon: TrendingUp, text: "Mercado em alta", color: "text-green-600", bg: "bg-green-50" },
              { icon: Droplets, text: "Boa umidade do solo", color: "text-teal-500", bg: "bg-teal-50" },
            ].map(({ icon: Icon, text, color, bg }) => (
              <div key={text} className="flex items-center gap-3">
                <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center`}>
                  <Icon size={14} className={color} />
                </div>
                <span className="text-sm font-medium text-foreground">{text}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Screen: Plantações ───────────────────────────────────────────────────────
const plantacoes = [
  { nome: "Tomate", area: "2,5 ha", data: "15 Abr 2025", situacao: "Em crescimento", color: "green" as const, progress: 65 },
  { nome: "Mandioca", area: "1,2 ha", data: "02 Mar 2025", situacao: "Maturação", color: "orange" as const, progress: 85 },
  { nome: "Milho", area: "3,0 ha", data: "10 Mai 2025", situacao: "Inicial", color: "blue" as const, progress: 20 },
  { nome: "Feijão-caupi", area: "0,8 ha", data: "28 Mai 2025", situacao: "Germinando", color: "green" as const, progress: 10 },
];

const situacaoColors: Record<string, string> = {
  green: "text-green-600 bg-green-50",
  orange: "text-orange-600 bg-orange-50",
  blue: "text-blue-600 bg-blue-50",
};

function PlantacoesScreen() {
  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto pb-24">
      {/* Header */}
      <div
        className="px-5 pt-12 pb-7"
        style={{ background: "linear-gradient(160deg, #1B5E20 0%, #2E7D32 100%)" }}
      >
        <h1 className="text-2xl font-extrabold text-white">Minhas Plantações</h1>
        <p className="text-green-200 text-sm mt-1">4 culturas cadastradas</p>
      </div>

      <div className="px-4 -mt-3 space-y-3">
        {plantacoes.map((p) => (
          <Card key={p.nome} className="border-0 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                  <Sprout size={18} className="text-primary" />
                </div>
                <div>
                  <p className="font-bold text-foreground text-base">{p.nome}</p>
                  <p className="text-xs text-muted-foreground">{p.area}</p>
                </div>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${situacaoColors[p.color]}`}>
                {p.situacao}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
              <div className="flex items-center gap-1">
                <Calendar size={11} />
                <span>Plantio: {p.data}</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin size={11} />
                <span>Petrolina, PE</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground font-medium">Desenvolvimento</span>
                <span className="font-bold text-primary">{p.progress}%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${p.progress}%` }}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* FAB */}
      <button
        className="absolute bottom-24 right-5 w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center active:scale-95 transition-transform"
        style={{ background: "linear-gradient(135deg, #2E7D32, #43A047)" }}
      >
        <Plus size={26} className="text-white" />
      </button>
    </div>
  );
}

// ─── Screen: Mercado ──────────────────────────────────────────────────────────
const cropKeys = ["tomate", "mandioca", "milho", "feijao"] as const;
type CropKey = (typeof cropKeys)[number];

const cropColors: Record<CropKey, string> = {
  tomate: "#E53935",
  mandioca: "#FB8C00",
  milho: "#FDD835",
  feijao: "#6D4C41",
};

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { value: number }[] }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-foreground text-background text-xs rounded-lg px-2.5 py-1.5 shadow-lg font-semibold">
        R$ {payload[0].value.toFixed(2)}
      </div>
    );
  }
  return null;
};

function MercadoScreen() {
  const [selected, setSelected] = useState<CropKey>("tomate");
  const crop = marketData[selected];
  const data = seriesData[selected];

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto pb-20">
      {/* Header */}
      <div
        className="px-5 pt-12 pb-7"
        style={{ background: "linear-gradient(160deg, #1B5E20 0%, #2E7D32 100%)" }}
      >
        <h1 className="text-2xl font-extrabold text-white">Mercado</h1>
        <p className="text-green-200 text-sm mt-1">Preços dos últimos 30 dias</p>
      </div>

      <div className="px-4 -mt-3 space-y-4">
        {/* Crop selector */}
        <div className="grid grid-cols-4 gap-2">
          {cropKeys.map((key) => {
            const c = marketData[key];
            const isActive = selected === key;
            return (
              <button
                key={key}
                onClick={() => setSelected(key)}
                className={`rounded-xl py-2 px-1 text-xs font-bold transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-card text-muted-foreground border border-border"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Price chart */}
        <Card className="border-0 shadow-md pt-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{crop.label}</p>
              <p className="text-3xl font-extrabold text-foreground mt-0.5">
                R$ {crop.current.toFixed(2)}
                <span className="text-sm font-medium text-muted-foreground">/{crop.unit}</span>
              </p>
            </div>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-xl ${
              crop.trend === "up" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
            }`}>
              {crop.trend === "up" ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              <span className="text-xs font-bold">{crop.change > 0 ? "+" : ""}{crop.change}%</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 9, fill: "#90A4AE" }}
                tickLine={false}
                axisLine={false}
                interval={6}
              />
              <YAxis tick={{ fontSize: 9, fill: "#90A4AE" }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="price"
                stroke={cropColors[selected]}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4, fill: cropColors[selected] }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* All crop cards */}
        <div className="grid grid-cols-2 gap-3">
          {cropKeys.map((key) => {
            const c = marketData[key];
            return (
              <button key={key} onClick={() => setSelected(key)}>
                <Card className={`border-0 text-left transition-all ${selected === key ? "ring-2 ring-primary shadow-md" : "shadow-sm"}`}>
                  <p className="text-xs font-semibold text-muted-foreground mb-1">{c.label}</p>
                  <p className="text-lg font-extrabold text-foreground">R$ {c.current.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">/{c.unit}</p>
                  <div className={`flex items-center gap-1 mt-2 ${c.trend === "up" ? "text-green-600" : "text-red-500"}`}>
                    {c.trend === "up" ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                    <span className="text-xs font-bold">{c.change > 0 ? "+" : ""}{c.change}%</span>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Screen: IA ───────────────────────────────────────────────────────────────
const iaMetrics = [
  { label: "Produção Estimada", value: "3,2 t", sub: "toneladas", progress: 72, color: "#2E7D32" },
  { label: "Confiança do Modelo", value: "72%", sub: "acurácia", progress: 72, color: "#43A047" },
  { label: "Risco Climático", value: "Baixo", sub: "próximos 15 dias", progress: 22, color: "#81C784" },
  { label: "Saúde da Lavoura", value: "Boa", sub: "índice geral", progress: 80, color: "#1B5E20" },
];

const weeklyForecast = [
  { day: "Seg", temp: 33, rain: 10 },
  { day: "Ter", temp: 31, rain: 40 },
  { day: "Qua", temp: 29, rain: 65 },
  { day: "Qui", temp: 30, rain: 58 },
  { day: "Sex", temp: 32, rain: 20 },
  { day: "Sáb", temp: 34, rain: 8 },
  { day: "Dom", temp: 33, rain: 12 },
];

function IAScreen() {
  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto pb-20">
      {/* Header */}
      <div
        className="px-5 pt-12 pb-8"
        style={{ background: "linear-gradient(160deg, #1B5E20 0%, #2E7D32 100%)" }}
      >
        <div className="flex items-center gap-2 mb-1">
          <Bot size={20} className="text-green-300" />
          <p className="text-green-300 text-xs font-bold uppercase tracking-widest">Inteligência Artificial</p>
        </div>
        <h1 className="text-2xl font-extrabold text-white">Previsões da Lavoura</h1>
        <p className="text-green-200 text-sm mt-1">Análise baseada em dados climáticos e históricos</p>
      </div>

      <div className="px-4 -mt-3 space-y-4">
        {/* Main recommendation */}
        <div
          className="rounded-2xl p-5"
          style={{ background: "linear-gradient(135deg, #1B5E20, #2E7D32)" }}
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 size={20} className="text-green-300" />
            </div>
            <div>
              <p className="text-green-300 text-xs font-bold uppercase tracking-wider mb-1">Recomendação</p>
              <p className="text-white font-semibold text-sm leading-relaxed">
                Condições favoráveis para uma boa colheita nas próximas semanas. Precipitação adequada prevista para quinta e quarta-feira.
              </p>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 gap-3">
          {iaMetrics.map((m) => (
            <Card key={m.label} className="border-0 shadow-sm">
              <p className="text-xs font-semibold text-muted-foreground mb-2 leading-tight">{m.label}</p>
              <p className="text-2xl font-extrabold text-foreground">{m.value}</p>
              <p className="text-xs text-muted-foreground mb-3">{m.sub}</p>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${m.progress}%`, background: m.color }}
                />
              </div>
            </Card>
          ))}
        </div>

        {/* 7-day forecast */}
        <Card className="border-0 shadow-sm">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4">Previsão 7 dias</p>
          <div className="flex gap-2 justify-between">
            {weeklyForecast.map((d) => (
              <div key={d.day} className="flex flex-col items-center gap-1.5">
                <span className="text-xs text-muted-foreground font-medium">{d.day}</span>
                <div className="relative w-7 h-7 flex items-center justify-center">
                  <CloudRain
                    size={22}
                    className={d.rain > 40 ? "text-blue-500" : d.rain > 20 ? "text-blue-300" : "text-gray-300"}
                  />
                </div>
                <span className="text-xs font-bold text-foreground">{d.temp}°</span>
                <span className={`text-[9px] font-semibold ${d.rain > 40 ? "text-blue-500" : "text-muted-foreground"}`}>
                  {d.rain}%
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Alert */}
        <div className="flex items-start gap-3 p-4 bg-orange-50 rounded-2xl border border-orange-100">
          <AlertTriangle size={18} className="text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-orange-700">Atenção: Chuva intensa</p>
            <p className="text-xs text-orange-600 mt-0.5">Prevista para quarta-feira (25 Jun). Considere adiar a aplicação de fertilizantes.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Screen: Perfil ───────────────────────────────────────────────────────────
const settingsItems = [
  { icon: Bell, label: "Notificações", sub: "Alertas e avisos ativos" },
  { icon: Wifi, label: "Modo econômico de dados", sub: "Reduzir uso de internet" },
  { icon: Settings, label: "Configurações", sub: "Conta e preferências" },
  { icon: HelpCircle, label: "Ajuda", sub: "Suporte e tutoriais" },
];

function PerfilScreen() {
  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto pb-20">
      {/* Hero */}
      <div
        className="flex flex-col items-center pt-14 pb-10 px-5"
        style={{ background: "linear-gradient(160deg, #1B5E20 0%, #2E7D32 100%)" }}
      >
        <div className="w-20 h-20 rounded-full border-4 border-white/30 overflow-hidden mb-3 bg-green-700 flex items-center justify-center shadow-lg">
          <User size={36} className="text-white/80" />
        </div>
        <h2 className="text-xl font-extrabold text-white">José Ferreira</h2>
        <div className="flex items-center gap-1.5 mt-1">
          <MapPin size={12} className="text-green-300" />
          <p className="text-green-200 text-sm">Petrolina, PE</p>
        </div>
        <div className="flex gap-6 mt-5">
          {[
            { label: "Culturas", value: "4" },
            { label: "Hectares", value: "7,5" },
            { label: "Alertas", value: "3" },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col items-center">
              <span className="text-2xl font-extrabold text-white">{value}</span>
              <span className="text-xs text-green-200 font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 mt-4 space-y-3">
        {/* Plan */}
        <div
          className="rounded-2xl p-4 flex items-center justify-between"
          style={{ background: "linear-gradient(135deg, #1B5E20, #2E7D32)" }}
        >
          <div>
            <p className="text-green-300 text-xs font-bold uppercase tracking-wider">Plano atual</p>
            <p className="text-white font-extrabold text-lg mt-0.5">Agro Delta Pro</p>
            <p className="text-green-200 text-xs">Renovação em 15 Jul 2025</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <Leaf size={18} className="text-accent" />
          </div>
        </div>

        {/* Settings */}
        <Card className="border-0 shadow-sm divide-y divide-border p-0 overflow-hidden">
          {settingsItems.map(({ icon: Icon, label, sub }) => (
            <button
              key={label}
              className="w-full flex items-center gap-3 p-4 hover:bg-secondary transition-colors text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                <Icon size={16} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>
          ))}
        </Card>

        <button className="w-full py-3.5 rounded-xl border border-red-200 text-red-500 font-semibold text-sm hover:bg-red-50 transition-all">
          Sair da conta
        </button>
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<Screen>("login");
  const [activeTab, setActiveTab] = useState<Screen>("home");

  const handleLogin = () => setScreen("home");

  const handleTabChange = (tab: Screen) => {
    setActiveTab(tab);
    setScreen(tab);
  };

  const renderScreen = () => {
    if (screen === "login") return <LoginScreen onLogin={handleLogin} />;
    switch (activeTab) {
      case "home": return <HomeScreen />;
      case "plantacoes": return <PlantacoesScreen />;
      case "mercado": return <MercadoScreen />;
      case "ia": return <IAScreen />;
      case "perfil": return <PerfilScreen />;
      default: return <HomeScreen />;
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "#1a1a2e", fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
    >
      {/* Phone frame */}
      <div
        className="relative overflow-hidden bg-background"
        style={{
          width: 390,
          height: 844,
          borderRadius: 44,
          boxShadow: "0 40px 100px rgba(0,0,0,0.7), 0 0 0 12px #111, 0 0 0 14px #2a2a2a",
        }}
      >
        {/* Status bar */}
        <div
          className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-8 text-white"
          style={{ height: 44, background: "transparent", pointerEvents: "none" }}
        >
          <span className="text-xs font-bold">9:41</span>
          <div className="w-28 h-6 bg-black rounded-full absolute left-1/2 -translate-x-1/2" />
          <div className="flex items-center gap-1">
            <div className="flex gap-0.5">
              {[3, 4, 5].map((h) => (
                <div key={h} className="w-0.5 bg-white rounded-sm" style={{ height: h }} />
              ))}
            </div>
            <Wifi size={10} />
            <div className="w-5 h-3 rounded-sm border border-white flex items-center px-0.5">
              <div className="h-1.5 bg-white rounded-sm w-3/4" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="absolute inset-0 overflow-hidden" style={{ top: 0 }}>
          {renderScreen()}
        </div>

        {/* Bottom Nav (only when not on login) */}
        {screen !== "login" && (
          <BottomNav active={activeTab} onChange={handleTabChange} />
        )}
      </div>
    </div>
  );
}
