'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

// ─── TYPES ───────────────────────────────────────────────────────────────────

type HealthStatus = 'critical' | 'at-risk' | 'watch' | 'healthy'
type EscalationSeverity = 'critical' | 'watch'
type ActivityType = 'sent' | 'booked' | 'queued' | 'escalated'

interface Account {
  id: number
  name: string
  contact: string
  contactEmail: string
  acv: number
  health: number
  status: HealthStatus
  renewal: string
  industry: string
  tier: string
  lastTouch: string
  logins: string
  loginTrend: 'up' | 'down' | 'stable'
  featureAdoption: number
  emailSubject?: string
  emailBody?: string
  gongSent: number
  gongOpen: number
  gongReply: number
}

interface QueueItem {
  id: number
  acctId: number
  acct: string
  contact: string
  type: string
  subject: string
  snippet: string
  time: string
  confidence: number
}

interface Escalation {
  id: number
  severity: EscalationSeverity
  title: string
  description: string
  time: string
  acct: string
  owner: string
  notified: boolean
  notifiedAt?: string
}

interface ActivityItem {
  id: number
  type: ActivityType
  text: string
  time: string
}

// ─── MOCK DATA ────────────────────────────────────────────────────────────────

const ACCOUNTS: Account[] = [
  {
    id: 1, name: 'Pinnacle Corp', contact: 'Sara Okafor', contactEmail: 'sara.okafor@pinnaclecorp.com',
    acv: 38000, health: 28, status: 'critical', renewal: 'Jun 2025', industry: 'Retail', tier: 'Starter',
    lastTouch: '31 days ago', logins: '2 this month', loginTrend: 'down', featureAdoption: 18,
    gongSent: 4, gongOpen: 25, gongReply: 0,
    emailSubject: 'We noticed you\'ve been less active — let\'s connect',
    emailBody: `Hi Sara,

I wanted to reach out personally — I noticed Pinnacle Corp's activity in the platform has dropped quite a bit over the past few weeks, and I want to make sure you're getting full value from your subscription.

I'd love to set up a quick 20-minute call to walk through any friction points and share a few workflows your peers in retail are using to save around 4 hours a week.

Would Thursday or Friday afternoon work for you? You can grab a time directly here: [Calendly link]

Looking forward to connecting.

Best,
Alex Chen
Account Manager`,
  },
  {
    id: 2, name: 'Fortis Solutions', contact: 'Marcus Webb', contactEmail: 'marcus.webb@fortissolutions.com',
    acv: 44000, health: 61, status: 'watch', renewal: 'Jul 2025', industry: 'Logistics', tier: 'Professional',
    lastTouch: '14 days ago', logins: '18 this month', loginTrend: 'stable', featureAdoption: 54,
    gongSent: 9, gongOpen: 44, gongReply: 11,
    emailSubject: 'Your renewal is coming up — let\'s talk value',
    emailBody: `Hi Marcus,

Your Fortis Solutions subscription renews in 90 days, and I wanted to get ahead of it with something more useful than a generic renewal notice.

Over the past year, your team has processed 14,200 transactions through the platform — that's roughly 340 hours of manual work saved based on your tier's automation rate. I've put together a quick summary I'd love to share.

I'm also curious whether your team's needs have grown since you signed — there are a couple of capabilities in our Professional+ tier that Fortis might genuinely benefit from.

Can we find 30 minutes in the next two weeks? [Calendly link]

Best,
Alex Chen
Account Manager`,
  },
  {
    id: 3, name: 'Nexbridge Inc', contact: 'Dana Reyes', contactEmail: 'dana.reyes@nexbridge.com',
    acv: 22000, health: 15, status: 'critical', renewal: 'May 2025', industry: 'Finance', tier: 'Starter',
    lastTouch: '45 days ago', logins: '0 this month', loginTrend: 'down', featureAdoption: 9,
    gongSent: 2, gongOpen: 0, gongReply: 0,
  },
  {
    id: 4, name: 'Clearview Ops', contact: 'Tom Hirsch', contactEmail: 'tom.hirsch@clearviewops.com',
    acv: 31000, health: 82, status: 'healthy', renewal: 'Sep 2025', industry: 'SaaS', tier: 'Professional',
    lastTouch: '6 days ago', logins: '34 this month', loginTrend: 'up', featureAdoption: 78,
    gongSent: 12, gongOpen: 67, gongReply: 25,
    emailSubject: 'Q2 Product Roadmap webinar — thought of Clearview specifically',
    emailBody: `Hi Tom,

We're hosting a live product roadmap session on April 22nd — I thought of Clearview specifically because we're announcing some major updates to the workflow automation suite that I know your team has been leaning on heavily.

It's 45 minutes with time for live Q&A at the end. Given how active your team has been with automation features, there's likely going to be something directly relevant to your roadmap.

Registration link below — hope to see you there.

Best,
Alex Chen
Account Manager`,
  },
  {
    id: 5, name: 'Radiant Health', contact: 'Priya Nair', contactEmail: 'priya.nair@radianthealth.com',
    acv: 17000, health: 74, status: 'healthy', renewal: 'Oct 2025', industry: 'Healthcare', tier: 'Starter',
    lastTouch: '9 days ago', logins: '22 this month', loginTrend: 'up', featureAdoption: 61,
    gongSent: 7, gongOpen: 57, gongReply: 14,
    emailSubject: 'Quick Q2 check-in from your account team',
    emailBody: `Hi Priya,

Just a quick note as we wrap up Q1 — the Radiant Health team has been really active on the platform lately and I wanted to make sure you're aware of a few new features that released last month that are directly relevant to your use case in care coordination.

Happy to do a 15-minute call or just send over a quick summary doc — whatever works best for you.

Alex Chen
Account Manager`,
  },
  {
    id: 6, name: 'Greystone Manufacturing', contact: 'Jake Mills', contactEmail: 'jake.mills@greystonemanuf.com',
    acv: 49000, health: 55, status: 'watch', renewal: 'Aug 2025', industry: 'Manufacturing', tier: 'Professional',
    lastTouch: '20 days ago', logins: '11 this month', loginTrend: 'stable', featureAdoption: 32,
    gongSent: 6, gongOpen: 33, gongReply: 0,
    emailSubject: 'Are you using the reporting suite? (most of your peers are)',
    emailBody: `Hi Jake,

I was reviewing the Greystone account and noticed your team hasn't yet activated the custom reporting suite — which is included in your Professional plan at no extra cost.

I mention it because 78% of manufacturing customers on your tier cite reporting as their highest-value feature within 6 months of turning it on. It connects directly to your ERP data and gives your ops team real-time visibility they'd otherwise have to build manually.

Worth a 20-minute walkthrough? I can show you what it looks like with your industry's data. [Calendly link]

Alex Chen
Account Manager`,
  },
  {
    id: 7, name: 'BlueStar Logistics', contact: 'Ann Park', contactEmail: 'ann.park@bluestarlog.com',
    acv: 28000, health: 69, status: 'watch', renewal: 'Nov 2025', industry: 'Logistics', tier: 'Starter',
    lastTouch: '11 days ago', logins: '16 this month', loginTrend: 'stable', featureAdoption: 47,
    gongSent: 8, gongOpen: 50, gongReply: 12,
    emailSubject: 'Sharing a benchmark report relevant to BlueStar',
    emailBody: `Hi Ann,

I came across our latest logistics industry benchmark report and immediately thought of BlueStar — specifically the section on route optimization and how teams your size are benchmarking against peers.

Attaching it here. Would love to hear if anything stands out.

Alex Chen
Account Manager`,
  },
  {
    id: 8, name: 'Summit Analytics', contact: 'Raj Patel', contactEmail: 'raj.patel@summitanalytics.com',
    acv: 42000, health: 88, status: 'healthy', renewal: 'Dec 2025', industry: 'SaaS', tier: 'Professional',
    lastTouch: '4 days ago', logins: '41 this month', loginTrend: 'up', featureAdoption: 85,
    gongSent: 14, gongOpen: 71, gongReply: 28,
    emailSubject: 'Expansion opportunity — your team is outgrowing Starter limits',
    emailBody: `Hi Raj,

I've been watching Summit's usage closely and you're consistently hitting the upper bounds of your current tier — particularly around API calls and user seats. You're actually in the top 5% of active accounts in your segment.

Given that trajectory, I wanted to flag a few things that unlock at the next tier before your renewal comes up in December — it might actually save you money if the timing works.

Can we find 20 minutes? [Calendly link]

Alex Chen
Account Manager`,
  },
]

