import { Component, lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { Task } from './kit'
import type { Sim, SimName, Sims } from './model'
import './sims.css'

type View<K extends SimName> = ComponentType<{ set: Sims[K] }>
// Every group downloads when one of its simulators is opened for the first time.
const views: { [K in SimName]: View<K> } = {
  dispatch: lazy(() => import('../agents/Bench').then((m) => ({ default: m.AgentSim }))),
  contract: lazy(() => import('../agents/Bench').then((m) => ({ default: m.AgentSim }))),
  planner: lazy(() => import('../agents/Bench').then((m) => ({ default: m.AgentSim }))),
  pack: lazy(() => import('../agents/Bench').then((m) => ({ default: m.AgentSim }))),
  approval: lazy(() => import('../agents/Bench').then((m) => ({ default: m.AgentSim }))),
  retry: lazy(() => import('../agents/Bench').then((m) => ({ default: m.AgentSim }))),
  council: lazy(() => import('../agents/Bench').then((m) => ({ default: m.AgentSim }))),
  evaluator: lazy(() => import('../agents/Bench').then((m) => ({ default: m.AgentSim }))),
  enroll: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  pipelineRows: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  pairing: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  report: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  pool: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  leaves: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  costs: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  checkout: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  restore: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  routing: lazy(() => import('../db/Bench').then((m) => ({ default: m.DatabaseSim }))),
  incident: lazy(() => import('../design/Studio.tsx').then((m) => ({ default: m.IncidentSim }))),
  net: lazy(() => import('./Net.tsx').then((m) => ({ default: m.NetSim }))),
  code: lazy(() => import('./Code.tsx').then((m) => ({ default: m.CodeSim }))),
  hill: lazy(() => import('./Learning.tsx').then((m) => ({ default: m.Hill }))),
  curve: lazy(() => import('./Learning.tsx').then((m) => ({ default: m.Curve }))),
  groups: lazy(() => import('./Learning.tsx').then((m) => ({ default: m.Groups }))),
  cuts: lazy(() => import('./Learning.tsx').then((m) => ({ default: m.Cuts }))),
  piles: lazy(() => import('./Learning.tsx').then((m) => ({ default: m.Piles }))),
  shadow: lazy(() => import('./Learning.tsx').then((m) => ({ default: m.Shadow }))),
  attend: lazy(() => import('./Language.tsx').then((m) => ({ default: m.Attend }))),
  babble: lazy(() => import('./Language.tsx').then((m) => ({ default: m.Babble }))),
  build: lazy(() => import('./Language.tsx').then((m) => ({ default: m.Build }))),
  vectors: lazy(() => import('./Language.tsx').then((m) => ({ default: m.Vectors }))),
  raft: lazy(() => import('./Cluster.tsx').then((m) => ({ default: m.Raft }))),
  ring: lazy(() => import('./Cluster.tsx').then((m) => ({ default: m.Ring }))),
  quorum: lazy(() => import('./Cluster.tsx').then((m) => ({ default: m.Quorum }))),
  clocks: lazy(() => import('./Cluster.tsx').then((m) => ({ default: m.Clocks }))),
  queue: lazy(() => import('./Cluster.tsx').then((m) => ({ default: m.Queue }))),
  merge: lazy(() => import('./Cluster.tsx').then((m) => ({ default: m.Merge }))),
  storm: lazy(() => import('./Cluster.tsx').then((m) => ({ default: m.Storm }))),
  sorts: lazy(() => import('./Algorithms.tsx').then((m) => ({ default: m.Sorts }))),
  maze: lazy(() => import('./Algorithms.tsx').then((m) => ({ default: m.Maze }))),
  tree: lazy(() => import('./Algorithms.tsx').then((m) => ({ default: m.Tree }))),
  hash: lazy(() => import('./Algorithms.tsx').then((m) => ({ default: m.Hash }))),
  calls: lazy(() => import('./Algorithms.tsx').then((m) => ({ default: m.Calls }))),
  queens: lazy(() => import('./Algorithms.tsx').then((m) => ({ default: m.Queens }))),
  sched: lazy(() => import('./System.tsx').then((m) => ({ default: m.Sched }))),
  paging: lazy(() => import('./System.tsx').then((m) => ({ default: m.Paging }))),
  threads: lazy(() => import('./System.tsx').then((m) => ({ default: m.ThreadsSim }))),
  dine: lazy(() => import('./System.tsx').then((m) => ({ default: m.Dine }))),
  heap: lazy(() => import('./System.tsx').then((m) => ({ default: m.HeapSim }))),
  disk: lazy(() => import('./System.tsx').then((m) => ({ default: m.Disk }))),
  translate: lazy(() => import('./System.tsx').then((m) => ({ default: m.Translate }))),
  gates: lazy(() => import('./Machine.tsx').then((m) => ({ default: m.Gates }))),
  cpu: lazy(() => import('./Machine.tsx').then((m) => ({ default: m.CpuSim }))),
  pipe: lazy(() => import('./Machine.tsx').then((m) => ({ default: m.Pipe }))),
  cache: lazy(() => import('./Machine.tsx').then((m) => ({ default: m.Cache }))),
  bits: lazy(() => import('./Machine.tsx').then((m) => ({ default: m.Bits }))),
  cohere: lazy(() => import('./Machine.tsx').then((m) => ({ default: m.Cohere }))),
  predict: lazy(() => import('./Machine.tsx').then((m) => ({ default: m.Predict }))),
  sql: lazy(() => import('./Concepts.tsx').then((m) => ({ default: m.Sql }))),
  tcp: lazy(() => import('./Concepts.tsx').then((m) => ({ default: m.Tcp }))),
  tx: lazy(() => import('./Concepts.tsx').then((m) => ({ default: m.Tx }))),
  robot: lazy(() => import('./Agent.tsx').then((m) => ({ default: m.RobotSim }))),
  loop: lazy(() => import('./Agent.tsx').then((m) => ({ default: m.LoopSim }))),
  ideas: lazy(() => import('./Agent.tsx').then((m) => ({ default: m.IdeasSim }))),
  repair: lazy(() => import('./Agent.tsx').then((m) => ({ default: m.RepairSim }))),
  web: lazy(() => import('./Agent.tsx').then((m) => ({ default: m.WebSim }))),
  form: lazy(() => import('./Tools.tsx').then((m) => ({ default: m.FormSim }))),
  mcp: lazy(() => import('./Tools.tsx').then((m) => ({ default: m.McpSim }))),
  window: lazy(() => import('./Tools.tsx').then((m) => ({ default: m.WindowSim }))),
  search: lazy(() => import('./Tools.tsx').then((m) => ({ default: m.SearchSim }))),
  permit: lazy(() => import('./Guard.tsx').then((m) => ({ default: m.PermitSim }))),
  attack: lazy(() => import('./Guard.tsx').then((m) => ({ default: m.AttackSim }))),
  durable: lazy(() => import('./Guard.tsx').then((m) => ({ default: m.DurableSim }))),
  plan: lazy(() => import('./Team.tsx').then((m) => ({ default: m.PlanSim }))),
  team: lazy(() => import('./Team.tsx').then((m) => ({ default: m.TeamSim }))),
  spans: lazy(() => import('./Team.tsx').then((m) => ({ default: m.SpansSim }))),
  trials: lazy(() => import('./Team.tsx').then((m) => ({ default: m.TrialsSim }))),
  rooms: lazy(() => import('./Worlds.tsx').then((m) => ({ default: m.Rooms }))),
  jugs: lazy(() => import('./Worlds.tsx').then((m) => ({ default: m.JugsSim }))),
  slide: lazy(() => import('./Worlds.tsx').then((m) => ({ default: m.SlideSim }))),
  atlas: lazy(() => import('./Worlds.tsx').then((m) => ({ default: m.Atlas }))),
  peaks: lazy(() => import('./Climb.tsx').then((m) => ({ default: m.Peaks }))),
  tour: lazy(() => import('./Climb.tsx').then((m) => ({ default: m.Tour }))),
  evolve: lazy(() => import('./Climb.tsx').then((m) => ({ default: m.Evolve }))),
  branches: lazy(() => import('./Games.tsx').then((m) => ({ default: m.Branches }))),
  four: lazy(() => import('./Games.tsx').then((m) => ({ default: m.FourSim }))),
  regions: lazy(() => import('./Fits.tsx').then((m) => ({ default: m.Regions }))),
  exams: lazy(() => import('./Fits.tsx').then((m) => ({ default: m.Exams }))),
  truth: lazy(() => import('./Logic.tsx').then((m) => ({ default: m.Truth }))),
  rules: lazy(() => import('./Logic.tsx').then((m) => ({ default: m.RulesSim }))),
  mines: lazy(() => import('./Logic.tsx').then((m) => ({ default: m.MinesSim }))),
  blocks: lazy(() => import('./Logic.tsx').then((m) => ({ default: m.BlocksSim }))),
  screen: lazy(() => import('./Odds.tsx').then((m) => ({ default: m.ScreenSim }))),
  belief: lazy(() => import('./Odds.tsx').then((m) => ({ default: m.Belief }))),
  locate: lazy(() => import('./Odds.tsx').then((m) => ({ default: m.Locate }))),
  swarm: lazy(() => import('./Odds.tsx').then((m) => ({ default: m.SwarmSim }))),
  track: lazy(() => import('./Odds.tsx').then((m) => ({ default: m.Track }))),
  worth: lazy(() => import('./Reward.tsx').then((m) => ({ default: m.Worth }))),
  learner: lazy(() => import('./Reward.tsx').then((m) => ({ default: m.Learner }))),
  slots: lazy(() => import('./Reward.tsx').then((m) => ({ default: m.SlotsSim }))),
  stencil: lazy(() => import('./See.tsx').then((m) => ({ default: m.Stencil }))),
  fool: lazy(() => import('./See.tsx').then((m) => ({ default: m.Fool }))),
  fair: lazy(() => import('./See.tsx').then((m) => ({ default: m.Fair }))),
  glance: lazy(() => import('./Looks.tsx').then((m) => ({ default: m.GlanceSim }))),
  gather: lazy(() => import('./Looks.tsx').then((m) => ({ default: m.GatherSim }))),
  align: lazy(() => import('./Looks.tsx').then((m) => ({ default: m.AlignSim }))),
  legible: lazy(() => import('./Looks.tsx').then((m) => ({ default: m.LegibleSim }))),
  tint: lazy(() => import('./Looks.tsx').then((m) => ({ default: m.TintSim }))),
  palette: lazy(() => import('./Looks.tsx').then((m) => ({ default: m.PaletteSim }))),
  aim: lazy(() => import('./Acts.tsx').then((m) => ({ default: m.AimSim }))),
  stove: lazy(() => import('./Acts.tsx').then((m) => ({ default: m.StoveSim }))),
  menu: lazy(() => import('./Acts.tsx').then((m) => ({ default: m.MenuSim }))),
  wait: lazy(() => import('./Acts.tsx').then((m) => ({ default: m.WaitSim }))),
  ease: lazy(() => import('./Acts.tsx').then((m) => ({ default: m.EaseSim }))),
  oops: lazy(() => import('./Acts.tsx').then((m) => ({ default: m.OopsSim }))),
  sitemap: lazy(() => import('./Flows.tsx').then((m) => ({ default: m.SitemapSim }))),
  cards: lazy(() => import('./Flows.tsx').then((m) => ({ default: m.CardsSim }))),
  seek: lazy(() => import('./Flows.tsx').then((m) => ({ default: m.SeekSim }))),
  funnel: lazy(() => import('./Flows.tsx').then((m) => ({ default: m.FunnelSim }))),
  nag: lazy(() => import('./Flows.tsx').then((m) => ({ default: m.NagSim }))),
  moods: lazy(() => import('./Flows.tsx').then((m) => ({ default: m.MoodsSim }))),
  focus: lazy(() => import('./Access.tsx').then((m) => ({ default: m.FocusSim }))),
  hear: lazy(() => import('./Access.tsx').then((m) => ({ default: m.HearSim }))),
  widths: lazy(() => import('./Access.tsx').then((m) => ({ default: m.WidthsSim }))),
  thumb: lazy(() => import('./Access.tsx').then((m) => ({ default: m.ThumbSim }))),
  locale: lazy(() => import('./Access.tsx').then((m) => ({ default: m.LocaleSim }))),
  repairs: lazy(() => import('./Study.tsx').then((m) => ({ default: m.RepairsSim }))),
  said: lazy(() => import('./Study.tsx').then((m) => ({ default: m.SaidSim }))),
  paper: lazy(() => import('./Study.tsx').then((m) => ({ default: m.PaperSim }))),
  testers: lazy(() => import('./Study.tsx').then((m) => ({ default: m.TestersSim }))),
  versions: lazy(() => import('./Study.tsx').then((m) => ({ default: m.VersionsSim }))),
  tokens: lazy(() => import('./Study.tsx').then((m) => ({ default: m.TokensSim }))),
  tricks: lazy(() => import('./Study.tsx').then((m) => ({ default: m.TricksSim }))),
}
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <p className="sim-note">This simulator couldn’t load. Reload the page to try again.</p>
    ) : (
      this.props.children
    )
  }
}
export function SimView({ a, open }: { a: Sim; open?: boolean }) {
  const View = views[a.sim] as ComponentType<{ set: Sims[SimName] }>
  return (
    <Guard>
      <Suspense fallback={<p className="sim-wait">Setting up…</p>}>
        <Task value={{ text: a.task, reach: a.reach, open }}>
          <div className="sim" data-sim={a.sim}>
            <View set={a.set} />
          </div>
        </Task>
      </Suspense>
    </Guard>
  )
}
