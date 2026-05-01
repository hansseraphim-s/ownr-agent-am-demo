'use client'

import { useState } from 'react'
import Link from 'next/link'

// ─── TYPES ────────────────────────────────────────────────────────────────────

type AgentColor = 'primary' | 'teal' | 'red' | 'yellow'

interface Agent {
  id: string
  name: string
  role: string
  icon: string
  category: string
  status: 'active' | 'available' | 'beta'
  accounts: number
  description: string
  triggers: string[]
  capabilities: string[]
  tools: string[]
  color: AgentColor
  emailsThisMonth?: number
  escalationsHandled?: number
}

// ─── DESIGN TOKENS (matching index.html) ─────────────────────────────────────

const T = {
  navy:       '#071528',
  navy2:      '#0C1F3F',
  navy3:      '#112547',
  navyBorder: '#1A3358',
  primary:    '#A3D977',
  primaryDk:  '#72B84A',
  primaryGlow:'rgba(163,217,119,0.15)',
  teal:       '#2EC4B6',
  tealGlow:   'rgba(46,196,182,0.12)',
  white:      '#F8FFF5',
  gray200:    '#BDD4B6',
  gray400:    '#4A6B43',
}

const COLOR_MAP: Record<AgentColor, { accent: string; glow: string; border: string; bg: string }> = {
  primary: { accent: T.primary,  glow: T.primaryGlow,             border: 'rgba(163,217,119,0.35)', bg: 'rgba(163,217,119,0.07)' },
  teal:    { accent: T.teal,     glow: T.tealGlow,                border: 'rgba(46,196,182,0.35)',  bg: 'rgba(46,196,182,0.07)'  },
  red:     { accent: '#ff6b6b',  glow: 'rgba(255,107,107,0.12)',  border: 'rgba(255,107,107,0.35)', bg: 'rgba(255,107,107,0.06)' },
  yellow:  { accent: '#f5c518',  glow: 'rgba(245,197,24,0.12)',   border: 'rgba(245,197,24,0.35)',  bg: 'rgba(245,197,24,0.06)'  },
}

const STATUS_CFG = {
  active:    { label: 'Active',    dot: T.primary, bg: 'rgba(163,217,119,0.1)', border: 'rgba(163,217,119,0.28)', color: T.primary },
  available: { label: 'Available', dot: T.gray200, bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.1)', color: 'rgba(248,255,245,0.5)' },
  beta:      { label: 'Beta',      dot: T.teal,    bg: 'rgba(46,196,182,0.1)',  border: 'rgba(46,196,182,0.28)', color: T.teal },
}

// ─── AGENT DATA ───────────────────────────────────────────────────────────────