const INITIAL_QUEUE: QueueItem[] = [
  { id: 1, acctId: 1, acct: 'Pinnacle Corp', contact: 'Sara Okafor', type: 'Health recovery', subject: 'We noticed you\'ve been less active — let\'s connect', snippet: 'I noticed Pinnacle Corp\'s activity in the platform has dropped...', time: '2 min ago', confidence: 91 },
  { id: 2, acctId: 2, acct: 'Fortis Solutions', contact: 'Marcus Webb', type: 'Renewal outreach', subject: 'Your renewal is coming up — let\'s talk value', snippet: 'Your Fortis Solutions subscription renews in 90 days...', time: '8 min ago', confidence: 87 },
  { id: 3, acctId: 4, acct: 'Clearview Ops', contact: 'Tom Hirsch', type: 'Event invite', subject: 'Q2 Product Roadmap webinar — thought of Clearview specifically', snippet: 'We\'re hosting a live product roadmap session on April 22nd...', time: '15 min ago', confidence: 94 },
  { id: 4, acctId: 5, acct: 'Radiant Health', contact: 'Priya Nair', type: 'Quarterly check-in', subject: 'Quick Q2 check-in from your account team', snippet: 'Just a quick note as we wrap up Q1...', time: '22 min ago', confidence: 89 },
  { id: 5, acctId: 6, acct: 'Greystone Manufacturing', contact: 'Jake Mills', type: 'Feature adoption', subject: 'Are you using the reporting suite?', snippet: 'I was reviewing the Greystone account and noticed...', time: '34 min ago', confidence: 85 },
  { id: 6, acctId: 8, acct: 'Summit Analytics', contact: 'Raj Patel', type: 'Expansion signal', subject: 'Expansion opportunity — your team is outgrowing Starter limits', snippet: 'I\'ve been watching Summit\'s usage closely and you\'re consistently...', time: '41 min ago', confidence: 93 },
]

const ESCALATIONS: Escalation[] = [
  { id: 1, severity: 'critical', title: 'Champion departure — Nexbridge Inc', description: 'Dana Reyes (primary contact, VP Finance) departed the company. No replacement contact on file. Account is 45 days past last touch with renewal in 5 weeks. Agent has paused all outreach pending human intervention.', time: '4 min ago', acct: 'Nexbridge Inc', owner: 'Jordan Kim', notified: false },
  { id: 2, severity: 'critical', title: 'Inbound complaint — Whitmore Group', description: 'Customer replied: "We\'ve had three support tickets open for 2 weeks. If this isn\'t resolved before renewal I won\'t be signing." Agent classified as high-frustration. Human response required before any renewal outreach resumes.', time: '18 min ago', acct: 'Whitmore Group', owner: 'Sarah Chen', notified: false },
  { id: 3, severity: 'watch', title: 'Renewal at risk — Fortis Solutions', description: 'Usage down 22% MoM while renewal is 90 days out. Agent has drafted renewal email (in review queue) but flagging for human awareness. AE involvement may accelerate close.', time: '1 hr ago', acct: 'Fortis Solutions', owner: 'Marcus Bell', notified: false },
]

