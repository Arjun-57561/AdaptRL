"use client"

import { LayoutDashboard, Bot, Activity, BarChart3, Network, FileText } from "lucide-react"
import { motion } from "framer-motion"

interface SidebarProps {
  route: string
}

function NavLink({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string; active: boolean }) {
  return (
    <a href={href} className={`nav-link ${active ? "active" : ""}`} style={{ position: "relative" }}>
      {active && (
        <motion.div
          layoutId="activeNav"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 12,
            background: "rgba(0,212,255,0.08)",
            borderLeft: "3px solid var(--accent-cyan)",
            zIndex: -1,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
      {icon}
      <span>{label}</span>
    </a>
  )
}

export default function Sidebar({ route }: SidebarProps) {
  return (
    <aside className="sidebar">
      <motion.div
        style={{
          fontWeight: 800,
          fontSize: 24,
          marginBottom: 20,
          background: "linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))",
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          textShadow: "0 0 20px rgba(0,212,255,0.3)",
        }}
        animate={{ opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        AdaptRL
      </motion.div>
      <nav>
        <NavLink href="#dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard" active={route === "dashboard"} />
        <NavLink href="#agent" icon={<Bot size={18} />} label="RL Agent" active={route === "agent"} />
        <NavLink href="#biometrics" icon={<Activity size={18} />} label="Biometrics" active={route === "biometrics"} />
        <NavLink href="#compare" icon={<BarChart3 size={18} />} label="Algorithm Compare" active={route === "compare"} />
        <NavLink href="#mdp" icon={<Network size={18} />} label="MDP Explorer" active={route === "mdp"} />
        <NavLink href="#report" icon={<FileText size={18} />} label="Report" active={route === "report"} />
      </nav>
    </aside>
  )
}