const AGENTS: Agent[] = [
  {
    id: 'alex',
    name: 'Alex Chen',
    role: 'Account Manager',
    icon: '🤖',
    category: 'Core',
    status: 'active',
    accounts: 487,
    emailsThisMonth: 214,
    escalationsHandled: 7,
    description: 'The primary AI agent for the low-ACV segment (<$50K ACV). Manages the full account lifecycle via email — tracking signals, triggering actions, maintaining context, and escalating when human judgment is needed.',
    triggers: [
      'Always-on across all accounts under $50K ACV',
      'Orchestrates output from all other agents',
      'Responds to every inbound from managed accounts',
      'Enforces frequency caps (max 2 outbound / month)',
    ],
    capabilities: [
      'First-person email authoring as Alex Chen',
      'Account-specific personalization from CRM + Snowflake data',
      'Confidence self-scoring before queuing any draft',
      'Full escalation routing and handoff protocol',
      '9-day contact window enforcement',
    ],
    tools: ['Gong Engage', 'Salesforce', 'Calendly', 'Microsoft Teams', 'Snowflake'],
    color: 'primary',
  },
  {
    id: 'health',
    name: 'Health Recovery',
    role: 'Churn Prevention',
    icon: '💚',
    category: 'Risk',
    status: 'active',
    accounts: 34,
    emailsThisMonth: 28,
    escalationsHandled: 3,
    description: 'Monitors account health scores and login frequency continuously. When a critical threshold is crossed, drafts an empathetic outreach and offers a 20-minute call. Escalates if two follow-ups go unanswered within 60 days of renewal.',
    triggers: [
      'Health score drops below 40',
      'Logins drop >40% month-over-month',
      'No reply after 2 follow-ups + renewal within 60 days → escalate',
    ],
    capabilities: [
      'Continuous health score monitoring via Snowflake',
      'Empathetic (not alarmed) email tone',
      'Calendly booking link insertion',
      'Two-email follow-up sequence before escalation',
    ],
    tools: ['Snowflake', 'Salesforce', 'Gong Engage', 'Calendly'],
    color: 'red',
  },
  {
    id: 'renewal',
    name: 'Renewal Agent',
    role: 'Revenue Retention',
    icon: '🔄',
    category: 'Renewal',
    status: 'active',
    accounts: 61,
    emailsThisMonth: 43,
    escalationsHandled: 5,
    description: 'Tracks every contract renewal date and runs a 3-phase outreach sequence at 120, 90, and 60 days. At 60 days with no response, stands down completely and hands off to the human AE.',
    triggers: [
      '120 days to renewal — value summary email (YTD usage data)',
      '90 days to renewal — renewal prep email + AE flag in Salesforce',
      '60 days, no response — full escalation, agent stands down',
    ],
    capabilities: [
      '3-phase renewal sequencing',
      'Auto-generated YTD usage summary from Snowflake',
      'AE flagging and Salesforce task creation at 90 days',
      'Full handoff protocol at 60-day no-response',
    ],
    tools: ['Salesforce', 'Snowflake', 'Gong Engage', 'Microsoft Teams'],
    color: 'teal',
  },
  {
    id: 'expansion',
    name: 'Expansion Signal',
    role: 'Revenue Growth',
    icon: '📈',
    category: 'Growth',
    status: 'active',
    accounts: 12,
    emailsThisMonth: 9,
    escalationsHandled: 0,
    description: 'Identifies accounts hitting tier limits or in the top 10% of usage. Drafts a personalized expansion email referencing the specific usage signal. Never discusses pricing — routes to AE for that conversation.',
    triggers: [
      'Account consistently hitting API call / seat / usage tier limits',
      'Usage in top 10% of accounts at same tier',
      'Consistent month-over-month growth signal over 3+ months',
    ],
    capabilities: [
      'Real-time tier limit monitoring',
      'Usage-referenced expansion email drafting',
      'AE Salesforce flag for commercial follow-through',
      'No pricing commitments — discovery only',
    ],
    tools: ['Snowflake', 'Salesforce', 'Gong Engage'],
    color: 'primary',
  },
  {
    id: 'inbound',
    name: 'Inbound Email',
    role: 'Response & Routing',
    icon: '📨',
    category: 'Communication',
    status: 'active',
    accounts: 487,
    emailsThisMonth: 67,
    escalationsHandled: 4,
    description: 'Classifies all inbound customer emails within 5 minutes of receipt. Routes informational queries to a draft response, pricing questions to an AE, and any high-frustration signal straight to immediate escalation — no autonomous response.',
    triggers: [
      'Any customer email arrives in the shared AM inbox',
      'Within 9-day contact window (inbound resets the window)',
    ],
    capabilities: [
      'Intent classification: informational / pricing / complaint / meeting request',
      'Sentiment analysis for frustration detection',
      'Automated response drafting for informational queries',
      'AE redirect and Calendly booking for pricing queries',
      'Immediate escalation for complaints — zero autonomous response',
    ],
    tools: ['Gong Engage', 'Salesforce', 'Microsoft Teams', 'Calendly'],
    color: 'teal',
  },
  {
    id: 'event',
    name: 'Event & Webinar',
    role: 'Engagement',
    icon: '🎙️',
    category: 'Marketing',
    status: 'active',
    accounts: 487,
    emailsThisMonth: 38,
    escalationsHandled: 0,
    description: 'Matches every published event to the accounts most likely to benefit. Sends personalized invitations — never blasts. Follows up with 2-week and 3-day reminders, and a post-event recording link for attendees.',
    triggers: [
      'New event or webinar published by marketing',
      '2 weeks before event — for matched accounts',
      '3 days before event — reminder for registered accounts',
      'Post-event — recording follow-up to attendees',
    ],
    capabilities: [
      'Event topic ↔ account industry/tier matching',
      'Personalized invitations referencing account-specific relevance',
      'Multi-touch reminder sequencing',
      'Post-event recording distribution',
      '30-day content frequency cap enforcement',
    ],
    tools: ['Gong Engage', 'Salesforce'],
    color: 'primary',
  },
  {
    id: 'content',
    name: 'Content Distribution',
    role: 'Nurture',
    icon: '📄',
    category: 'Marketing',
    status: 'active',
    accounts: 487,
    emailsThisMonth: 52,
    escalationsHandled: 0,
    description: 'Scores every new marketing asset against each account\'s profile — industry, tier, use case. Delivers to qualifying accounts with a single sentence explaining why it\'s relevant to them specifically. Enforces a 30-day per-account content cap.',
    triggers: [
      'New whitepaper, benchmark report, or case study published by marketing',
      'Asset relevance score meets threshold for account profile',
    ],
    capabilities: [
      'Relevance scoring against industry + tier + product use case',
      'One-line personalization per account',
      '30-day per-account content frequency cap',
      'No blast sends — every delivery is individually justified',
    ],
    tools: ['Gong Engage', 'Salesforce'],
    color: 'teal',
  },
  {
    id: 'qbr',
    name: 'Quarterly Check-In',
    role: 'Relationship',
    icon: '📊',
    category: 'Engagement',
    status: 'active',
    accounts: 89,
    emailsThisMonth: 31,
    escalationsHandled: 2,
    description: 'Detects accounts that have gone 90 days without a meaningful engagement (reply, meeting, or event attendance). Sends a brief QBR-lite email referencing YTD usage data and offers a 30-minute value review. Escalates instead of emailing if health is critical.',
    triggers: [
      '90 days since last meaningful engagement (reply / meeting / event)',
      'Skipped entirely if account health is critical — escalates instead',
    ],
    capabilities: [
      'Engagement gap detection across all interaction types',
      'Auto-generated YTD usage summary from Snowflake',
      '30-minute value review offer via Calendly',
      'Escalates critical-health accounts rather than emailing',
    ],
    tools: ['Salesforce', 'Snowflake', 'Gong Engage', 'Calendly'],
    color: 'primary',
  },
  {
    id: 'escalation',
    name: 'Escalation Agent',
    role: 'Human Handoff',
    icon: '🚨',
    category: 'Risk',
    status: 'active',
    accounts: 487,
    emailsThisMonth: 0,
    escalationsHandled: 9,
    description: 'Always-on escalation layer running across all accounts. Immediately pauses all outreach and alerts the human oversight team via Teams when a critical condition is detected. Never drafts emails in escalation scenarios — pure handoff.',
    triggers: [
      'Primary contact / champion departure',
      'High-frustration or angry inbound email',
      'Customer directly asks if they\'re speaking with an AI',
      'Primary contact email bounces or is undeliverable',
      '60 days to renewal with no response to any prior outreach',
      'Email mentioning legal, contract dispute, or compliance issue',
      'Customer references unresolved support tickets or product outage',
    ],
    capabilities: [
      'Instant outreach pause across all channels',
      'Structured Teams alert with full account context',
      'Salesforce task creation for human owner',
      'Waits for human resolution before any outreach resumes',
      'Zero autonomous action in escalation state',
    ],
    tools: ['Microsoft Teams', 'Salesforce', 'Gong Engage'],
    color: 'red',
  },
  {
    id: 'crm',
    name: 'CRM Sync',
    role: 'Data Integrity',
    icon: '🔗',
    category: 'Operations',
    status: 'active',
    accounts: 487,
    emailsThisMonth: 0,
    escalationsHandled: 0,
    description: 'Logs every agent action — emails sent or queued, meetings booked, escalations raised, inbound emails classified — back to Salesforce in real time. Ensures the CRM is always the source of truth with zero manual data entry.',
    triggers: [
      'After every email sent or queued for review',
      'After every meeting booked via Calendly',
      'After every escalation raised',
      'After every inbound email received and classified',
      'After every health score update from Snowflake',
    ],
    capabilities: [
      'Real-time activity logging to Salesforce',
      'Email outcome tracking (sent / opened / replied)',
      'Meeting record creation with attendees and outcome',
      'Escalation case creation and ownership assignment',
      'Full health score history per account',
    ],
    tools: ['Salesforce'],
    color: 'teal',
  },
]