const ACTIVITY: ActivityItem[] = [
  { id: 1, type: 'sent', text: 'Email sent → Clearview Ops (Tom Hirsch) · Webinar invite, Q2 Product Roadmap', time: '3 min ago' },
  { id: 2, type: 'escalated', text: 'Escalation raised → Nexbridge Inc · Champion departure detected, human handoff initiated', time: '4 min ago' },
  { id: 3, type: 'sent', text: 'Email sent → Radiant Health (Priya Nair) · Q1 quarterly check-in', time: '11 min ago' },
  { id: 4, type: 'booked', text: 'Meeting booked → Clearview Ops · 30-min product review with Alex Chen, Apr 17 @ 2pm', time: '19 min ago' },
  { id: 5, type: 'escalated', text: 'Escalation raised → Whitmore Group · High-frustration inbound email detected', time: '18 min ago' },
  { id: 6, type: 'queued', text: 'Draft queued → Fortis Solutions (Marcus Webb) · 90-day renewal outreach, awaiting review', time: '25 min ago' },
  { id: 7, type: 'sent', text: 'Email sent → BlueStar Logistics (Ann Park) · Industry benchmark report share', time: '38 min ago' },
  { id: 8, type: 'sent', text: 'Email sent → Summit Analytics (Raj Patel) · Expansion signal flagged, upgrade path offered', time: '44 min ago' },
  { id: 9, type: 'queued', text: 'Usage signal processed → Pinnacle Corp · Login frequency ↓60%, health score updated 41→28', time: '47 min ago' },
  { id: 10, type: 'sent', text: 'Email sent → Vertex Media (Chris Lo) · Webinar invite, Q2 Product Roadmap', time: '1 hr ago' },
  { id: 11, type: 'queued', text: 'Content match → 12 accounts flagged for Q2 Roadmap webinar based on tier + industry profile', time: '2 hr ago' },
  { id: 12, type: 'booked', text: 'Meeting booked → Greystone Manufacturing · 20-min reporting suite walkthrough, Apr 19 @ 10am', time: '2 hr ago' },
]

const SIMULATE_TRIGGERS = [
  { id: 'usage', icon: '📉', label: 'Usage drop detected', sub: 'Pinnacle Corp logins down 60%' },
  { id: 'renewal', icon: '📅', label: '90-day renewal window opened', sub: 'Fortis Solutions' },
  { id: 'inbound', icon: '📨', label: 'Inbound email received', sub: 'Customer asking about pricing' },
  { id: 'event', icon: '🎙', label: 'New webinar published', sub: 'Q2 Product Roadmap — April 22' },
  { id: 'churn', icon: '🚨', label: 'Churn risk: champion departed', sub: 'Nexbridge Inc' },
]

