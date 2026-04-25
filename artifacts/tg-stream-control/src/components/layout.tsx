import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, Radio, Music, Activity, Settings, User, Plus } from "lucide-react";
import { useGetMe } from "@workspace/api-client-react";

export default function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useGetMe();

  const navItems = [
    { href: "/", icon: Home, label: "Dashboard" },
    { href: "/streams", icon: Radio, label: "Streams" },
    { href: "/audio", icon: Music, label: "Audio" },
    { href: "/activity", icon: Activity, label: "Activity" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="flex h-screen w-full flex-col md:flex-row bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card">
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary flex items-center gap-2">
            <Radio className="w-6 h-6" /> Aether
          </h1>
          <Link href="/account" className="flex items-center gap-2 hover:opacity-80">
            {user?.photoUrl ? (
              <img src={user.photoUrl} alt="Avatar" className="w-8 h-8 rounded-full" />
            ) : (
              <User className="w-6 h-6 text-muted-foreground" />
            )}
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4">
          <Link
            href="/streams/new"
            className="flex items-center justify-center gap-2 w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Stream
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 relative">
        <div className="md:hidden p-4 flex items-center justify-between border-b border-border bg-card sticky top-0 z-10">
          <h1 className="text-lg font-bold text-primary flex items-center gap-2">
            <Radio className="w-5 h-5" /> Aether
          </h1>
          <Link href="/account">
            {user?.photoUrl ? (
              <img src={user.photoUrl} alt="Avatar" className="w-8 h-8 rounded-full" />
            ) : (
              <User className="w-6 h-6 text-muted-foreground" />
            )}
          </Link>
        </div>
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around px-2 pb-safe pt-2 z-50">
        {navItems.slice(0, 2).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center p-2 min-w-[64px] ${
              location === item.href ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] mt-1 font-medium">{item.label}</span>
          </Link>
        ))}
        
        {/* FAB */}
        <div className="relative -top-6">
          <Link
            href="/streams/new"
            className="flex items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:scale-105 transition-transform"
          >
            <Plus className="w-8 h-8" />
          </Link>
        </div>

        {navItems.slice(2, 4).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center p-2 min-w-[64px] ${
              location === item.href ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] mt-1 font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