const CATEGORIES = ['All', 'Core', 'Risk', 'Renewal', 'Growth', 'Communication', 'Marketing', 'Engagement', 'Operations']

// ─── ICON SVG ─────────────────────────────────────────────────────────────────

function AgentIconBg({ color, icon }: { color: AgentColor; icon: string }) {
  const c = COLOR_MAP[color]
  return (
    <div style={{
      width: 52, height: 52, borderRadius: 14,
      background: c.bg, border: `1.5px solid ${c.border}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 24, flexShrink: 0,
    }}>{icon}</div>
  )
}

// ─── AGENT CARD ───────────────────────────────────────────────────────────────

function AgentCard({ agent, selected, onClick }: { agent: Agent; selected: boolean; onClick: () => void }) {
  const c = COLOR_MAP[agent.color]
  const s = STATUS_CFG[agent.status]
  return (
    <div
      onClick={onClick}
      style={{
        background: selected ? T.navy2 : T.navy3,
        border: `1px solid ${selected ? c.border : T.navyBorder}`,
        borderRadius: 12,
        padding: '1.375rem 1.25rem',
        cursor: 'pointer',
        transition: 'border-color 0.18s, transform 0.18s, box-shadow 0.18s',
        boxShadow: selected ? `0 0 0 1px ${c.border}, 0 8px 32px ${c.glow}` : 'none',
        transform: selected ? 'translateY(-2px)' : 'none',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        if (!selected) {
          (e.currentTarget as HTMLDivElement).style.borderColor = c.border
          ;(e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
          ;(e.currentTarget as HTMLDivElement).style.boxShadow = `0 8px 28px ${c.glow}`
        }
      }}
      onMouseLeave={e => {
        if (!selected) {
          (e.currentTarget as HTMLDivElement).style.borderColor = T.navyBorder
          ;(e.currentTarget as HTMLDivElement).style.transform = 'none'
          ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
        }
      }}
    >
      {/* Subtle glow corner */}
      <div style={{
        position: 'absolute', top: -40, right: -40,
        width: 120, height: 120,
        background: `radial-gradient(circle, ${c.glow} 0%, transparent 70%)`,
        pointerEvents: 'none',
      }} />

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <AgentIconBg color={agent.color} icon={agent.icon} />
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '0.25rem 0.625rem', borderRadius: 999,
          background: s.bg, border: `1px solid ${s.border}`,
          fontSize: 11, fontWeight: 600, color: s.color,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: s.dot, display: 'inline-block', flexShrink: 0 }} />
          {s.label}
        </div>
      </div>

      {/* Name + role */}
      <div style={{ marginBottom: '0.5rem' }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: T.white, marginBottom: 2 }}>{agent.name}</div>
        <div style={{ fontSize: 11, color: c.accent, fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{agent.role}</div>
      </div>

      {/* Description */}
      <div style={{ fontSize: 12, color: 'rgba(248,255,245,0.5)', lineHeight: 1.6, marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {agent.description}
      </div>

      {/* Footer row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ fontSize: 11, color: 'rgba(248,255,245,0.35)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <circle cx="5" cy="5" r="4" stroke="currentColor" strokeWidth="1.2"/>
              <circle cx="5" cy="5" r="1.5" fill="currentColor"/>
            </svg>
            {agent.accounts.toLocaleString()} accounts
          </div>
        </div>
        <div style={{
          fontSize: 10, fontWeight: 600, color: c.accent,
          background: c.bg, border: `1px solid ${c.border}`,
          padding: '0.2rem 0.5rem', borderRadius: 4,
        }}>
          {agent.triggers.length} triggers
        </div>
      </div>
    </div>
  )
}

// ─── AGENT DETAIL PANEL ───────────────────────────────────────────────────────

function AgentDetail({ agent, deployed, onToggle }: { agent: Agent; deployed: boolean; onToggle: () => void }) {
  const c = COLOR_MAP[agent.color]
  const s = STATUS_CFG[agent.status]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

      {/* Header card */}
      <div style={{ background: T.navy2, border: `1px solid ${T.navyBorder}`, borderRadius: 12, padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: '1rem' }}>
          <AgentIconBg color={agent.color} icon={agent.icon} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: T.white }}>{agent.name}</div>
            <div style={{ fontSize: 11, color: c.accent, fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 6 }}>{agent.role}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '0.2rem 0.6rem', borderRadius: 999, background: s.bg, border: `1px solid ${s.border}`, fontSize: 10, fontWeight: 600, color: s.color }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: s.dot, display: 'inline-block' }} />
                {s.label}
              </div>
              <div style={{ fontSize: 10, color: 'rgba(248,255,245,0.35)', padding: '0.2rem 0.5rem', borderRadius: 4, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                {agent.category}
              </div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12.5, color: 'rgba(248,255,245,0.55)', lineHeight: 1.65, marginBottom: '1.25rem' }}>
          {agent.description}
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: '1rem' }}>
          {[
            { label: 'Accounts', value: agent.accounts.toLocaleString() },
            { label: 'Emails / mo', value: agent.emailsThisMonth?.toLocaleString() ?? '—' },
            { label: 'Escalations', value: agent.escalationsHandled?.toLocaleString() ?? '—' },
          ].map(stat => (
            <div key={stat.label} style={{ background: T.navy3, border: `1px solid ${T.navyBorder}`, borderRadius: 8, padding: '0.625rem 0.75rem', textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: c.accent, lineHeight: 1 }}>{stat.value}</div>
              <div style={{ fontSize: 10, color: 'rgba(248,255,245,0.35)', marginTop: 3 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Deploy toggle */}
        <button
          onClick={onToggle}
          style={{
            width: '100%', padding: '0.625rem', borderRadius: 8, fontSize: 12, fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.18s', border: '1.5px solid',
            background: deployed ? c.bg : 'transparent',
            borderColor: deployed ? c.border : T.navyBorder,
            color: deployed ? c.accent : 'rgba(248,255,245,0.45)',
          }}
        >
          {deployed ? `✓ Deployed — click to suspend` : `Deploy agent`}
        </button>
      </div>

      {/* Triggers */}
      <div style={{ background: T.navy2, border: `1px solid ${T.navyBorder}`, borderRadius: 12, padding: '1rem' }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(248,255,245,0.35)', marginBottom: 10 }}>Trigger conditions</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {agent.triggers.map((tr, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, padding: '0.5rem 0', borderBottom: i < agent.triggers.length - 1 ? `1px solid ${T.navy3}` : 'none' }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, background: c.bg, border: `1px solid ${c.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                <svg width="7" height="7" viewBox="0 0 7 7" fill="none">
                  <path d="M1.5 3.5L3 5L5.5 2" stroke={c.accent} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span style={{ fontSize: 12, color: 'rgba(248,255,245,0.65)', lineHeight: 1.5 }}>{tr}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Capabilities */}
      <div style={{ background: T.navy2, border: `1px solid ${T.navyBorder}`, borderRadius: 12, padding: '1rem' }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(248,255,245,0.35)', marginBottom: 10 }}>Capabilities</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {agent.capabilities.map((cap, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, padding: '0.45rem 0', borderBottom: i < agent.capabilities.length - 1 ? `1px solid ${T.navy3}` : 'none' }}>
              <div style={{ width: 4, height: 4, borderRadius: '50%', background: c.accent, flexShrink: 0, marginTop: 6 }} />
              <span style={{ fontSize: 12, color: 'rgba(248,255,245,0.6)', lineHeight: 1.5 }}>{cap}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tools */}
      <div style={{ background: T.navy2, border: `1px solid ${T.navyBorder}`, borderRadius: 12, padding: '1rem' }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(248,255,245,0.35)', marginBottom: 10 }}>Integrations</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {agent.tools.map(tool => (
            <span key={tool} style={{ fontSize: 11, fontWeight: 500, color: 'rgba(248,255,245,0.65)', padding: '0.25rem 0.625rem', borderRadius: 6, background: T.navy3, border: `1px solid ${T.navyBorder}` }}>
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function AgentsPage() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedId, setSelectedId] = useState<string>('alex')
  const [deployed, setDeployed] = useState<Set<string>>(new Set(AGENTS.map(a => a.id)))

  const filtered = AGENTS.filter(a => activeCategory === 'All' || a.category === activeCategory)
  const selected = AGENTS.find(a => a.id === selectedId) ?? null

  const totalActive = deployed.size
  const totalAccounts = 487

  const toggleDeploy = (id: string) => {
    setDeployed(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div style={{ background: T.navy, minHeight: '100vh', color: T.white, fontFamily: "'Inter', system-ui, sans-serif", WebkitFontSmoothing: 'antialiased' }}>

      {/* ── NAV ── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 2rem',
        background: 'rgba(7,21,40,0.88)',
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${T.navyBorder}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* Logo */}
          <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', fontWeight: 800, fontSize: 16, color: T.white, letterSpacing: '-0.02em' }}>
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill={T.primary}/>
              <circle cx="16" cy="16" r="6" fill="none" stroke="#071528" strokeWidth="2"/>
              <circle cx="16" cy="16" r="2.5" fill="#071528"/>
              <circle cx="16" cy="7" r="2" fill="#071528"/>
              <circle cx="24.2" cy="11.5" r="2" fill="#071528"/>
              <circle cx="24.2" cy="20.5" r="2" fill="#071528"/>
              <circle cx="16" cy="25" r="2" fill="#071528"/>
              <circle cx="7.8" cy="20.5" r="2" fill="#071528"/>
              <circle cx="7.8" cy="11.5" r="2" fill="#071528"/>
            </svg>
            Ownr
          </a>
          <div style={{ width: 1, height: 20, background: T.navyBorder }} />
          <span style={{ fontSize: 13, color: 'rgba(248,255,245,0.45)', fontWeight: 500 }}>Agent Roster</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/dashboard" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '0.4rem 1rem', borderRadius: 8, fontSize: 13, fontWeight: 500,
            color: 'rgba(248,255,245,0.65)', border: `1.5px solid ${T.navyBorder}`,
            textDecoration: 'none', transition: 'all 0.18s',
          }}>
            ← Control Center
          </Link>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '0.4rem 0.875rem', borderRadius: 999, fontSize: 12, fontWeight: 600,
            color: T.primary, background: 'rgba(163,217,119,0.1)', border: '1px solid rgba(163,217,119,0.25)',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: T.primary, animation: 'pulse 1.6s ease-in-out infinite', display: 'inline-block' }} />
            {totalActive} agents active
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '2.5rem 2rem' }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ width: 18, height: 2, background: T.primary, borderRadius: 1 }} />
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: T.primary }}>Agent Roster</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.375rem)', fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.2, marginBottom: 12, color: T.white }}>
            Deployable Agents
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(248,255,245,0.45)', lineHeight: 1.6, maxWidth: 580 }}>
            Every agent below runs autonomously within defined guardrails. Configure triggers, review outputs, and deploy in minutes — no code required.
          </p>
        </div>

        {/* ── SUMMARY STATS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: '2rem' }}>
          {[
            { label: 'Total agents', value: AGENTS.length, color: T.white },
            { label: 'Active agents', value: totalActive, color: T.primary },
            { label: 'Accounts covered', value: totalAccounts.toLocaleString(), color: T.teal },
            { label: 'Triggers configured', value: AGENTS.reduce((n, a) => n + a.triggers.length, 0), color: T.white },
          ].map(stat => (
            <div key={stat.label} style={{ background: T.navy2, border: `1px solid ${T.navyBorder}`, borderRadius: 10, padding: '1rem 1.125rem' }}>
              <div style={{ fontSize: 11, color: 'rgba(248,255,245,0.35)', marginBottom: 8, fontWeight: 500 }}>{stat.label}</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: stat.color, letterSpacing: '-0.03em', lineHeight: 1 }}>{stat.value}</div>
            </div>
          ))}
        </div>

        {/* ── CATEGORY FILTER ── */}
        <div style={{ display: 'flex', gap: 6, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '0.375rem 0.875rem', borderRadius: 999, fontSize: 12, fontWeight: 500,
                cursor: 'pointer', transition: 'all 0.15s', border: '1px solid',
                background: activeCategory === cat ? T.primary : 'transparent',
                borderColor: activeCategory === cat ? T.primary : T.navyBorder,
                color: activeCategory === cat ? T.navy : 'rgba(248,255,245,0.5)',
              }}
            >
              {cat}
              {cat === 'All' ? '' : ` (${AGENTS.filter(a => a.category === cat).length})`}
            </button>
          ))}
        </div>

        {/* ── MAIN GRID + DETAIL ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16, alignItems: 'start' }}>

          {/* Agent cards grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {filtered.map(agent => (
              <AgentCard
                key={agent.id}
                agent={agent}
                selected={selectedId === agent.id}
                onClick={() => setSelectedId(agent.id)}
              />
            ))}
            {filtered.length === 0 && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: 'rgba(248,255,245,0.3)', fontSize: 13, border: `1px solid ${T.navyBorder}`, borderRadius: 12 }}>
                No agents in this category yet.
              </div>
            )}
          </div>

          {/* Detail panel */}
          <div style={{ position: 'sticky', top: 76 }}>
            {selected ? (
              <AgentDetail
                agent={selected}
                deployed={deployed.has(selected.id)}
                onToggle={() => toggleDeploy(selected.id)}
              />
            ) : (
              <div style={{ background: T.navy2, border: `1px solid ${T.navyBorder}`, borderRadius: 12, padding: '2.5rem', textAlign: 'center', color: 'rgba(248,255,245,0.3)', fontSize: 13 }}>
                Select an agent to view details and configure deployment
              </div>
            )}
          </div>
        </div>

        {/* ── FOOTER NOTE ── */}
        <div style={{ marginTop: '3rem', padding: '1.25rem 1.5rem', background: T.navy2, border: `1px solid ${T.navyBorder}`, borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ width: 20, height: 20, borderRadius: 6, background: 'rgba(163,217,119,0.1)', border: '1px solid rgba(163,217,119,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <circle cx="5" cy="5" r="4" stroke={T.primary} strokeWidth="1.2"/>
              <line x1="5" y1="4" x2="5" y2="7" stroke={T.primary} strokeWidth="1.2" strokeLinecap="round"/>
              <circle cx="5" cy="2.5" r="0.6" fill={T.primary}/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: T.primary, marginBottom: 3 }}>30-day human review period active</div>
            <div style={{ fontSize: 12, color: 'rgba(248,255,245,0.4)', lineHeight: 1.6 }}>
              All agent-drafted emails are queued for human approval before sending. Once you mark an agent as trusted, its high-confidence drafts (≥80%) can be auto-approved. Review queue is always available in the Control Center.
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  )
}