const SIMULATE_OUTPUTS: Record<string, { title: string; badge: string; badgeColor: string; steps: string[]; email?: { to: string; subject: string; body: string } }> = {
  usage: {
    title: 'Usage drop response', badge: 'Health recovery email', badgeColor: 'red',
    steps: [
      'Signal ingested from Snowflake — Pinnacle Corp logins: 2 (↓60% vs. prior 30 days)',
      'Health score recalculated: 41 → 28 (Critical threshold crossed)',
      'Trigger rule matched: health drop + renewal within 90 days',
      'CRM context loaded: Sara Okafor, last touch 31 days ago, 0 replies to last email',
      'Email drafted using health-recovery playbook (tone: empathetic, CTA: book call)',
      'Draft added to review queue — confidence: 91% — awaiting human approval',
    ],
    email: { to: 'Sara Okafor · Pinnacle Corp', subject: 'We noticed you\'ve been less active — let\'s connect', body: `Hi Sara,\n\nI wanted to reach out personally — I noticed Pinnacle Corp's activity in the platform has dropped quite a bit over the past few weeks, and I want to make sure you're getting full value.\n\nI'd love to set up a quick 20-minute call to walk through any friction points and share a few workflows your peers in retail are finding valuable.\n\nWould Thursday or Friday work? [Calendly link]\n\nBest,\nAlex Chen` },
  },
  renewal: {
    title: 'Renewal runway triggered', badge: 'Renewal outreach', badgeColor: 'yellow',
    steps: [
      'Contract date check: Fortis Solutions renews Jul 15 — 91 days remaining',
      'Renewal window rule matched: 90-day threshold crossed',
      'Usage data loaded from Snowflake: 18 logins/month, 14,200 transactions processed YTD',
      'ROI summary auto-generated: ~340 hrs saved based on automation rate',
      'Personalized renewal email drafted with value summary + expansion flag',
      'Draft queued for review · AE (Marcus Bell) flagged in Salesforce for awareness',
    ],
    email: { to: 'Marcus Webb · Fortis Solutions', subject: 'Your renewal is coming up — let\'s talk value', body: `Hi Marcus,\n\nYour Fortis Solutions subscription renews in 90 days. Over the past year your team has processed 14,200 transactions — roughly 340 hours of manual work saved.\n\nI'd love to connect before renewal to make sure we're set up for another strong year — and share a couple of things that may be worth considering.\n\n[Calendly link]\n\nBest,\nAlex Chen` },
  },
  inbound: {
    title: 'Inbound email classified', badge: 'Inbound response', badgeColor: 'blue',
    steps: [
      'Email received in Gong Engage shared inbox from Meridian Retail',
      'Intent classifier: Pricing inquiry (confidence: 93%) · Sentiment: Neutral/Curious',
      'Account context loaded from Salesforce — Meridian, $34K ACV, renewal in 6 months',
      'Response drafted: acknowledges question, redirects to pricing page, offers to book call',
      'Sensitive topic flag (pricing) → routed to human review before send',
      'Draft in review queue — estimated handle time for reviewer: 45 seconds',
    ],
    email: { to: 'Kathy Bloom · Meridian Retail', subject: 'Re: Quick question about pricing', body: `Hi Kathy,\n\nThanks for reaching out — happy to help with pricing questions.\n\nThe best starting point is our pricing page [link], but the right plan really depends on your team's specific workflow. There's often a tier that fits better than it appears at first glance.\n\nWould a quick 20-minute call help? I can pull up a few scenarios based on how similar retail teams are using the platform.\n\n[Calendly link]\n\nBest,\nAlex Chen` },
  },
  event: {
    title: 'Webinar invite matched', badge: 'Event promotion', badgeColor: 'green',
    steps: [
      'New event published: "Q2 Product Roadmap" — Apr 22, 45 min, live Q&A',
      'Audience matching run against 487 accounts: topic = workflow automation + new integrations',
      '12 accounts matched based on: Professional tier + SaaS/Finance/Logistics industry',
      'Personalized invitations drafted for each (referencing their specific use case)',
      'Frequency check: none of the 12 received an email in the past 9 days — clear to send',
      '12 drafts added to batch review queue — reviewer can bulk-approve in one click',
    ],
    email: { to: 'Tom Hirsch · Clearview Ops', subject: 'Q2 Product Roadmap webinar — thought of Clearview specifically', body: `Hi Tom,\n\nWe're hosting a live product roadmap session on April 22nd — I thought of Clearview specifically because we're announcing updates to the workflow automation suite that I know your team relies on heavily.\n\n45 minutes with live Q&A. Given your team's activity on automation features, there should be something directly relevant.\n\nRegistration: [link]\n\nHope to see you there.\nAlex Chen` },
  },
  churn: {
    title: 'Churn risk escalated', badge: 'Human escalation', badgeColor: 'red',
    steps: [
      'Signal: Dana Reyes (VP Finance, Nexbridge) departed — detected via contact monitoring',
      'No replacement contact found in Salesforce or enrichment data',
      'Rule matched: champion departure + renewal in 35 days + zero logins this month',
      'Agent paused ALL outbound to Nexbridge immediately — no automated contact until human resolves',
      'Escalation created: Critical priority · Reason: champion departure, no handoff contact',
      'Teams alert dispatched to account owner Jordan Kim · Task created in Salesforce · Agent awaiting instructions',
    ],
  },
}

// ─── UTILITY FUNCTIONS ────────────────────────────────────────────────────────

function healthColor(h: number) {
  if (h >= 70) return '#00e5a0'
  if (h >= 45) return '#f5c518'
  return '#ff4d4d'
}

function statusLabel(s: HealthStatus) {
  return { critical: 'Critical', 'at-risk': 'At risk', watch: 'Watch', healthy: 'Healthy' }[s]
}

function statusColors(s: HealthStatus) {
  if (s === 'healthy') return 'bg-emerald-950 text-emerald-400 border border-emerald-800'
  if (s === 'watch') return 'bg-yellow-950 text-yellow-400 border border-yellow-800'
  return 'bg-red-950 text-red-400 border border-red-800'
}

function activityDot(t: ActivityType) {
  return { sent: 'bg-emerald-400', booked: 'bg-sky-400', queued: 'bg-yellow-400', escalated: 'bg-red-400' }[t]
}

// ─── SUBCOMPONENTS ────────────────────────────────────────────────────────────

function Toast({ msg, onDone }: { msg: { title: string; sub: string } | null; onDone: () => void }) {
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(onDone, 3200)
    return () => clearTimeout(t)
  }, [msg, onDone])

  if (!msg) return null
  return (
    <div className="fixed bottom-5 right-5 z-50 toast-enter">
      <div className="rounded-xl border px-4 py-3 shadow-2xl max-w-xs" style={{ background: '#0d1117', borderColor: '#1e2d3d' }}>
        <div className="text-sm font-medium" style={{ color: '#e8eef4' }}>{msg.title}</div>
        <div className="text-xs mt-0.5" style={{ color: '#6b8399' }}>{msg.sub}</div>
      </div>
    </div>
  )
}

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────────────

export default function Dashboard() {
  const [tab, setTab] = useState<'accounts' | 'queue' | 'escalations' | 'activity' | 'simulate'>('accounts')
  const [selAcct, setSelAcct] = useState<number | null>(null)
  const [selQ, setSelQ] = useState<number | null>(null)
  const [queue, setQueue] = useState(INITIAL_QUEUE)
  const [escalations, setEscalations] = useState(ESCALATIONS)
  const [activity, setActivity] = useState(ACTIVITY)
  const [sentCount, setSentCount] = useState(23)
  const [toast, setToast] = useState<{ title: string; sub: string } | null>(null)
  const [simTrigger, setSimTrigger] = useState<string | null>(null)
  const [simApproved, setSimApproved] = useState(false)
  const [teamingIds, setTeamingIds] = useState<Set<number>>(new Set())
  const [banner, setBanner] = useState(true)

  const showToast = useCallback((title: string, sub: string) => setToast({ title, sub }), [])

  const approveQ = (id: number) => {
    setQueue(q => q.filter(x => x.id !== id))
    setSentCount(c => c + 1)
    setSelQ(null)
    const item = queue.find(x => x.id === id)
    if (item) {
      setActivity(a => [{ id: Date.now(), type: 'sent', text: `Email sent → ${item.acct} (${item.contact}) · ${item.type}`, time: 'Just now' }, ...a])
    }
    showToast('Email approved ✓', 'Dispatching via Gong Engage now')
  }

  const rejectQ = (id: number) => {
    setQueue(q => q.filter(x => x.id !== id))
    setSelQ(null)
    showToast('Draft rejected', 'Agent will revise and re-queue')
  }

  const notifyTeams = (id: number) => {
    setTeamingIds(s => new Set(s).add(id))
    const esc = escalations.find(e => e.id === id)
    setTimeout(() => {
      setEscalations(es => es.map(e => e.id === id ? { ...e, notified: true, notifiedAt: 'Just now' } : e))
      setTeamingIds(s => { const n = new Set(s); n.delete(id); return n })
      showToast('Teams alert sent ✓', `${esc?.owner ?? 'Owner'} notified · Task created in Salesforce`)
    }, 1500)
  }

  const acct = selAcct ? ACCOUNTS.find(a => a.id === selAcct) : null
  const qItem = selQ ? queue.find(q => q.id === selQ) : null
  const qAcct = qItem ? ACCOUNTS.find(a => a.id === qItem.acctId) : null
  const simOutput = simTrigger ? SIMULATE_OUTPUTS[simTrigger] : null

  const TABS = [
    { id: 'accounts', label: 'Accounts' },
    { id: 'queue', label: `Review queue`, count: queue.length },
    { id: 'escalations', label: 'Escalations', count: escalations.filter(e => !e.notified).length },
    { id: 'activity', label: 'Activity log' },
    { id: 'simulate', label: '▶ Simulate' },
  ] as const

  return (
    <div className="min-h-screen" style={{ background: '#080c10', color: '#e8eef4' }}>

      {/* Demo Banner */}
      {banner && (
        <div className="flex items-center justify-between px-6 py-2 text-xs" style={{ background: '#1a1400', borderBottom: '1px solid #3d2e00', color: '#f5c518' }}>
          <span>⚡ Demo mode · Mock data · All actions simulated · No real emails sent</span>
          <button onClick={() => setBanner(false)} className="ml-4 opacity-60 hover:opacity-100 transition-opacity">✕</button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-6">

        {/* Top bar */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-lg font-semibold" style={{ color: '#e8eef4' }}>Agent Control Center</h1>
            <p className="text-xs mt-0.5" style={{ color: '#6b8399' }}>Low-ACV segment · &lt;$50K ACV · 487 accounts</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/agents" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors" style={{ background: 'rgba(163,217,119,0.08)', border: '1px solid rgba(163,217,119,0.2)', color: '#A3D977', textDecoration: 'none' }}>
              ⚡ Agent Roster
            </Link>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium" style={{ background: 'rgba(0,229,160,0.1)', border: '1px solid rgba(0,229,160,0.2)', color: '#00e5a0' }}>
              <span className="w-2 h-2 rounded-full pulse-dot" style={{ background: '#00e5a0' }} />
              Agent active
            </div>
          </div>
        </div>

        {/* Metric cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Pending review', value: queue.length, sub: 'emails awaiting approval', color: '#f5c518' },
            { label: 'Sent today', value: sentCount, sub: 'agent-authored emails', color: '#e8eef4' },
            { label: 'Escalations', value: escalations.filter(e => !e.notified).length, sub: 'need human attention', color: '#ff4d4d' },
            { label: 'Coverage', value: '100%', sub: 'at least 1 touch this qtr', color: '#00e5a0' },
          ].map(m => (
            <div key={m.label} className="rounded-xl p-4" style={{ background: '#0d1117', border: '1px solid #1e2d3d' }}>
              <div className="text-xs mb-2" style={{ color: '#6b8399' }}>{m.label}</div>
              <div className="text-2xl font-semibold" style={{ color: m.color }}>{m.value}</div>
              <div className="text-xs mt-1" style={{ color: '#6b8399' }}>{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 border-b" style={{ borderColor: '#1e2d3d' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id as typeof tab)}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm transition-colors border-b-2 -mb-px"
              style={{ color: tab === t.id ? '#e8eef4' : '#6b8399', borderBottomColor: tab === t.id ? '#00d4ff' : 'transparent', fontWeight: tab === t.id ? 500 : 400 }}>
              {t.label}
              {'count' in t && t.count > 0 && (
                <span className="flex items-center justify-center w-4 h-4 rounded-full text-xs" style={{ background: '#ff4d4d22', color: '#ff4d4d', border: '1px solid #ff4d4d44', fontSize: 10 }}>{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── ACCOUNTS TAB ── */}
        {tab === 'accounts' && (
          <div className="fade-in grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 overflow-x-auto rounded-xl" style={{ border: '1px solid #1e2d3d' }}>
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid #1e2d3d' }}>
                    {['Account', 'Contact', 'ACV', 'Health', 'Status', 'Renewal'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{ color: '#6b8399' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ACCOUNTS.map(a => (
                    <tr key={a.id} onClick={() => setSelAcct(a.id)} className="cursor-pointer transition-colors"
                      style={{ borderBottom: '1px solid #1e2d3d', background: selAcct === a.id ? 'rgba(0,212,255,0.05)' : 'transparent' }}
                      onMouseEnter={e => { if (selAcct !== a.id) e.currentTarget.style.background = '#131920' }}
                      onMouseLeave={e => { if (selAcct !== a.id) e.currentTarget.style.background = 'transparent' }}>
                      <td className="px-4 py-3 text-sm font-medium">{a.name}</td>
                      <td className="px-4 py-3 text-sm" style={{ color: '#6b8399' }}>{a.contact}</td>
                      <td className="px-4 py-3 text-sm">${(a.acv / 1000).toFixed(0)}K</td>
                      <td className="px-4 py-3">
                        <div className="w-16 h-1.5 rounded-full" style={{ background: '#1e2d3d' }}>
                          <div className="h-full rounded-full transition-all" style={{ width: `${a.health}%`, background: healthColor(a.health) }} />
                        </div>
                        <span className="text-xs mt-1 block" style={{ color: healthColor(a.health) }}>{a.health}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors(a.status)}`}>{statusLabel(a.status)}</span>
                      </td>
                      <td className="px-4 py-3 text-sm" style={{ color: '#6b8399' }}>{a.renewal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Account detail */}
            <div>
              {!acct ? (
                <div className="rounded-xl p-8 text-center text-sm" style={{ border: '1px solid #1e2d3d', color: '#6b8399' }}>Select an account to view agent context</div>
              ) : (
                <div className="space-y-3 fade-in">
                  <div className="rounded-xl p-4" style={{ border: '1px solid #1e2d3d', background: '#0d1117' }}>
                    <div className="font-semibold text-base">{acct.name}</div>
                    <div className="text-xs mt-0.5 mb-3" style={{ color: '#6b8399' }}>{acct.industry} · {acct.tier} · ${(acct.acv / 1000).toFixed(0)}K ACV</div>
                    {[
                      ['Contact', acct.contact],
                      ['Health score', acct.health + '/100'],
                      ['Status', statusLabel(acct.status)],
                      ['Last touch', acct.lastTouch],
                      ['Logins', acct.logins],
                      ['Feature adoption', acct.featureAdoption + '%'],
                      ['Renewal', acct.renewal],
                    ].map(([k, v]) => (
                      <div key={k as string} className="flex justify-between py-2 text-xs" style={{ borderBottom: '1px solid #1e2d3d' }}>
                        <span style={{ color: '#6b8399' }}>{k}</span>
                        <span className="font-medium">{v as string}</span>
                      </div>
                    ))}
                  </div>

                  {/* Signal sources */}
                  <div className="rounded-xl p-4" style={{ border: '1px solid #1e2d3d', background: '#0d1117' }}>
                    <div className="text-xs font-medium mb-3 uppercase tracking-wide" style={{ color: '#6b8399' }}>Signal sources</div>
                    {[
                      { name: 'Snowflake', detail: `Logins: ${acct.logins} · Adoption: ${acct.featureAdoption}%`, trend: acct.loginTrend },
                      { name: 'Salesforce', detail: `Last activity: ${acct.lastTouch}` },
                      { name: 'Gong Engage', detail: `Sent: ${acct.gongSent} · Open: ${acct.gongOpen}% · Reply: ${acct.gongReply}%` },
                    ].map(s => (
                      <div key={s.name} className="flex justify-between items-start py-2 text-xs" style={{ borderBottom: '1px solid #131920' }}>
                        <span className="font-medium">{s.name}</span>
                        <span style={{ color: '#6b8399', textAlign: 'right' }}>{s.detail}</span>
                      </div>
                    ))}
                  </div>

                  {/* Email draft or escalation */}
                  {acct.emailBody ? (
                    <div className="rounded-xl p-4" style={{ border: '1px solid #1e2d3d', background: '#0d1117' }}>
                      <div className="text-xs font-medium mb-3 uppercase tracking-wide" style={{ color: '#6b8399' }}>Agent-drafted email</div>
                      <div className="text-xs mb-1" style={{ color: '#6b8399' }}>To: {acct.contactEmail}</div>
                      <div className="text-xs font-medium mb-3">{acct.emailSubject}</div>
                      <div className="text-xs rounded-lg p-3 whitespace-pre-wrap leading-relaxed mb-3" style={{ background: '#131920', color: '#e8eef4' }}>{acct.emailBody}</div>
                      <div className="flex gap-2">
                        <button onClick={() => showToast('Email approved ✓', 'Dispatching via Gong Engage')} className="flex-1 py-2 rounded-lg text-xs font-medium transition-opacity hover:opacity-80" style={{ background: 'rgba(0,229,160,0.15)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.3)' }}>Approve & send</button>
                        <button onClick={() => showToast('Rejected', 'Agent will revise the draft')} className="flex-1 py-2 rounded-lg text-xs font-medium transition-opacity hover:opacity-80" style={{ background: 'rgba(255,77,77,0.1)', color: '#ff4d4d', border: '1px solid rgba(255,77,77,0.25)' }}>Reject</button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl p-4 text-xs leading-relaxed" style={{ border: '1px solid rgba(255,77,77,0.3)', background: 'rgba(255,77,77,0.07)', color: '#ff4d4d' }}>
                      <strong>Escalated — agent paused.</strong> Champion departure detected. Human AM must establish new contact before agent resumes outreach.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── QUEUE TAB ── */}
        {tab === 'queue' && (
          <div className="fade-in grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-1 space-y-2">
              {queue.length === 0 ? (
                <div className="rounded-xl p-8 text-center text-sm" style={{ border: '1px solid #1e2d3d', color: '#6b8399' }}>All drafts reviewed ✓</div>
              ) : queue.map(q => (
                <div key={q.id} onClick={() => setSelQ(q.id)} className="rounded-xl p-4 cursor-pointer transition-all"
                  style={{ border: `1px solid ${selQ === q.id ? '#00d4ff44' : '#1e2d3d'}`, background: selQ === q.id ? 'rgba(0,212,255,0.05)' : '#0d1117' }}>
                  <div className="flex justify-between items-start mb-1">
                    <div className="font-medium text-sm">{q.acct}</div>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.2)' }}>{q.confidence}%</span>
                  </div>
                  <div className="text-xs mb-1" style={{ color: '#6b8399' }}>{q.type} · {q.contact}</div>
                  <div className="text-xs font-medium mb-2">{q.subject}</div>
                  <div className="text-xs line-clamp-2" style={{ color: '#6b8399' }}>{q.snippet}</div>
                  <div className="text-xs mt-2" style={{ color: '#6b8399' }}>{q.time}</div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-2">
              {!qItem ? (
                <div className="rounded-xl p-8 text-center text-sm" style={{ border: '1px solid #1e2d3d', color: '#6b8399' }}>Select a draft to review</div>
              ) : (
                <div className="space-y-3 fade-in">
                  <div className="rounded-xl p-4" style={{ border: '1px solid #1e2d3d', background: '#0d1117' }}>
                    <div className="font-semibold">{qItem.acct}</div>
                    <div className="text-xs mt-0.5 mb-3" style={{ color: '#6b8399' }}>{qItem.type} · {qItem.time}</div>
                    {qAcct && [
                      ['Health score', qAcct.health + '/100'],
                      ['Last touch', qAcct.lastTouch],
                      ['Logins', qAcct.logins],
                    ].map(([k, v]) => (
                      <div key={k as string} className="flex justify-between py-2 text-xs" style={{ borderBottom: '1px solid #1e2d3d' }}>
                        <span style={{ color: '#6b8399' }}>{k}</span><span className="font-medium">{v as string}</span>
                      </div>
                    ))}
                    <div className="flex justify-between py-2 text-xs">
                      <span style={{ color: '#6b8399' }}>Agent confidence</span><span className="font-medium" style={{ color: '#00d4ff' }}>{qItem.confidence}%</span>
                    </div>
                  </div>
                  <div className="rounded-xl p-4" style={{ border: '1px solid #1e2d3d', background: '#0d1117' }}>
                    <div className="text-xs font-medium mb-2 uppercase tracking-wide" style={{ color: '#6b8399' }}>Email draft</div>
                    <div className="text-xs mb-1" style={{ color: '#6b8399' }}>To: {qItem.contact} · via Gong Engage</div>
                    <div className="text-xs font-medium mb-3">Subject: {qItem.subject}</div>
                    <div className="text-xs rounded-lg p-3 whitespace-pre-wrap leading-relaxed mb-3" style={{ background: '#131920' }}>
                      {qAcct?.emailBody || qItem.snippet + '\n\n...\n\nBest,\nAlex Chen\nAccount Manager'}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => approveQ(qItem.id)} className="flex-1 py-2 rounded-lg text-xs font-medium hover:opacity-80 transition-opacity" style={{ background: 'rgba(0,229,160,0.15)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.3)' }}>Approve & send</button>
                      <button onClick={() => rejectQ(qItem.id)} className="flex-1 py-2 rounded-lg text-xs font-medium hover:opacity-80 transition-opacity" style={{ background: 'rgba(255,77,77,0.1)', color: '#ff4d4d', border: '1px solid rgba(255,77,77,0.25)' }}>Reject</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── ESCALATIONS TAB ── */}
        {tab === 'escalations' && (
          <div className="fade-in space-y-3">
            {escalations.map(e => (
              <div key={e.id} className="rounded-xl p-5" style={{ border: `1px solid ${e.severity === 'critical' ? 'rgba(255,77,77,0.3)' : 'rgba(245,197,24,0.25)'}`, background: e.severity === 'critical' ? 'rgba(255,77,77,0.04)' : 'rgba(245,197,24,0.03)' }}>
                <div className="flex items-start gap-4">
                  <div className="text-2xl mt-0.5">{e.severity === 'critical' ? '🚨' : '⚠️'}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: e.severity === 'critical' ? 'rgba(255,77,77,0.15)' : 'rgba(245,197,24,0.12)', color: e.severity === 'critical' ? '#ff4d4d' : '#f5c518', border: `1px solid ${e.severity === 'critical' ? 'rgba(255,77,77,0.3)' : 'rgba(245,197,24,0.25)'}` }}>{e.severity.toUpperCase()}</span>
                      {e.notified && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,229,160,0.1)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.2)' }}>Notified {e.notifiedAt}</span>}
                    </div>
                    <div className="font-semibold text-sm mb-2">{e.title}</div>
                    <div className="text-sm leading-relaxed mb-4" style={{ color: '#6b8399' }}>{e.description}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: '#6b8399' }}>{e.time} · Owner: {e.owner}</span>
                      <div className="flex gap-2">
                        <button
                          disabled={e.notified || teamingIds.has(e.id)}
                          onClick={() => notifyTeams(e.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-40"
                          style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.2)' }}>
                          {teamingIds.has(e.id) ? 'Sending...' : e.notified ? 'Notified ✓' : 'Notify via Teams'}
                        </button>
                        <button onClick={() => showToast('Task assigned', `Created in Salesforce for ${e.owner}`)} className="px-3 py-1.5 rounded-lg text-xs font-medium transition-opacity hover:opacity-80" style={{ background: '#131920', color: '#e8eef4', border: '1px solid #1e2d3d' }}>Assign</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── ACTIVITY TAB ── */}
        {tab === 'activity' && (
          <div className="fade-in rounded-xl p-5" style={{ border: '1px solid #1e2d3d', background: '#0d1117' }}>
            <div className="text-xs font-medium mb-4 uppercase tracking-wide" style={{ color: '#6b8399' }}>Agent activity — last 24 hrs</div>
            <div className="space-y-0">
              {activity.map((a, i) => (
                <div key={a.id} className="flex gap-3 py-3" style={{ borderBottom: i < activity.length - 1 ? '1px solid #131920' : 'none' }}>
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${activityDot(a.type)}`} />
                  <div className="flex-1">
                    <div className="text-sm leading-snug">{a.text}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#6b8399' }}>{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SIMULATE TAB ── */}
        {tab === 'simulate' && (
          <div className="fade-in grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <div className="rounded-xl p-5 mb-3" style={{ border: '1px solid #1e2d3d', background: '#0d1117' }}>
                <div className="text-xs font-medium mb-1 uppercase tracking-wide" style={{ color: '#6b8399' }}>Fire a trigger</div>
                <p className="text-xs leading-relaxed mb-4" style={{ color: '#6b8399' }}>Click any trigger to watch the agent reason through it in real time — drafting an email, raising an escalation, or queuing a meeting invite.</p>
                <div className="space-y-2">
                  {SIMULATE_TRIGGERS.map(t => (
                    <button key={t.id} onClick={() => { setSimTrigger(t.id); setSimApproved(false) }}
                      className="w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all"
                      style={{ border: `1px solid ${simTrigger === t.id ? '#00d4ff44' : '#1e2d3d'}`, background: simTrigger === t.id ? 'rgba(0,212,255,0.06)' : '#131920', cursor: 'pointer' }}>
                      <span className="text-lg w-7 text-center flex-shrink-0">{t.icon}</span>
                      <div>
                        <div className="text-sm font-medium">{t.label}</div>
                        <div className="text-xs" style={{ color: '#6b8399' }}>{t.sub}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              {!simOutput ? (
                <div className="rounded-xl p-8 text-center text-sm h-full flex items-center justify-center" style={{ border: '1px solid #1e2d3d', color: '#6b8399' }}>Fire a trigger to see the agent respond</div>
              ) : (
                <div className="space-y-3 fade-in">
                  <div className="rounded-xl p-4" style={{ border: '1px solid #1e2d3d', background: '#0d1117' }}>
                    <div className="flex justify-between items-center mb-3">
                      <div className="font-semibold text-sm">{simOutput.title}</div>
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: simOutput.badgeColor === 'red' ? 'rgba(255,77,77,0.12)' : simOutput.badgeColor === 'green' ? 'rgba(0,229,160,0.1)' : simOutput.badgeColor === 'blue' ? 'rgba(0,212,255,0.1)' : 'rgba(245,197,24,0.1)', color: simOutput.badgeColor === 'red' ? '#ff4d4d' : simOutput.badgeColor === 'green' ? '#00e5a0' : simOutput.badgeColor === 'blue' ? '#00d4ff' : '#f5c518', border: `1px solid ${simOutput.badgeColor === 'red' ? 'rgba(255,77,77,0.3)' : simOutput.badgeColor === 'green' ? 'rgba(0,229,160,0.2)' : simOutput.badgeColor === 'blue' ? 'rgba(0,212,255,0.2)' : 'rgba(245,197,24,0.2)'}` }}>{simOutput.badge}</span>
                    </div>
                    <div className="text-xs font-medium mb-2 uppercase tracking-wide" style={{ color: '#6b8399' }}>Agent reasoning</div>
                    <div className="space-y-0">
                      {simOutput.steps.map((s, i) => (
                        <div key={i} className="flex gap-3 py-2" style={{ borderBottom: i < simOutput.steps.length - 1 ? '1px solid #131920' : 'none' }}>
                          <span className="text-xs w-4 flex-shrink-0 mt-0.5 font-mono" style={{ color: '#6b8399' }}>{i + 1}</span>
                          <span className="text-xs leading-relaxed">{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {simOutput.email ? (
                    <div className="rounded-xl p-4" style={{ border: '1px solid #1e2d3d', background: '#0d1117' }}>
                      <div className="text-xs font-medium mb-2 uppercase tracking-wide" style={{ color: '#6b8399' }}>Draft output</div>
                      <div className="text-xs mb-0.5" style={{ color: '#6b8399' }}>To: {simOutput.email.to}</div>
                      <div className="text-xs font-medium mb-3">Subject: {simOutput.email.subject}</div>
                      <div className="text-xs rounded-lg p-3 whitespace-pre-wrap leading-relaxed mb-3" style={{ background: '#131920' }}>{simOutput.email.body}</div>
                      {!simApproved ? (
                        <div className="flex gap-2">
                          <button onClick={() => { setSimApproved(true); showToast('Approved ✓', 'Added to send queue in Gong Engage') }} className="flex-1 py-2 rounded-lg text-xs font-medium hover:opacity-80 transition-opacity" style={{ background: 'rgba(0,229,160,0.15)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.3)' }}>Approve & send</button>
                          <button onClick={() => showToast('Rejected', 'Agent will revise')} className="flex-1 py-2 rounded-lg text-xs font-medium hover:opacity-80 transition-opacity" style={{ background: 'rgba(255,77,77,0.1)', color: '#ff4d4d', border: '1px solid rgba(255,77,77,0.25)' }}>Reject</button>
                        </div>
                      ) : (
                        <div className="py-2 rounded-lg text-xs text-center font-medium" style={{ background: 'rgba(0,229,160,0.1)', color: '#00e5a0', border: '1px solid rgba(0,229,160,0.2)' }}>Sent via Gong Engage ✓</div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl p-4 text-xs leading-relaxed" style={{ border: '1px solid rgba(255,77,77,0.3)', background: 'rgba(255,77,77,0.06)', color: '#ff4d4d' }}>
                      <strong>No email drafted.</strong> Agent escalated directly to human. Teams alert sent to account owner. Agent is paused on this account until a human resolves the situation.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <Toast msg={toast} onDone={() => setToast(null)} />
    </div>
  )
}
