import type { Setup as ArchitectureSetup } from '../software/models.ts'
import type { Bell, Keep, Kit, Pack, Page } from './quick.ts'
import type { Asker, Care, Cookie, Cover, Gate, Paper, Shield, Trap } from './trust.ts'
import type { Ask, Form, Key, Scene, Signs, Snag, Verb, Wish, Wrap } from './letters.ts'
import type { Doors, Greeting, Habit, Mend } from './delivery.ts'
import type { Fault, Guide, Zone } from './names.ts'
import type { Fake, Reply } from './routes.ts'
import type { Band, Deal, Helper, Load, Mess, Pair } from './signals.ts'
import type { Act, Cloud } from './net.ts'
import type { Fix, Grip, Tongue, Way as Layout } from './access.ts'
import type { Answer, Guard, Hold, Knobs, Order, Push } from './acts.ts'
import type { Extra, When } from './flows.ts'
import type { Color, Eyes, Palette } from './looks.ts'
import type { SceneName } from './repairs.ts'
import type { Method, Trick } from './study.ts'
import type { Machine } from './machines.ts'
import type { Join, Look, Mishap } from './shells.ts'
import type { Loud, Odd, Repair, Rest } from './senses.ts'
import type { Job, Rule, Sender } from './mind.ts'
import type { Filter, Letters, Tunnel } from './move.ts'
import type { Reminder, Secrets } from './recall.ts'
import type { Bank, Driver, Night, Pump } from './safety.ts'
import type { Coarse, Cure, Plan, SetName } from './studies.ts'
import type { Extras, Follow, Gaze, Help, Lag, Steps, Talk } from './beyond.ts'
import type { Site } from './plans.ts'

// What each simulator can be told to start with. Lessons pass this as plain data.
export type Sims = {
  cvStudio: { index?: number }
  recStudio: { index?: number }
  vecStudio: { index?: number }
  irStudio: { index?: number }
  nlpStudio: { index?: number }
  rlStudio: { index?: number }
  qaStudio: { index?: number }
  unixStudio: { index?: number }
  robotStudio: { index?: number }
  nnSurface: { index?: number }
  saPath: ArchitectureSetup
  saCosts: ArchitectureSetup
  saRipple: ArchitectureSetup
  saMatrix: ArchitectureSetup
  saLedger: ArchitectureSetup
  saQueue: ArchitectureSetup
  saReserve: ArchitectureSetup
  saCanary: ArchitectureSetup
  saAccess: ArchitectureSetup
  saTests: ArchitectureSetup

  dispatch: { index: number }
  contract: { index: number }
  planner: { index: number }
  pack: { index: number }
  approval: { index: number }
  retry: { index: number }
  council: { index: number }
  evaluator: { index: number }
  enroll: { index: number }
  pipelineRows: { index: number }
  pairing: { index: number }
  report: { index: number }
  pool: { index: number }
  leaves: { index: number }
  costs: { index: number }
  checkout: { index: number }
  restore: { index: number }
  routing: { index: number }
  incident: { unit: number }
  net: {
    data?: Cloud
    layers?: number[]
    inputs?: number[]
    act?: Act
    rate?: number
    trained?: number
  }
  code: { code: string; objects?: boolean }
  hill: { land?: 'bowl' | 'valley' | 'two'; rate?: number; push?: number; noise?: number; at?: number[] }
  curve: {
    points: string
    degree?: number
    penalty?: number
    loss?: 'square' | 'absolute'
    hold?: boolean
    hand?: number[]
    fixed?: boolean
  }
  groups: { mode: 'means' | 'near'; k?: number; stretch?: number; bad?: boolean }
  cuts: { noisy?: boolean; start?: number }
  piles: { cut?: number; gap?: number; rare?: number; miss?: number; curve?: boolean }
  shadow: { angle?: number }
  attend: {
    words: string
    keys: number[][]
    query?: number[]
    at?: number
    mask?: boolean
    sharp?: number
  }
  babble: { text?: number; order?: number; heat?: number; top?: number }
  build: {
    width?: number
    layers?: number
    heads?: number
    share?: number
    bits?: number
    context?: number
    users?: number
  }
  // `want` is the word that a task on the word map asks for.
  vectors: { arrows?: string; mode?: 'pair' | 'words' | 'turn'; want?: string }
  raft: { nodes?: number; ready?: boolean }
  ring: { servers?: number; copies?: number; plain?: boolean }
  quorum: { n?: number; w?: number; r?: number }
  clocks: { kind?: 'lamport' | 'vector'; start?: string }
  queue: { rate?: number; time?: number; servers?: number; room?: number; vary?: boolean }
  merge: { kind?: 'plain' | 'counter' | 'last' | 'set' }
  storm: { clients?: number; able?: number; wait?: 'fixed' | 'double' | 'spread' }
  sorts: { a?: Sort; b?: Sort; n?: number; shape?: Shape }
  maze: { way?: Way; map?: number; mud?: boolean }
  tree: { kind?: 'search' | 'balanced' | 'heap'; keys: number[] }
  hash: { buckets?: number; how?: 'length' | 'letter' | 'good'; keys?: string; grow?: boolean }
  calls: { kind?: 'fib' | 'stairs' | 'coins'; n?: number; memo?: boolean }
  queens: { n?: number }
  sched: { jobs: number[][]; policy?: Policy; slice?: number; cost?: number; edit?: boolean }
  paging: { refs: string; frames?: number; policy?: Evict }
  threads: { program: Program; buffer?: boolean }
  dine: { n?: number; rule?: 'left' | 'order' | 'waiter' }
  heap: { fit?: 'first' | 'best' | 'worst' | 'buddy'; blocks?: string }
  disk: { head?: number; asks: number[]; rule?: 'fcfs' | 'near' | 'look' | 'loop' }
  translate: { levels?: 1 | 2; address?: number; tlb?: boolean }
  gates: { circuit: Circuit; blank?: boolean; miss?: string }
  cpu: { code: string; memory?: string }
  pipe: { code: string; forward?: boolean; guess?: boolean }
  cache: { size?: number; ways?: number; block?: number; walk?: Walk }
  bits: { kind: 'plain' | 'signed' | 'hex' | 'fixed' | 'float'; value?: number }
  cohere: { split?: boolean }
  predict: { pattern: string; kind?: 'taken' | 'one' | 'two' | 'history' }
  sql: { query: string }
  tcp: { loss?: number; delay?: number; window?: number }
  tx: { story: Story; level?: 0 | 1 | 2 | 3 }
  robot: { rules?: string; low?: number; fixed?: boolean }
  loop: { tools?: string; limit?: number; hits?: 1 | 2; scan?: 'delivered' | 'in a van' | 'error' }
  ideas: { numbers: number[]; width?: number }
  repair: { project?: 'discount' | 'initials'; tests?: number[] }
  web: { how?: 'spots' | 'names'; look?: boolean; banner?: boolean; renamed?: boolean }
  // `done` is how many of the ready-made rules are already in the definition.
  form: { tool?: 'room' | 'refund'; done?: number }
  mcp: { listed?: boolean; allow?: boolean }
  window: { limit?: number; keep?: 'all' | 'trim' | 'sum'; notes?: boolean }
  search: {
    query: string
    how?: 'words' | 'meaning' | 'both'
    guard?: boolean
    top?: number
    want?: string
  }
  // One letter for each power: r runs, a asks, b is blocked.
  permit: { rules: string }
  attack: { legs?: string; walls?: string; aim?: 'leak' | 'delete' }
  durable: { journal?: boolean; keys?: boolean; undo?: boolean; fails?: 'card' | 'ticket' }
  plan: { plan?: 'trip' | 'dinner' | 'release'; workers?: number; edit?: boolean }
  team: { size?: number; shape?: 'solo' | 'chain' | 'lead' | 'all' }
  spans: {
    turns?: number
    cache?: boolean
    clock?: boolean
    side?: boolean
    short?: boolean
    small?: boolean
  }
  // With `k`, it shows tries in a row. Without it, two versions are compared.
  trials: { rates?: [number, number]; n?: number; k?: number; rate?: number; spread?: boolean }
  rooms: { mind?: 'reflex' | 'memory' | 'camera'; cat?: boolean }
  jugs: { a?: number; b?: number; goal?: number; map?: boolean }
  slide: { steps?: number; hint?: 'none' | 'wrong' | 'far' }
  atlas: { from?: number; to?: number; way?: 0 | 1; factor?: number; jams?: number[] }
  peaks: {
    land?: 'one' | 'two' | 'many' | 'bumpy' | 'flat'
    way?: 'climb' | 'restart' | 'cool'
    at?: number
    heat?: number
    cooling?: number
    reach?: number
    fog?: boolean
  }
  tour: { cities?: number; seed?: number; start?: 'list' | 'near' }
  evolve: { crowd?: number; mix?: boolean; change?: number }
  branches: {
    leaves: number[]
    wide?: number
    deep?: number
    second?: 'you' | 'them' | 'chance'
    cut?: boolean
  }
  four: { mind?: 'ahead' | 'random'; depth?: number; plays?: number; show?: boolean }
  regions: {
    map?: number
    colors?: number
    news?: 'none' | 'next' | 'chain'
    few?: boolean
    hand?: boolean
  }
  exams: { slots?: number; wish?: boolean; spread?: boolean }
  truth: { known: string; ask?: string }
  rules: { kit?: 'bike' | 'animal' | 'benefit'; way?: 'forward' | 'back'; goal?: string }
  mines: { seed?: number; odds?: boolean }
  blocks: { puzzle?: 'swap' | 'trap' | 'tower' | 'sort'; hint?: boolean }
  screen: { rare?: number; catches?: number; alarms?: number; tests?: number; only?: boolean }
  belief: { net?: 'lawn' | 'alarm' | 'car'; seen?: string; samples?: number; tool?: true }
  locate: { good?: number; slip?: number; at?: number; show?: boolean }
  swarm: { dots?: number; lights?: number; shake?: number; fresh?: boolean }
  track: { noise?: number; trust?: number; auto?: boolean; tunnel?: boolean }
  worth: { plot?: 'cliff' | 'rooms'; slip?: number; later?: number; price?: number }
  learner: { plot?: 'cliff' | 'rooms' | 'coin'; explore?: number; rate?: number; coin?: boolean }
  slots: { style?: 'hand' | 'favorite' | 'some' | 'curious'; seed?: number; truth?: true }
  stencil: {
    picture?: 'house' | 'letter' | 'stripes'
    window?: 'same' | 'blur' | 'upright' | 'flat' | 'outline'
    tool?: true
  }
  fool: { digit?: string; aim?: string; by?: number; kind?: 'random' | 'aimed' }
  fair: { bars?: number[] }
  glance: { scene?: 'concert' | 'alarm'; sizes?: number[]; loud?: string; at?: number; blur?: boolean }
  gather: { inside?: number; between?: number; frame?: boolean }
  align: { at?: number[]; snap?: boolean; guides?: boolean }
  legible: { size?: number; letters?: number; height?: number; gray?: number }
  tint: {
    text?: Color
    back?: Color
    edit?: 'text' | 'back'
    eyes?: Eyes
    sun?: number
    strength?: boolean
  }
  palette: { colors?: Palette; eyes?: Eyes; signs?: boolean; words?: boolean }
  aim: { size?: number; far?: number; gap?: number; hold?: Hold }
  stove: { layout?: Knobs; wires?: number[]; labels?: boolean }
  menu: { n?: number; order?: Order }
  wait: { seconds?: number; answer?: Answer }
  ease: { push?: Push; ms?: number; calm?: boolean }
  oops: { guard?: Guard; each?: number }
  sitemap: { home?: number[]; words?: boolean; on?: number }
  cards: { people?: number; cut?: number }
  seek: { query?: string; typos?: boolean; words?: boolean; parts?: boolean }
  funnel: { asks?: Extra[]; surprise?: boolean; stages?: number }
  nag: { when?: When }
  moods: { done?: number[] }
  focus: { skip?: boolean; ring?: boolean; real?: boolean; order?: boolean; path?: boolean }
  hear: { fixed?: Fix[]; jump?: boolean }
  widths: { width?: number; way?: Layout; zoom?: number; menu?: boolean }
  thumb: { grip?: Grip; large?: boolean; spots?: number[] }
  locale: { tongue?: Tongue; grow?: boolean; turn?: boolean; own?: boolean }
  repairs: { scene?: SceneName; budget?: number }
  said: { used?: Method[]; hours?: number }
  paper: { ways?: number[] }
  testers: { n?: number; rate?: number }
  versions: { lift?: number; visitors?: number; peek?: boolean }
  tokens: { linked?: number[]; hue?: number; corner?: number; light?: number }
  tricks: { on?: Trick[] }
  // A live shell. `check` is a shell test that says when the task is done.
  terminal: {
    world: Machine
    side?: 'tree' | 'tasks' | 'disk'
    root?: string
    lines?: string[]
    first?: string
    check?: string
  }
  options: { command: 'ls' | 'sort'; on?: string[] }
  walker: { from: string; to: string; path?: string }
  names: { hint?: string }
  globs: { files: 'photos' | 'logs' | 'mixed'; pattern: string; lines?: string[] }
  splitter: { line: string; lines: string[] }
  lens: { text: 'log' | 'code'; pattern: string; on?: string[]; want?: string }
  switches: { scene: 'script' | 'letter' | 'folder'; mode: string }
  growing: { how?: Look; lines?: number }
  space: { hint?: string }
  plumbing: { one?: string; two?: string }
  stations: {
    file: 'votes.txt' | 'access.log' | 'night.log' | 'guests.csv'
    start: string[]
    pool: string[]
    want?: string
  }
  columns: { cols?: number[]; least?: number }
  chain: { steps: string[]; joins: Join[]; ok: boolean[] }
  lookup: { path: string[]; name: string; names: string[] }
  tasks: { on?: number }
  schedule: { line: string; lines: string[] }
  dry: { how?: Mishap }
  gulfs: { fixed?: Repair[] }
  fovea: { town?: string; size?: number }
  popout: { kind?: Odd }
  illusion: { kind?: 'lines' | 'grays' | 'dots' }
  weber: { base?: number }
  launch: { delay?: number; gap?: number }
  tones: { tunes?: number[][] }
  wall: { urgent?: Loud; rest?: Rest; sign?: boolean }
  passes: object
  flicker: { blank?: boolean }
  channels: { job?: Job; traffic?: number }
  trails: object
  react: { lamps?: number }
  stroop: { clash?: boolean }
  ward: { limit?: number; delay?: number }
  notify: { rules?: Record<Sender, Rule> }
  digits: { size?: number }
  recall: object
  spaced: { reviews?: number[] }
  places: { still?: boolean }
  policy: { rules?: Partial<Secrets> }
  moments: { visit?: number[] }
  fifteen: { board?: boolean }
  reminder: { rules?: Partial<Reminder>; late?: boolean }
  across: { far?: number; wide?: number }
  tunnel: { shape?: Tunnel; wide?: number }
  coffee: { line?: boolean }
  overlap: { scene?: 'call' | 'till'; on?: number[] }
  typist: object
  scanner: { letters?: Letters; auto?: boolean; words?: boolean }
  jitter: { filter?: Partial<Filter> }
  mishaps: { on?: number[] }
  modes: { wires?: number[][]; named?: boolean }
  layers: { night?: Partial<Night>; bad?: boolean }
  dose: { pump?: Partial<Pump> }
  takeover: { driver?: Partial<Driver>; warn?: number }
  cashpoint: { order?: Bank[] }
  habit: { calm?: boolean }
  pump: { on?: number[] }
  pinch: { how?: Follow }
  gestures: { steps?: Partial<Steps> }
  speech: { talk?: Partial<Talk> }
  dwell: { way?: Gaze; dwell?: number }
  headset: { lag?: Partial<Lag> }
  assist: { help?: Partial<Help> }
  cowrite: { rule?: 'merge' | 'last' | 'lock' }
  kitchen: { how?: number[]; extras?: Partial<Extras> }
  confound: { fixes?: Cure[] }
  orders: { plan?: Plan; learn?: number }
  dance: { n?: number }
  shuffle: { data?: SetName }
  footprints: { fixed?: boolean }
  careful: Record<string, never>
  anon: { coarse?: Partial<Coarse> }
  followup: { on?: number[] }
  click: { broken?: Helper[] }
  share: { homes?: number; busy?: number; mode?: 'own' | 'shared' }
  haul: { load?: Load; trips?: number }
  orbit: { pair?: Pair; height?: number }
  wifi: { boxes?: number[][]; band?: Band }
  envelope: { bytes?: number }
  peers: { deal?: Partial<Deal> }
  choppy: { mess?: Partial<Mess> }
  octets: { start?: string }
  subnets: { guests?: number }
  lease: { minutes?: number; visitors?: number }
  nat: { open?: boolean }
  eyeballs: { broken?: boolean; both?: boolean }
  forward: { to?: string }
  hijack: { fake?: Fake; reply?: Reply; checks?: boolean }
  cables: { cut?: string[]; spare?: string }
  url: { start?: string }
  resolve: { name?: string }
  stale: { ttl?: number }
  records: { zone?: Partial<Zone> }
  moving: { lead?: number; keep?: number }
  answers: { policy?: Guide; down?: string[]; checks?: boolean }
  lookalike: { start?: string }
  vanished: { shop?: Fault }
  doors: { doors?: Partial<Doors> }
  shake: { kind?: Greeting; rtt?: number }
  resend: { lost?: number[] }
  convoy: { window?: number; rtt?: number }
  crowd: { senders?: number; habit?: Habit; fair?: boolean }
  late: { way?: Mend; loss?: number }
  quic: { road?: 'tcp' | 'quic'; lost?: number[]; move?: boolean }
  live: { wise?: boolean; level?: number; ahead?: number }
  letter: { text?: string }
  verbs: { like?: Verb; drop?: Verb }
  status: { scene?: Partial<Scene> }
  headers: { wish?: Partial<Wish> }
  redirect: { rules?: Signs }
  parcel: { form?: Partial<Form>; how?: Wrap }
  api: { ask?: Partial<Ask> }
  twice: { fault?: Snag; tries?: number; key?: Key }
  cafe: { cover?: Partial<Cover> }
  mixing: { size?: number }
  cert: { paper?: Partial<Paper> }
  passkey: { trap?: Partial<Trap> }
  cookies: { cookie?: Partial<Cookie> }
  origin: { from?: Asker; gate?: Gate; login?: boolean }
  guestbook: { care?: Care; list?: string[] }
  fort: { on?: Shield[] }
  waterfall: { page?: Partial<Page>; line?: number }
  cached: { page?: Keep; style?: Keep }
  edges: { copies?: string[] }
  squeeze: { text?: string }
  multiplex: { pack?: Partial<Pack> }
  doorbell: { bell?: Bell; drop?: boolean }
  offline: { kit?: Partial<Kit> }
  journey: { city?: string }
  noise: { swing?: number; line?: number }
  drift: { off?: number }
  stars: { far?: number }
  framing: { bits?: string }
  crc: object
  hamming: object
  budget: { kind?: 'copper' | 'near' | 'far' | 'air' }
  valley: object
  ether: { people?: number }
  dissect: object
  bridge: object
  arp: { liar?: boolean }
  spanning: object
  vlan: object
  hidden: { gap?: number }
  silent: { round?: number }
  mask: { front?: number }
  allot: object
  gateway: { front?: number; door?: '10.0.0.1' | '10.0.1.1' | 'none' }
  summary: { front?: number }
  mtu: { size?: number; mute?: boolean }
  probe: object
  slaac: object
  merger: object
  signposts: object
  gossip: object
  infinity: object
  flood: object
  weights: object
  flows: object
  deals: object
  ringroad: { every?: number }
  delays: object
  jam: { load?: number }
  bloat: object
  serve: object
  bucket: object
  early: object
  smooth: { shake?: number }
  rushhour: object
  repeat: object
  rto: object
  brim: object
  sawtooth: object
  cubic: { trip?: number; bad?: number }
  nagle: object
  states: object
  longfat: { trip?: number }
  socket: object
  chunks: object
  waiter: object
  backoff: object
  endian: object
  discover: object
  balancer: object
  lag: { ping?: number }
  fabric: object
  overlay: object
  vpn: object
  vpc: object
  rulebook: object
  match: object
  incast: object
  lift: object
  capture: object
  halving: object
  speedtest: object
  bursts: object
  change: object
  spare: object
  flooded: object
  night: object
  ceiling: {}
  narrow: {}
  inside: {}
  tails: {}
  helpers: {}
  bigger: {}
  rehearsal: {}
  saleplan: {}
  basket: {}
  dealer: {}
  sticky: {}
  staffing: {}
  coldstart: {}
  backlog: {}
  bus: {}
  saleday: {}
  hitrate: {}
  evict: {}
  oldnews: {}
  stampede: {}
  writers: {}
  onion: {}
  celebrity: {}
  coldcache: {}
  trips: {}
  replicas: {}
  shards: {}
  relocate: {}
  counter: {}
  feed: {}
  attic: {}
  reviews: {}
  services: {}
  hedge: {}
  neighbors: {}
  closer: {}
  bill: {}
  diet: {}
  garage: {}
  burglar: {}
  openings: {}
  border: {}
  keyring: {}
  moat: {}
  failsafe: {}
  stride: {}
  dentist: {}
  cracking: {}
  salted: {}
  stuffing: {}
  onetime: {}
  bound: {}
  signedin: {}
  consent: {}
  recovery: {}
  roles: {}
  depends: {}
  receipts: {}
  inject: {}
  fetcher: {}
  uploads: {}
  diary: {}
  portal: {}
  penguin: {}
  sealed: {}
  vault: {}
  leaked: {}
  supply: {}
  factory: {}
  patchday: {}
  leaknight: {}
  limits: {}
  robots: {}
  intruder: {}
  contain: {}
  forget: {}
  bounty: {}
  breakin: {}
  isup: {}
  nines: {}
  chains: {}
  mistakes: {}
  burnrate: {}
  perfect: {}
  promises: {}
  agree: {}
  golden: {}
  logbook: {}
  spanline: {}
  cardinal: {}
  zoomout: {}
  wolf: {}
  outside: {}
  tuesday: {}
  deadline: {}
  tryagain: {}
  fuse: {}
  bulkhead: {}
  shed: {}
  gracefully: {}
  outbox: {}
  partner: {}
  batches: {}
  canary: {}
  bluegreen: {}
  flags: {}
  expand: {}
  wayback: {}
  settings: {}
  friday: {}
  zones: {}
  losing: {}
  restoring: {}
  chaos: {}
  command: {}
  nofault: {}
  finale: {}
  sprout: {}
  argue: {}
  halves: {}
  leftover: {}
  fitgrid: {}
  stages: {}
  askfirst: {}
  invitation: {}
  nextup: {}
  travel: {}
  pieces: {}
  pause: {}
  painted: {}
  doorcheck: {}
  draft: {}
  saturday: {}
  derived: {}
  picture: {}
  spot: {}
  home: {}
  trail: {}
  timetravel: {}
  ghosts: {}
  liar: {}
  lastyear: {}
  tray: {}
  turnpage: {}
  lastword: {}
  asif: {}
  yesterday: {}
  twocooks: {}
  golive: {}
  midletter: {}
  kitten: {}
  fourplaces: {}
  houseguest: {}
  devtools: {}
  paid: {}
  walkthrough: {}
  cooked: {}
  feeling: {}
  suitcase: {}
  holdstill: {}
  longlist: {}
  mondaytab: {}
  whereto: {}
  dinner: {}
  rentbuy: {}
  hosts: {}
  sizes: {}
  credits: {}
  baked: {}
  survive: {}
  whose: {}
  movein: {}
  threehouses: {}
  whichcity: {}
  scopes: {}
  standby: {}
  switchover: {}
  stayhome: {}
  chatty: {}
  quietcity: {}
  shelves: {}
  prefix: {}
  multipart: {}
  signedlink: {}
  revisions: {}
  coldshelf: {}
  photovault: {}
  spares: {}
  layercake: {}
  density: {}
  reconcile: {}
  requests: {}
  probes: {}
  rolling: {}
  labels: {}
  fixpods: {}
  perphoto: {}
  memdial: {}
  helperflood: {}
  visible: {}
  badletters: {}
  eventbus: {}
  stepflow: {}
  bookline: {}
  badge: {}
  verdict: {}
  trimstar: {}
  visitor: {}
  openbucket: {}
  accounts: {}
  rotate: {}
  lastday: {}
  thebill: {}
  egress: {}
  commit: {}
  spotmarket: {}
  bored: {}
  whoordered: {}
  halve: {}
  clicked: {}
  planfirst: {}
  needs: {}
  statelock: {}
  kitchens: {}
  replaceit: {}
  fromnothing: {}
  flipover: {}
  apart: {}
  scanned: {}
  tablekeys: {}
  quota: {}
  control: {}
  oldorders: {}
  sevenways: {}
  truck: {}
  halfhalf: {}
  twoclouds: {}
  edgeof: {}
  sunny: {}
  december: {}
  dockdesk: {}
  bench: {}
  xray: {}
  glass: {}
  switchboard: {}
  composer: {}
  noteboard: {}
  onename: {}
  twoplaces: {}
  seating: {}
  filmstrip: {}
  crewdesk: {}
  lockers: {}
  nightshift: {}
  drawday: {}
  punchcard: {}
  twonotes: {}
  warmday: {}
  badday: {}
  train: {}
  threeroses: {}
  thinline: {}
  chattycalls: {}
  walls: {}
  vine: {}
  cutshop: {}
  threereaders: {}
  wirebytes: {}
  longcall: {}
  leases: {}
  howareyou: {}
  assistants: {}
  travelclock: {}
  onescreen: {}
  whohears: {}
  inenvelope: {}
  bookmarks: {}
  keylanes: {}
  conductor: {}
  powercut: {}
  lostletter: {}
  onepantry: {}
  askorcopy: {}
  questionbook: {}
  everyrose: {}
  shoulder: {}
  forgetme: {}
  lastforty: {}
  pockets: {}
  countline: {}
  warmchair: {}
  slowerplease: {}
  howmany: {}
  staysjam: {}
  dealtcards: {}
  nightbefore: {}
  caretaker: {}
  oneform: {}
  guardrails: {}
  oneorten: {}
  passport: {}
  ownshop: {}
  oneroad: {}
  followbouquet: {}
  strangeones: {}
  rehearse: {}
  maygo: {}
  onebouquet: {}
  needany: {}
  mothersday: {}
  lampwords: {}
  readorwrite: {}
  sixdesks: {}
  samelight: {}
  meetmiddle: {}
  climbladder: {}
  tinycompiler: {}
  cutmarks: {}
  patternkit: {}
  wordwalk: {}
  crowdname: {}
  samecircles: {}
  munch: {}
  indents: {}
  twolights: {}
  selfrule: {}
  derive: {}
  twotrees: {}
  tighter: {}
  whoseelse: {}
  pilecount: {}
  rulebench: {}
  descent: {}
  peekwords: {}
  firstafter: {}
  tablewalk: {}
  whofirst: {}
  tugofwar: {}
  trynotes: {}
  waitdecide: {}
  dotmoves: {}
  wholemap: {}
  twogrids: {}
  twomoves: {}
  keepgoing: {}
  onlychanged: {}
  bracketshome: {}
  handwalk: {}
  whichone: {}
  drawers: {}
  twopasses: {}
  backpacks: {}
  didyoumean: {}
  renameall: {}
  whenknown: {}
  climbtypes: {}
  guesstypes: {}
  solveunknown: {}
  onebox: {}
  whofits: {}
  maybenothing: {}
  typerules: {}
  threenames: {}
  onlyjumps: {}
  cutblocks: {}
  nowayaround: {}
  newnames: {}
  wheremeet: {}
  pileorcups: {}
  drawmap: {}
  stillneeded: {}
  whicharrives: {}
  roundandround: {}
  everyroad: {}
  maybesign: {}
  samebox: {}
  sevenwarnings: {}
  foldnow: {}
  dominofall: {}
  numbertwice: {}
  carryout: {}
  cheapsteps: {}
  housecall: {}
  cleaningorder: {}
  odosideas: {}
  shelfwalk: {}
  smalltiles: {}
  roundsinone: {}
  fourlanes: {}
  dependsweb: {}
  seafloor: {}
  treetiles: {}
  cupjuggle: {}
  colormap: {}
  whogoes: {}
  onewalk: {}
  dontwait: {}
  beatit: {}
  pileup: {}
  puttogether: {}
  gluewords: {}
  stringpull: {}
  nurserysize: {}
  holdingon: {}
  barknote: {}
  busyones: {}
  bethouse: {}
  dicehunt: {}
  smallcase: {}
  rebuildit: {}
  bornagain: {}
  lastline: {}
  weave: {}
  doorcount: {}
  howshows: {}
  luckystreak: {}
  gapfinder: {}
  whoshares: {}
  allshows: {}
  crown: {}
  courtesy: {}
  swaplock: {}
  spinsleep: {}
  biglock: {}
  readwrite: {}
  stripes: {}
  doomed: {}
  fourlegs: {}
  ordering: {}
  waitgraph: {}
  afteryou: {}
  boost: {}
  fivespoons: {}
  cue: {}
  wakeup: {}
  lostcall: {}
  lanterns: {}
  betweenrooms: {}
  curtain: {}
  scenechange: {}
  onepair: {}
  whatfirst: {}
  together: {}
  holdup: {}
  lateanswer: {}
  fewatatime: {}
  nostrings: {}
  passiton: {}
  handover: {}
  firstcome: {}
  mailboxes: {}
  assembly: {}
  snapshots: {}
  ticketoffice: {}
  notepads: {}
  reorder: {}
  happens: {}
  casloop: {}
  aba: {}
  closetogether: {}
  litmus: {}
  costumes: {}
  workspan: {}
  stealing: {}
  tournament: {}
  poolsize: {}
  badnight: {}
  openingnight: {}
  stonelaying: {}
  carsorbuses: {}
  pictureadd: {}
  oneformula: {}
  anyorder: {}
  wheretime: {}
  truckride: {}
  sixorders: {}
  onesheet: {}
  whereami: {}
  cutcrews: {}
  twohouses: {}
  orderslip: {}
  shear: {}
  phrasebook: {}
  softedges: {}
  caller: {}
  halfwait: {}
  fractal: {}
  meetagain: {}
  cpuvectors: {}
  nextcrew: {}
  roomfor: {}
  sortfirst: {}
  placeit: {}
  trolleys: {}
  boxup: {}
  rowcolumn: {}
  shelfonce: {}
  wideroad: {}
  forgets: {}
  turnit: {}
  tablewait: {}
  onebowl: {}
  linebowl: {}
  whisper: {}
  nokey: {}
  nochat: {}
  othersum: {}
  colorcount: {}
  oneleft: {}
  ribbons: {}
  keepgood: {}
  neighborheat: {}
  sortnet: {}
  mostlynothing: {}
  waves: {}
  snow: {}
  roofwalk: {}
  labelread: {}
  stopclock: {}
  fewdigits: {}
  onetrip: {}
  busylight: {}
  warmhall: {}
  findbrake: {}
  tablefish: {}
  tiled: {}
  pulse: {}
  layerlists: {}
  modelfits: {}
  smallsteps: {}
  fillbus: {}
  chathall: {}
  threelines: {}
  neighborhall: {}
  splitwall: {}
  ringsum: {}
  cutmodel: {}
  shareshop: {}
  darkhall: {}
  bighall: {}
  stickynote: {}
  threeweeks: {}
  twogreens: {}
  robotday: {}
  exitcodes: {}
  standstill: {}
  bisectline: {}
  monthride: {}
  whowakes: {}
  emptyroom: {}
  wiring: {}
  pantry: {}
  twelvecooks: {}
  sweeper: {}
  touched: {}
  tenminutes: {}
  nets: {}
  turnstile: {}
  moody: {}
  mutants: {}
  heavypile: {}
  lineup: {}
  gatekeeper: {}
  gateplan: {}
  threestations: {}
  samebytes: {}
  threenumbers: {}
  movinglabel: {}
  stationsigns: {}
  matkey: {}
  meltingkey: {}
  partslist: {}
  darkride: {}
  twelvecabins: {}
  twocables: {}
  firstcabin: {}
  switchinside: {}
  tworooms: {}
  waydown: {}
  fridayplan: {}
  fivenumbers: {}
  littleslaw: {}
  driftwatch: {}
  previews: {}
  firsterror: {}
  sickrobot: {}
  signature: {}
  wholeline: {}
  eleven: {}
  boxpack: {}
  fingerprint: {}
  heatsong: {}
  fourways: {}
  wrongcommand: {}
  stickies: {}
  meetingpoint: {}
  bothwrote: {}
  replay: {}
  tidyup: {}
  concert: {}
  threecopies: {}
  cutrequest: {}
  threehistories: {}
  whodecides: {}
  leakclock: {}
  bothminds: {}
  badwish: {}
  napkin: { gb?: number }
  triptime: { home?: Site; rounds?: number; copies?: number }
  chatter: {}
  reasons: {}
  firstnight: {}
  bigbox: { sites?: number }
  deaddisks: { disks?: number }
  remembers: {}
  whosays: { dark?: boolean }
  diskshare: {}
  brainaway: { away?: number }
  cellular: {}
  startorder: {}
  wallsketch: {}
  tailwrite: {}
  flushstack: { room?: number }
  maybehere: {}
  nightmerge: {}
  starhome: {}
  threeanswers: { read?: number; write?: number; slow?: boolean }
  ownstore: {}
  closefiles: {}
  manylanes: { lanes?: number; by?: 'site' | 'star' | 'any' }
  uptodate: {}
  teamread: {}
  midnightlog: { dead?: boolean }
  threemarks: {}
  councilmap: {}
  truthtree: {}
  leaseline: {}
  sleepyguard: {}
  watchers: {}
  councilload: {}
  pointing: {}
  waitline: {}
  chunkup: {}
  askdesk: {}
  sixofnine: {}
  repairrace: {}
  boxesfull: {}
  breakfast: {}
  rackplace: {}
  movework: {}
  threesteps: {}
  lastone: {}
  heavykey: {}
  askplan: {}
  packit: {}
  wholesky: {}
  twoclocks: {}
  buckets: {}
  closedoor: {}
  photofloat: {}
  ringonce: {}
  tworivers: {}
  sixtyseconds: {}
  tenfold: {}
  kingdoms: {}
  leaderhome: {}
  honestclock: {}
  hybrid: {}
  pastread: {}
  tworealms: {}
  sunnydays: {}
  fivetables: {}
  turnedview: {}
  whereindex: {}
  fortyasked: {}
  lyingcopy: {}
  noworlater: {}
  rebuildview: {}
  millionmap: {}
  cachelayers: {}
  stepdiary: {}
  millionalarms: {}
  stepfour: {}
  humanreply: {}
  midway: {}
  tenthousand: {}
  ninedays: {}
  manyrestarts: {}
  snowedin: {}
  whatmissed: {}
  satwindow: {}
  typingtogether: {}
  numberblocks: {}
  checkhome: {}
  elevendays: {}
  snownotes: {}
  twoversions: {}
  fieldnumbers: {}
  movinghouse: {}
  darkcompare: {}
  onemountain: {}
  splitfull: {}
  switchoff: {}
  springcatalog: {}
  everystate: {}
  thousandnights: {}
  anystory: {}
  emptycellar: {}
  oneless: {}
  fiveminutes: {}
  firstlight: {}
  rumorround: {}
  watcherround: {}
  doubtline: {}
  hashtree: {}
  phonering: {}
  coinphoto: {}
  halfshares: {}
  sensorwoods: {}
  twohills: {}
  stubbornroom: {}
  promisekeepers: {}
  liarcouncil: {}
  overlapgroups: {}
  blockdigger: {}
  bankledger: {}
  dsOffice: {}
  dsStreet: {}
  dsGrowth: {}
  dsHandful: {}
  dsMorning: {}
  dsMiddle: {}
  dsGrow: {}
  dsCoins: {}
  dsShrink: {}
  dsHalve: {}
  dsFold: {}
  dsKnots: {}
  dsBoth: {}
  dsRing: {}
  dsPieces: {}
  dsFree: {}
  dsUndo: {}
  dsLine: {}
  dsFull: {}
  dsTwo: {}
  dsEnds: {}
  dsNoon: {}
  dsHash: {}
  dsBirthday: {}
  dsStrings: {}
  dsCrowd: {}
  dsGhost: {}
  dsLoad: {}
  dsMix: {}
  dsLists: {}
  dsCoat: {}
  dsOrder: {}
  dsHood: {}
  dsNest: {}
  dsMove: {}
  dsLru: {}
  dsFamily: {}
  dsWalks: {}
  dsAsk: {}
  dsPlant: {}
  dsPrune: {}
  dsRange: {}
  dsCrooked: {}
  dsTurn: {}
  dsLean: {}
  dsKinds: {}
  dsPaint: {}
  dsDrawers: {}
  dsDice: {}
  dsFame: {}
  dsSkip: {}
  dsRank: {}
  dsNext: {}
  dsPlaces: {}
  dsClimb: {}
  dsSink: {}
  dsPileUp: {}
  dsMind: {}
  dsBest: {}
  dsHalves: {}
  dsWords: {}
  dsSuggest: {}
  dsSqueeze: {}
  dsForks: {}
  dsParcel: {}
  dsEndings: {}
  dsGap: {}
  dsLetter: {}
  dsTally: {}
  dsCorners: {}
  dsLadder: {}
  dsFloors: {}
  dsPath: {}
  dsLater: {}
  dsStickers: {}
  dsVisits: {}
  dsMap: {}
  dsMatrix: {}
  dsPacked: {}
  dsTrip: {}
  dsWaiting: {}
  dsMaze: {}
  dsFirst: {}
  dsSame: {}
  dsSmaller: {}
  dsShortcut: {}
  dsClues: {}
  dsSwitches: {}
  dsLights: {}
  dsBoxes: {}
  dsTide: {}
  dsDownstairs: {}
  dsAlarms: {}
  dsPrints: {}
  dsFourRows: {}
  dsRuns: {}
  dsFairHand: {}
  dsBags: {}
  dsLoudest: {}
  dsWide: {}
  dsSplit: {}
  dsLeaves: {}
  dsPiles: {}
  dsVersions: {}
  dsSquares: {}
  dsKeys: {}
  dsWhich: {}
  alPiles: {}
  dsOneDay: {}
  alHighest: {}
  alPromise: {}
  alSquares: {}
  alTrue: {}
  alPairs: {}
  alBreak: {}
  alClock: {}
  alMissing: {}
  alFar: {}
  alStarts: {}
  alLoops: {}
  alDouble: {}
  alLuck: {}
  alHalves: {}
  alRequests: {}
  alCurtain: {}
  alOff: {}
  alHalf: {}
  alVan: {}
  alFirst: {}
  alStride: {}
  alPeak: {}
  alOrder: {}
  alAsk: {}
  alInsert: {}
  alSelect: {}
  alMess: {}
  alBubble: {}
  alStable: {}
  alShell: {}
  alMirror: {}
  alCycles: {}
  alTrust: {}
  alPile: {}
  alTwice: {}
  alRods: {}
  alOrders: {}
  alMemo: {}
  alMerge: {}
  alNotes: {}
  alFloors: {}
  alSplit: {}
  alTaste: {}
  alRuns: {}
  alMaster: {}
  alThree: {}
  alPart: {}
  alStars: {}
  alUnlucky: {}
  alQuick: {}
  alDice: {}
  alShuffle: {}
  alPick: {}
  alFlag: {}
  alWall: {}
  alGuard: {}
  alDigits: {}
  alCount: {}
  alBoxes: {}
  alLetters: {}
  alReal: {}
  alTable: {}
  alNear: {}
  alEnds: {}
  alMelt: {}
  alStage: {}
  alRubber: {}
  alWindow: {}
  alRooms: {}
  alMiddle: {}
  alRipple: {}
  alJugs: {}
  alDeep: {}
  alCrumbs: {}
  alTwo: {}
  alTimes: {}
  alBoth: {}
  alDress: {}
  alNearest: {}
  alPrice: {}
  alRounds: {}
  alSettled: {}
  alNose: {}
  alChange: {}
  alWide: {}
  alBack: {}
  alActs: {}
  alCoins: {}
  alLate: {}
  alSwap: {}
  alGrow: {}
  alRopes: {}
  alBag: {}
  alNames: {}
  alQueens: {}
  alLock: {}
  alTight: {}
  alStop: {}
  alMeet: {}
  alDoors: {}
  alSeats: {}
  alUntie: {}
  alCents: {}
  alStairs: {}
  alTrunk: {}
  alStreets: {}
  alClimb: {}
  alWords: {}
  alWhich: {}
  alTrace: {}
  cyPromises: {}
  cyVisitors: {}
  cyWorth: {}
  cyPlan: {}
  cyTree: {}
  cyAnnoy: {}
  cySummit: {}
  cyShift: {}
  cyPad: {}
  cyTwice: {}
  cyDice: {}
  cyStir: {}
  cyBird: {}
  cyFlip: {}
  cyPrint: {}
  cyTwins: {}
  cyClock: {}
  cyBox: {}
  cySign: {}
  cyMiddle: {}
  cyYears: {}
  cyTabs: {}
  cyPlaces: {}
  cyPolicy: {}
  cyForge: {}
  cyLayers: {}
  cyBand: {}
  cyClean: {}
  cyOverflow: {}
  cyReturn: {}
  cyShuffle: {}
  cyFuzz: {}
  cyWorm: {}
  cyRooms: {}
  cySafe: {}
  cyRadio: {}
  cyRace: {}
  cyDoorman: {}
  cyTunnel: {}
  cyMail: {}
  cyPush: {}
  cyFriday: {}
  cyBook: {}
  cyRate: {}
  cyNormal: {}
  cyBait: {}
  cyWalls: {}
  cyClocks: {}
  cyHour: {}
  cyTrail: {}
  cyEnvelope: {}
  cyShops: {}
  cyFace: {}
  cyNames: {}
  cyAsk: {}
  cyDots: {}
  cyLess: {}
  cyCoin: {}
  cyNoise: {}
  cyPieces: {}
  cyCave: {}
  cyRatchet: {}
  cyForget: {}
}
export type Sort = 'bubble' | 'insertion' | 'selection' | 'merge' | 'quick' | 'heap'
export type Shape = 'mixed' | 'sorted' | 'nearly' | 'backward' | 'few'
export type Way = 'bfs' | 'dfs' | 'dijkstra' | 'astar'
export type Policy = 'fifo' | 'short' | 'left' | 'turns' | 'levels'
export type Evict = 'fifo' | 'lru' | 'clock' | 'best'
export type Program = 'count' | 'locked' | 'atomic' | 'flags' | 'fenced' | 'seat' | 'sure' | 'swap'
export type Circuit = 'free' | 'half' | 'full' | 'xor' | 'pick' | 'latch' | 'ripple' | 'nand'
export type Walk = 'rows' | 'columns' | 'blocks' | 'random' | 'pair'
export type Story = 'dirty' | 'report' | 'phantom' | 'lost' | 'doctors'
export type SimName = keyof Sims

// The name of each simulator, what it does, and the numbers its goals can use.
export const sims: Record<SimName, { name: string; about: string; course: string; numbers: string }> = {
  robotStudio: {
    name: 'Robot lab',
    about: 'Sample signals, schedule tasks, steer a rover, solve a reach and reroute around obstacles.',
    course: 'Robotics and Embedded Systems',
    numbers: 'column row',
  },
  unixStudio: {
    name: 'Unix lab',
    about: 'Follow a file descriptor, close a pipe, fault in a page and diagnose CPU throttling.',
    course: 'Linux and Unix Internals',
    numbers: 'column row',
  },
  qaStudio: {
    name: 'Testing lab',
    about: 'Probe fare rules, shrink a failure, catch a race and schedule a test suite.',
    course: 'Software Testing',
    numbers: 'column row',
  },
  rlStudio: {
    name: 'Rover lab',
    about: 'Drive a rover, plan a route, train an agent and inspect its decisions.',
    course: 'Reinforcement Learning',
    numbers: 'column row',
  },
  nlpStudio: {
    name: 'Language lab',
    about: 'Type a message, inspect its tokens, trace attention and compare translations.',
    course: 'Natural Language Processing',
    numbers: 'column row',
  },
  irStudio: {
    name: 'Night sky search lab',
    about: 'Index your own text, debug a phrase, tune BM25 and evaluate the results.',
    course: 'Information Retrieval and Search Engines',
    numbers: 'column row',
  },
  vecStudio: {
    name: 'Vector search studio',
    about: 'Move a query, walk a graph, fuse ranked lists and replay a delayed index.',
    course: 'Vector Databases',
    numbers: 'column row',
  },
  recStudio: {
    name: 'Recommendation studio',
    about: 'Build a bookshelf, retrain a reader profile and compare exploration policies.',
    course: 'Recommendation Systems',
    numbers: 'column row',
  },
  cvStudio: {
    name: 'Computer vision studio',
    about: 'Inspect pixels, change filters and compare two camera settings.',
    course: 'Computer Vision',
    numbers: 'column row',
  },
  nnSurface: {
    name: 'Neural network laboratory',
    about: 'Probe a response surface or wire, edit and train your own classifier.',
    course: 'Neural Networks',
    numbers: 'column row',
  },
  saPath: {
    name: 'Critical path',
    about: 'Overlap two independent reads, then wait at the join.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  saCosts: {
    name: 'Break-even desk',
    about: 'Balance a fixed investment against a recurring bill.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  saRipple: {
    name: 'Change ripple',
    about: 'Contain a change before every downstream module needs a patch.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  saMatrix: {
    name: 'Mixed releases',
    about: 'Roll a writer and its readers forward independently.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  saLedger: {
    name: 'Replay ledger',
    about: 'Trace duplicates and gaps in an ordered stream of changes.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  saQueue: {
    name: 'Burst and drain',
    about: 'Follow a burst through eight turns of a bounded work queue.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  saReserve: {
    name: 'Reserved capacity',
    about: 'Share a finite pool while protecting urgent work.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  saCanary: {
    name: 'Canary microscope',
    about: 'Compare the small trial group with the whole release.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  saAccess: {
    name: 'Permission grid',
    about: 'Constrain a role by ownership and the active scope.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  saTests: {
    name: 'Rehearsal budget',
    about: 'Combine focused checks to cover three risks within a time limit.',
    course: 'Software Architecture',
    numbers: 'value cost input',
  },
  dispatch: {
    name: 'Dispatch loop',
    about: 'Trace lookups and stop a runaway agent.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  contract: {
    name: 'Tool contract',
    about: 'Check a room, hold a slot and authorize a booking.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  planner: {
    name: 'Travel planner',
    about: 'Schedule dependent tasks across workers.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  pack: {
    name: 'Context packer',
    about: 'Fit evidence and answer space into a token budget.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  approval: {
    name: 'Approval desk',
    about: 'Bind consent to a specific transfer.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  retry: {
    name: 'Retry timeline',
    about: 'Lose a reply and recover a receipt.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  council: {
    name: 'Evidence council',
    about: 'Count independent sources behind a vote.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  evaluator: {
    name: 'Release evaluator',
    about: 'Compare automation policies on shifting tickets.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'resolved',
  },
  enroll: {
    name: 'Enrollment desk',
    about: 'Design a key and test a candidate row.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  pipelineRows: {
    name: 'Query pipeline',
    about: 'Filter and sort receipts one stage at a time.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  pairing: {
    name: 'Join workshop',
    about: 'Watch outer joins preserve unmatched buyers.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  report: {
    name: 'Report builder',
    about: 'Compare grouped and running totals.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  pool: {
    name: 'Buffer pool',
    about: 'Play a page trace through LRU and FIFO.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  leaves: {
    name: 'B+ tree explorer',
    about: 'Trace leaf scans and covering indexes.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  costs: {
    name: 'Plan cost lab',
    about: 'Test plan estimates against observed costs.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  checkout: {
    name: 'Checkout race',
    about: 'Interleave writes from two clients.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  restore: {
    name: 'Recovery log',
    about: 'Restore stock to a chosen commit boundary.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  routing: {
    name: 'Replica router',
    about: 'Find a fast copy after a regional outage.',
    course: 'Databases & Management',
    numbers: 'resolved',
  },
  incident: {
    name: 'System design incidents',
    about: 'Undo a late charge, recover a missing post or try any of eight incident drills.',
    course: 'System Design Interviews',
    numbers: 'resolved',
  },
  net: {
    name: 'Neural network builder',
    about: 'Add layers and neurons, cut connections, change weights and watch it learn.',
    course: 'Machine Learning',
    numbers: 'accuracy loss epochs cuts layers neurons',
  },
  hill: {
    name: 'Downhill',
    about: 'Drop a ball on a landscape and let gradient descent roll it.',
    course: 'Machine Learning',
    numbers: 'height steps lost',
  },
  curve: {
    name: 'Curve fitter',
    about: 'Place points and bend a curve through them. New data shows if it learned too much.',
    course: 'Machine Learning',
    numbers: 'known fresh degree loss points',
  },
  groups: {
    name: 'Neighbors and groups',
    about: 'Move centers, place points and see who belongs together.',
    course: 'Machine Learning',
    numbers: 'k moves spread settled votes',
  },
  cuts: {
    name: 'Grow a decision tree',
    about: 'Cut the map into boxes, one question at a time.',
    course: 'Machine Learning',
    numbers: 'boxes mixed known fresh',
  },
  piles: {
    name: 'Move the cutoff',
    about: 'Slide a cutoff through two piles and see what you catch and what you miss.',
    course: 'Machine Learning',
    numbers: 'precision recall f1 accuracy misses alarms cost',
  },
  shadow: {
    name: 'Cast a shadow',
    about: 'Turn a line until the shadows of the points spread out the most.',
    course: 'Machine Learning',
    numbers: 'kept',
  },
  attend: {
    name: 'Attention mixer',
    about: 'Point a question at some words and see how their colors blend.',
    course: 'Large Language Models',
    numbers: 'top first last',
  },
  babble: {
    name: 'Train a tiny writer',
    about: 'Give it a text of your own and let it write. Change its memory and its temperature.',
    course: 'Large Language Models',
    numbers: 'words order copied heat',
  },
  build: {
    name: 'Build a language model',
    about: 'Choose layers, width and heads, and see what they cost in memory.',
    course: 'Large Language Models',
    numbers: 'params weights cache total heads bits users',
  },
  vectors: {
    name: 'Arrow lab',
    about: 'Move arrows and see their dot product, their angle and their nearest words.',
    course: 'Large Language Models',
    numbers: 'dot cosine angle found place',
  },
  raft: {
    name: 'Elect a leader',
    about: 'Crash servers, split the network and watch Raft recover.',
    course: 'Distributed Systems',
    numbers: 'leader leaders term saved down behind',
  },
  ring: {
    name: 'Ring of servers',
    about: 'Add and remove servers and see which keys have to move.',
    course: 'Distributed Systems',
    numbers: 'servers copies moved most',
  },
  quorum: {
    name: 'Copies that vote',
    about: 'Write to some copies, read from others and turn a few off.',
    course: 'Distributed Systems',
    numbers: 'n w r writes reads old failed down',
  },
  clocks: {
    name: 'Draw a history',
    about: 'Send messages between three servers and let their clocks count.',
    course: 'Distributed Systems',
    numbers: 'events sends together top',
  },
  queue: {
    name: 'Waiting line',
    about: 'Change arrivals, workers and room, and watch the line grow or shrink.',
    course: 'Distributed Systems',
    numbers: 'busy wait slow dropped line servers served',
  },
  merge: {
    name: 'Two phones offline',
    about: 'Change the same thing on two phones, then let them meet.',
    course: 'Distributed Systems',
    numbers: 'same lost changes merges',
  },
  storm: {
    name: 'Retry storm',
    about: 'A thousand clients try again. Choose how they wait.',
    course: 'Distributed Systems',
    numbers: 'peak calls finished',
  },
  code: {
    name: 'Code simulator',
    about: 'Edit real Python and step through it, forward and backward.',
    course: 'DSA to Pass Interviews',
    numbers: 'ended failed steps answer edited',
  },
  sorts: {
    name: 'Sorting race',
    about: 'Two algorithms sort the same bars, step by step.',
    course: 'DSA to Pass Interviews',
    numbers: 'left right done',
  },
  maze: {
    name: 'Find the way',
    about: 'Build walls and mud, and see how four searches explore the map.',
    course: 'DSA to Pass Interviews',
    numbers: 'seen cost found walls',
  },
  tree: {
    name: 'Tree builder',
    about: 'Insert and remove keys, and watch the tree take shape.',
    course: 'DSA to Pass Interviews',
    numbers: 'height keys steps',
  },
  hash: {
    name: 'Hash table',
    about: 'Type keys, choose a hash and see where they land.',
    course: 'DSA to Pass Interviews',
    numbers: 'keys buckets longest load',
  },
  calls: {
    name: 'Tree of calls',
    about: 'See a recursion unfold, with and without a memory.',
    course: 'DSA to Pass Interviews',
    numbers: 'calls n saved',
  },
  queens: {
    name: 'Safe queens',
    about: 'Place queens yourself, or watch the search try and step back.',
    course: 'DSA to Pass Interviews',
    numbers: 'queens clashes tries solved',
  },
  sched: {
    name: 'Run the scheduler',
    about: 'Change jobs, rules and time slices, and compare the waiting times.',
    course: 'Operating Systems',
    numbers: 'wait response turnaround switches worst',
  },
  paging: {
    name: 'Too few frames',
    about: 'Ask for pages in any order and see which one has to go.',
    course: 'Operating Systems',
    numbers: 'faults hits frames asks',
  },
  threads: {
    name: 'You are the scheduler',
    about: 'Decide which thread moves next, and find the order that breaks it.',
    course: 'Operating Systems',
    numbers: 'done wrong tried broken',
  },
  dine: {
    name: 'Dinner with too few forks',
    about: 'Everyone needs two forks. Find a rule that never gets stuck.',
    course: 'Operating Systems',
    numbers: 'stuck meals least',
  },
  heap: {
    name: 'Memory blocks',
    about: 'Hand out and free memory, and see the holes appear.',
    course: 'Operating Systems',
    numbers: 'free largest holes failed blocks wasted',
  },
  disk: {
    name: 'Move the disk head',
    about: 'Place requests on the tracks and pick the order in which they’re served.',
    course: 'Operating Systems',
    numbers: 'travel asks longest',
  },
  translate: {
    name: 'Address translator',
    about: 'Flip the bits of an address and follow it through the page table.',
    course: 'Operating Systems',
    numbers: 'fault hits asked frame stored',
  },
  gates: {
    name: 'Circuit board',
    about: 'Wire up logic gates and flip the switches.',
    course: 'Computer Architecture',
    numbers: 'gates wires match lit on',
  },
  cpu: {
    name: 'Tiny processor',
    about: 'Write assembly and watch registers and memory change.',
    course: 'Computer Architecture',
    numbers: 'halted steps r1 r2 r3 edited failed',
  },
  pipe: {
    name: 'Pipeline',
    about: 'Send instructions through five stages and see where they get stuck.',
    course: 'Computer Architecture',
    numbers: 'cycles stalls flushed count',
  },
  cache: {
    name: 'Cache map',
    about: 'Walk through a matrix and watch each access hit or miss.',
    course: 'Computer Architecture',
    numbers: 'hits misses rate size ways block',
  },
  bits: {
    name: 'Bit board',
    about: 'Flip bits and read the same pattern in different ways.',
    course: 'Computer Architecture',
    numbers: 'value ones',
  },
  cohere: {
    name: 'Three cores, one line',
    about: 'Let three cores read and write, and follow the state of each copy.',
    course: 'Computer Architecture',
    numbers: 'messages owners sharers actions free',
  },
  predict: {
    name: 'Guess the branch',
    about: 'Draw a pattern of branches and see how well a predictor learns it.',
    course: 'Computer Architecture',
    numbers: 'right wrong rate',
  },
  sql: {
    name: 'Query in slow motion',
    about: 'Edit a query and see the table after every stage.',
    course: 'CS Concepts for Technical Interviews',
    numbers: 'rows edited failed answer',
  },
  tcp: {
    name: 'Lossy network',
    about: 'Send packets, lose a few and watch TCP repair the gap.',
    course: 'CS Concepts for Technical Interviews',
    numbers: 'time sent lost window arrived',
  },
  tx: {
    name: 'Two transactions',
    about: 'Mix the steps of two transactions and change the isolation level.',
    course: 'CS Concepts for Technical Interviews',
    numbers: 'wrong done aborted level',
  },
  robot: {
    name: 'Robot with rules',
    about: 'Put three rules in order and see how far a delivery robot gets.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'delivered steps stranded bumps boxes inway done',
  },
  loop: {
    name: 'Agent loop',
    about: 'Choose the tools, step through the messages and hide one of them.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'steps sent proof person unsure limit repeats tools asked',
  },
  ideas: {
    name: 'Search for an idea',
    about: 'Make 24 from four numbers, with one idea at a time or several.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'solved width tried depth',
  },
  repair: {
    name: 'Coding agent',
    about: 'Decide which tests an agent sees, and find out what it does with them.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'tries shown accepted hidden trap',
  },
  web: {
    name: 'Agent in the browser',
    about: 'Let an agent fill in a page that changes while it works.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'booked wrong deleted lost looks seconds',
  },
  form: {
    name: 'Tool definition',
    about: 'Write the rules for a tool until every bad call is sent back.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'blocked kept rules',
  },
  mcp: {
    name: 'MCP on the wire',
    about: 'List tools, call them and read each message.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'sent booked errors refused fresh known asked',
  },
  window: {
    name: 'Context window',
    about: 'Plan a trip in a limited window and see what gets forgotten.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'turn over peak sent knows lost finished',
  },
  search: {
    name: 'Search for an agent',
    about: 'Compare search by words and by meaning, and keep closed files out.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'place found leaks shown noise',
  },
  permit: {
    name: 'Permission desk',
    about: 'Decide what an agent may do alone, and live with it for a day.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'asks harm stopped done waved',
  },
  attack: {
    name: 'Injection range',
    about: 'Send a hundred attacks at an assistant and build the walls.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'hits work hard walls legs',
  },
  durable: {
    name: 'Pull the plug',
    about: 'Crash a booking halfway through and see who paid twice.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'charges mails seats crashes redone done undone broken',
  },
  plan: {
    name: 'Plan board',
    about: 'Link jobs, add workers and find the chain that decides.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'minutes workers links longest stuck idle',
  },
  team: {
    name: 'Team of agents',
    about: 'Connect agents and see what the talking costs.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'minutes tokens messages team share alone lost links',
  },
  spans: {
    name: 'Trace of a run',
    about: 'Find out where the seconds and the cents go.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'seconds cents kept turns changes',
  },
  trials: {
    name: 'Test it again',
    about: 'Compare two versions, or ask for the same result many times.',
    course: 'AI Agents and Agentic Systems',
    numbers: 'tests n sure wrong rate k all',
  },
  rooms: {
    name: 'Cleaning robot',
    about: 'Three robots clean the same office. They differ in what they know about it.',
    course: 'Artificial Intelligence',
    numbers: 'dirty steps cleaned points stopped clean',
  },
  jugs: {
    name: 'Two jugs',
    about: 'Pour water until one jug holds the right amount, with a map of all states.',
    course: 'Artificial Intelligence',
    numbers: 'moves goal best states never',
  },
  slide: {
    name: 'Sliding puzzle',
    about: 'Solve it yourself, or compare how far three searches have to look.',
    course: 'Artificial Intelligence',
    numbers: 'moves solved opened length tried guess',
  },
  atlas: {
    name: 'Route finder',
    about: 'Search a map town by town, with and without a guess, and add traffic jams.',
    course: 'Artificial Intelligence',
    numbers: 'opened cost best extra factor way jams found',
  },
  peaks: {
    name: 'Hill climbing',
    about: 'Climb in the fog: only upward, with new starts, or with steps down on purpose.',
    course: 'Artificial Intelligence',
    numbers: 'height top steps tries stuck rate reach',
  },
  tour: {
    name: 'Round trip',
    about: 'Untangle a trip through a dozen cities and compare it with the shortest one.',
    course: 'Artificial Intelligence',
    numbers: 'length over crossings cities moves best',
  },
  evolve: {
    name: 'Evolving walkers',
    about: 'Breed walkers that find their way around walls without ever seeing them.',
    course: 'Artificial Intelligence',
    numbers: 'generation left solved variety change',
  },
  branches: {
    name: 'Game tree',
    about: 'Change the ends of a small game and see which move is best, and what can be skipped.',
    course: 'Artificial Intelligence',
    numbers: 'value best seen skipped edited',
  },
  four: {
    name: 'Four in a row',
    about: 'Play against a computer that looks ahead or plays random games in its head.',
    course: 'Artificial Intelligence',
    numbers: 'won lost moves depth plays looked tries',
  },
  regions: {
    name: 'Color a map',
    about: 'Give neighbors different colors, by hand or with a search that thinks ahead.',
    course: 'Artificial Intelligence',
    numbers: 'colored clashes tries backs colors done impossible',
  },
  exams: {
    name: 'Exam timetable',
    about: 'Move exams until nobody has two at the same time.',
    course: 'Artificial Intelligence',
    numbers: 'clashes slots moves wishes free',
  },
  truth: {
    name: 'Table of worlds',
    about: 'Write down what you know and see which worlds are left.',
    course: 'Artificial Intelligence',
    numbers: 'rows left follows clash sentences',
  },
  rules: {
    name: 'Rule engine',
    about: 'Change the rules, and reason from facts to conclusions or back.',
    course: 'Artificial Intelligence',
    numbers: 'known fired asked goal reached rules',
  },
  mines: {
    name: 'Minefield',
    about: 'Open squares that are safe for certain, and find the best bet when nothing is.',
    course: 'Artificial Intelligence',
    numbers: 'opened boom certain left odds won least',
  },
  blocks: {
    name: 'Blocks and plans',
    about: 'Stack blocks in the right order, or let a planner do it.',
    course: 'Artificial Intelligence',
    numbers: 'moves best done opened',
  },
  screen: {
    name: 'A test for something rare',
    about: 'Follow a thousand people through a test that’s wrong now and then.',
    course: 'Artificial Intelligence',
    numbers: 'rare chance flagged missed tests alarms catches',
  },
  belief: {
    name: 'Causes and clues',
    about: 'Say what you saw and watch the chances of all causes change.',
    course: 'Artificial Intelligence',
    numbers:
      'cloudy sprinkler rain wet burglar quake alarm call news battery fuel dark dead gauge seen forced samples kept off',
  },
  locate: {
    name: 'Lost in a hallway',
    about: 'A robot works out where it is from doors and walls.',
    course: 'Artificial Intelligence',
    numbers: 'sure right looks steps slip good found',
  },
  swarm: {
    name: 'A swarm of guesses',
    about: 'Hundreds of guesses follow a robot through a room.',
    course: 'Artificial Intelligence',
    numbers: 'off share steps dots lights moved found',
  },
  track: {
    name: 'Follow the car',
    about: 'Weigh a shaky sensor against a prediction, and drive through a tunnel.',
    course: 'Artificial Intelligence',
    numbers: 'error raw gain trust auto tunnel noise',
  },
  worth: {
    name: 'What every place is worth',
    about: 'Let the value of gold and pits spread over a small world.',
    course: 'Artificial Intelligence',
    numbers: 'rounds settled start steps home pits slip later price',
  },
  learner: {
    name: 'Learning by trying',
    about: 'A robot finds the gold through trial and error, or something else that pays.',
    course: 'Artificial Intelligence',
    numbers: 'rounds home best steps points loops explore',
  },
  slots: {
    name: 'Four slot machines',
    about: 'Stay with the favorite or try another? Four ways to choose.',
    course: 'Artificial Intelligence',
    numbers: 'pulls won lost best tested',
  },
  stencil: {
    name: 'A window on a picture',
    about: 'Change nine numbers and see which lines they find.',
    course: 'Artificial Intelligence',
    numbers: 'sum lit strong empty ink edited',
  },
  fool: {
    name: 'Fool a network',
    about: 'Change every pixel a little, by chance or on purpose.',
    course: 'Artificial Intelligence',
    numbers: 'says sure wrong strength random',
  },
  fair: {
    name: 'Fair to whom?',
    about: 'Set the bar for loans in two groups and compare what fair could mean.',
    course: 'Artificial Intelligence',
    numbers: 'gap miss profit same a b',
  },
  glance: {
    name: 'Where the eye goes',
    about: 'Make parts of a screen bigger or louder and watch what people see first.',
    course: 'UI/UX Principles',
    numbers: 'first second third share loud button total',
  },
  gather: {
    name: 'What belongs together',
    about: 'Move labels closer to their fields, or draw a frame around them.',
    course: 'UI/UX Principles',
    numbers: 'inside between right tall frame',
  },
  align: {
    name: 'Line them up',
    about: 'Push six parts of a page until their edges agree.',
    course: 'UI/UX Principles',
    numbers: 'edges way snap',
  },
  legible: {
    name: 'A page to read',
    about: 'Set the size, the line length and the line height of a short story.',
    course: 'UI/UX Principles',
    numbers: 'size letters height contrast trouble',
  },
  tint: {
    name: 'Contrast on a sign',
    about: 'Mix two colors, measure their contrast, and take the sign out into the sun.',
    course: 'UI/UX Principles',
    numbers: 'ratio hue light strength sun text',
  },
  palette: {
    name: 'Colors through other eyes',
    about: 'See a status board the way a color-blind person does.',
    course: 'UI/UX Principles',
    numbers: 'alike worst most signs words',
  },
  aim: {
    name: 'Hit the target',
    about: 'How size and distance decide how fast and how surely people press.',
    course: 'UI/UX Principles',
    numbers: 'ms missed wrong size far gap',
  },
  stove: {
    name: 'Which knob?',
    about: 'Turn a knob, see which burner gets hot, and rebuild the stove.',
    course: 'UI/UX Principles',
    numbers: 'wrong labels hot',
  },
  menu: {
    name: 'Find it on the menu',
    about: 'Follow the eye through 40 entries, in four kinds of order.',
    course: 'UI/UX Principles',
    numbers: 'n tenths looks groups',
  },
  wait: {
    name: 'Waiting for an answer',
    about: 'Choose what a slow screen shows, and see who gives up.',
    course: 'UI/UX Principles',
    numbers: 'left again seconds answer stay',
  },
  ease: {
    name: 'Bring it to a stop',
    about: 'Shape a movement with its duration and its curve.',
    course: 'UI/UX Principles',
    numbers: 'ms starts lands over calm',
  },
  oops: {
    name: 'A hundred days of slips',
    about: 'Compare a question, an undo button and a trash can.',
    course: 'UI/UX Principles',
    numbers: 'day lost clicks each',
  },
  sitemap: {
    name: 'Build the menu',
    about: 'Sort the pages of a city website and see who finds them.',
    course: 'UI/UX Principles',
    numbers: 'found words least moved',
  },
  cards: {
    name: 'Sort the cards',
    about: 'Let up to 30 people sort nine cards and look for groups.',
    course: 'UI/UX Principles',
    numbers: 'people groups cut sure',
  },
  seek: {
    name: 'A shop’s search box',
    about: 'Type like real people do, with typos and other words.',
    course: 'UI/UX Principles',
    numbers: 'found here typos words parts',
  },
  funnel: {
    name: 'A thousand buyers',
    about: 'Take fields out of a checkout and watch who makes it to the end.',
    course: 'UI/UX Principles',
    numbers: 'paid asks account surprise stages',
  },
  nag: {
    name: 'When to speak up',
    about: 'See letter by letter when a form complains.',
    course: 'UI/UX Principles',
    numbers: 'early late stale sum',
  },
  moods: {
    name: 'The forgotten screens',
    about: 'Empty, loading, no signal: draw the states nobody thought of.',
    course: 'UI/UX Principles',
    numbers: 'done stuck',
  },
  focus: {
    name: 'Shopping without a mouse',
    about: 'Buy a shoe with Tab and Enter, then clear the way.',
    course: 'UI/UX Principles',
    numbers: 'presses bought skip ring reach',
  },
  hear: {
    name: 'Listen to the page',
    about: 'Hear a recipe the way a screen reader reads it.',
    course: 'UI/UX Principles',
    numbers: 'unclear heads seconds fixed',
  },
  widths: {
    name: 'Pull the edge',
    about: 'Make the window narrower and find the point where the page breaks.',
    course: 'UI/UX Principles',
    numbers: 'width columns spill zoom folded',
  },
  thumb: {
    name: 'Within thumb’s reach',
    about: 'Place three buttons on a phone that’s held in one hand.',
    course: 'UI/UX Principles',
    numbers: 'buy search remove left apart',
  },
  locale: {
    name: 'One screen, six languages',
    about: 'German is long, Arabic runs the other way, and dates get mixed up.',
    course: 'UI/UX Principles',
    numbers: 'cut all trouble turn own',
  },
  repairs: {
    name: 'Repair the screen',
    about: 'Five screens with real trouble, and not enough hours for everything.',
    course: 'UI/UX Principles',
    numbers: 'secs wrong hours fixed',
  },
  said: {
    name: 'What people say',
    about: 'Spend eight hours on research and sort words from deeds.',
    course: 'UI/UX Principles',
    numbers: 'hours real wrong methods',
  },
  paper: {
    name: 'A paper prototype',
    about: 'Connect four sketches and let somebody buy a ticket.',
    course: 'UI/UX Principles',
    numbers: 'dead done steps links',
  },
  testers: {
    name: 'Five people and a task',
    about: 'Watch people run into problems, repair them, and test again.',
    course: 'UI/UX Principles',
    numbers: 'people found rounds left n',
  },
  versions: {
    name: 'Two versions',
    about: 'Run an A/B test, then run it a hundred times.',
    course: 'UI/UX Principles',
    numbers: 'day sure wins fooled lift visitors peek',
  },
  tokens: {
    name: 'One button for all',
    about: 'Link six screens to one shared button and change it once.',
    course: 'UI/UX Principles',
    numbers: 'linked kinds ratio hue corner work',
  },
  tricks: {
    name: 'The way out',
    about: 'Take the tricks out of a cancellation, one at a time.',
    course: 'UI/UX Principles',
    numbers: 'steps gone held year tricks',
  },
  terminal: {
    name: 'Live terminal',
    about: 'A Linux shell with files, programs and a disk of its own. Type whatever you like.',
    course: 'Terminal Commands',
    numbers: 'commands errors files folders used running done',
  },
  options: {
    name: 'Same command, other switches',
    about: 'Turn switches on and off and watch the output change.',
    course: 'Terminal Commands',
    numbers: 'on lines l a h t S r k n u',
  },
  walker: {
    name: 'Walk a path',
    about: 'Build a path piece by piece and see where every piece leads.',
    course: 'Terminal Commands',
    numbers: 'there pieces absolute letters up',
  },
  names: {
    name: 'Names and contents',
    about: 'Copy, rename, link and delete, and see what really happens on the disk.',
    course: 'Terminal Commands',
    numbers: 'names contents broken copied moves lost',
  },
  globs: {
    name: 'Catch files with a pattern',
    about: 'Write one pattern that catches the files with a star, and no others.',
    course: 'Terminal Commands',
    numbers: 'right wrong missing caught letters',
  },
  splitter: {
    name: 'What the program gets to see',
    about: 'Watch the shell cut a line into pieces, with and without quotes.',
    course: 'Terminal Commands',
    numbers: 'args errors files changed',
  },
  lens: {
    name: 'A search lens',
    about: 'Search a text with grep and see every line that it would print.',
    course: 'Terminal Commands',
    numbers: 'hits right wrong missing',
  },
  switches: {
    name: 'Nine permission switches',
    about: 'Decide what the owner, the team and strangers may do.',
    course: 'Terminal Commands',
    numbers: 'mode met wrong open',
  },
  growing: {
    name: 'A log that keeps growing',
    about: 'Compare four ways to look at a file that changes while you watch.',
    course: 'Terminal Commands',
    numbers: 'live missed printed fresh follow',
  },
  space: {
    name: 'What fills the disk?',
    about: 'Free some space without touching what the shop needs.',
    course: 'Terminal Commands',
    numbers: 'used free held lost steps',
  },
  plumbing: {
    name: 'Two doors',
    about: 'Send the results and the errors of a program to different places.',
    course: 'Terminal Commands',
    numbers: 'screen screenErrors file fileErrors errfile piped lost runs',
  },
  stations: {
    name: 'Pipeline workbench',
    about: 'Line up small commands and read the text between them.',
    course: 'Terminal Commands',
    numbers: 'stages rows errors right',
  },
  columns: {
    name: 'Columns and sums',
    about: 'Click an awk program together and see which cells it reads.',
    course: 'Terminal Commands',
    numbers: 'rows cols lines sum by least paid',
  },
  chain: {
    name: 'And if it fails?',
    about: 'Join commands with ; && and ||, then let one of them fail.',
    course: 'Terminal Commands',
    numbers: 'ran code strict semis r1 r2 r3 r4 ok1 ok2 ok3 ok4',
  },
  lookup: {
    name: 'Where does it come from?',
    about: 'Change the order of PATH and see which program starts.',
    course: 'Terminal Commands',
    numbers: 'found tries version folders',
  },
  tasks: {
    name: 'Ask it to stop',
    about: 'Send signals to four programs. One of them won’t listen.',
    course: 'Terminal Commands',
    numbers: 'load lost forced running port paused',
  },
  schedule: {
    name: 'Five fields and a week',
    about: 'Write a schedule and see when it would run.',
    course: 'Terminal Commands',
    numbers: 'runs night work weekend days valid',
  },
  dry: {
    name: 'A script that deletes',
    about: 'Make a cleaning script safe before it meets a bad day.',
    course: 'Terminal Commands',
    numbers: 'harm works space lost echo',
  },
  gulfs: {
    name: 'Two gaps',
    about: 'Find out where people get stuck between a wish and a result.',
    course: 'Human–Computer Interaction',
    numbers: 'made fixes',
  },
  fovea: {
    name: 'A small sharp spot',
    about: 'Read a departure board the way an eye does, one jump at a time.',
    course: 'Human–Computer Interaction',
    numbers: 'found looks size',
  },
  popout: {
    name: 'Find the odd one',
    about: 'Time your own eyes while they look for one shape among many.',
    course: 'Human–Computer Interaction',
    numbers: 'one two',
  },
  illusion: {
    name: 'Fool your own eye',
    about: 'Make two things look the same, and then measure them.',
    course: 'Human–Computer Interaction',
    numbers: 'measured off',
  },
  weber: {
    name: 'Now I see it',
    about: 'Find out how many extra dots it takes before you notice.',
    course: 'Human–Computer Interaction',
    numbers: 'marks base more',
  },
  launch: {
    name: 'Did one ball push the other?',
    about: 'Put a tiny pause between two movements and watch cause turn into coincidence.',
    course: 'Human–Computer Interaction',
    numbers: 'delays delay',
  },
  tones: {
    name: 'Three little signals',
    about: 'Compose three sounds that nobody mixes up.',
    course: 'Human–Computer Interaction',
    numbers: 'alike played',
  },
  wall: {
    name: 'A wall of ambulances',
    about: 'Make the one that needs help stand out, without a screen that screams.',
    course: 'Human–Computer Interaction',
    numbers: 'secs worst restless',
  },
  passes: {
    name: 'Count the passes',
    about: 'Follow the light team through a nine-second film, and then watch it again.',
    course: 'Human–Computer Interaction',
    numbers: 'runs',
  },
  flicker: {
    name: 'What’s changing?',
    about: 'Two pictures take turns. One thing is different, and it’s bigger than you think.',
    course: 'Human–Computer Interaction',
    numbers: 'hard found',
  },
  channels: {
    name: 'Driving and something else',
    about: 'Give a driver a second task and see which sense runs out.',
    course: 'Human–Computer Interaction',
    numbers: 'missed traffic message',
  },
  trails: {
    name: 'Taking turns',
    about: 'Tap numbers and letters, first one after the other and then in turns.',
    course: 'Human–Computer Interaction',
    numbers: 'apart mixed',
  },
  react: {
    name: 'Press when it lights up',
    about: 'Measure your own reaction with one, two and four lamps.',
    course: 'Human–Computer Interaction',
    numbers: 'one two four',
  },
  stroop: {
    name: 'Ink and word',
    about: 'Name the color of the ink while the word says something else.',
    course: 'Human–Computer Interaction',
    numbers: 'match clash',
  },
  ward: {
    name: 'A night on the ward',
    about: 'Set the alarms for eight patients so that people still believe them.',
    course: 'Human–Computer Interaction',
    numbers: 'alarms missed help wrong',
  },
  notify: {
    name: 'A day with a phone',
    about: 'Decide who may interrupt, and count the hours that are left.',
    course: 'Human–Computer Interaction',
    numbers: 'focus late rings',
  },
  digits: {
    name: 'How much fits?',
    about: 'A code shows for a moment, and you type it from memory. Then try it in groups.',
    course: 'Human–Computer Interaction',
    numbers: 'plain grouped',
  },
  recall: {
    name: 'From the head or from the list',
    about: 'Ten words go by. Write down what you remember, and then pick them from a list.',
    course: 'Human–Computer Interaction',
    numbers: 'ends wrote picked',
  },
  spaced: {
    name: 'The right day to review',
    about: 'Place reviews on a forgetting curve and see what’s left after 90 days.',
    course: 'Human–Computer Interaction',
    numbers: 'left reviews',
  },
  places: {
    name: 'Fingers that know the way',
    about: 'Find icons that stay in place, and icons that keep moving. Watch your own learning curve.',
    course: 'Human–Computer Interaction',
    numbers: 'still moving',
  },
  policy: {
    name: 'Password rules for a company',
    about: 'Change the rules and see what six people really do with them.',
    course: 'Human–Computer Interaction',
    numbers: 'guessed notes calls',
  },
  moments: {
    name: 'The worst and the last minute',
    about: 'Change a visit to the dentist minute by minute, and see how it will be remembered.',
    course: 'Human–Computer Interaction',
    numbers: 'more better peak',
  },
  fifteen: {
    name: 'Three numbers make 15',
    about: 'The same game twice: once in your head, once on a board.',
    course: 'Human–Computer Interaction',
    numbers: 'row board won',
  },
  reminder: {
    name: 'Thirty evenings, one pill',
    about: 'Set up a reminder, and look at it again in month ten.',
    course: 'Human–Computer Interaction',
    numbers: 'missed doubled buzzes late',
  },
  across: {
    name: 'Around the ring',
    about: 'Tap nine circles, and find out how many bits per second your hand gets through.',
    course: 'Human–Computer Interaction',
    numbers: 'mine others bits',
  },
  tunnel: {
    name: 'Through the tunnel',
    about: 'Steer through a wide and a narrow path without touching the wall.',
    course: 'Human–Computer Interaction',
    numbers: 'wide narrow runs',
  },
  coffee: {
    name: 'Order a coffee',
    about: 'Every click and key is written down as an operator, and the model predicts your time.',
    course: 'Human–Computer Interaction',
    numbers: 'buttons line best',
  },
  overlap: {
    name: 'The longest chain',
    about: 'Steps in several lanes overlap. Change some of them, and see which ones matter.',
    course: 'Human–Computer Interaction',
    numbers: 'total changes saved',
  },
  typist: {
    name: 'A typing test that counts fairly',
    about: 'Type a sentence, and see your speed and every wrong letter.',
    course: 'Human–Computer Interaction',
    numbers: 'typed clean',
  },
  scanner: {
    name: 'Writing with one switch',
    about: 'A light walks over the letters, and you press when it’s right.',
    course: 'Human–Computer Interaction',
    numbers: 'tea steps letters water',
  },
  jitter: {
    name: 'Calm the trembling',
    about: 'Smooth a shaky pointer without making it slow.',
    course: 'Human–Computer Interaction',
    numbers: 'shake lag',
  },
  mishaps: {
    name: 'What happens to a thousand mails',
    about: 'Slips, lapses and mistakes happen while mailing. Find the changes that catch them.',
    course: 'Human–Computer Interaction',
    numbers: 'total cures',
  },
  modes: {
    name: 'Rewire a watch',
    about: 'Two buttons, four modes and one dead end. Change where each button leads.',
    course: 'Human–Computer Interaction',
    numbers: 'dead reach exit presses',
  },
  layers: {
    name: 'Holes that line up',
    about: 'Sixty dangers run into four layers of protection. Spend your points well.',
    course: 'Human–Computer Interaction',
    numbers: 'all cost',
  },
  dose: {
    name: 'Enter a dose',
    about: 'Type a dose into a pump, and add the checks that catch a missing point.',
    course: 'Human–Computer Interaction',
    numbers: 'tens secs given',
  },
  takeover: {
    name: 'Your turn to drive',
    about: 'A car hands the wheel back to a hundred drivers. See who makes it in time.',
    course: 'Human–Computer Interaction',
    numbers: 'ready warn rare game',
  },
  cashpoint: {
    name: 'The forgotten card',
    about: 'Change the order of six steps, and count the cards that stay behind.',
    course: 'Human–Computer Interaction',
    numbers: 'left paper works',
  },
  habit: {
    name: 'Eight photos, eight questions',
    about: 'Open eight photos and see how long you look at each question.',
    course: 'Human–Computer Interaction',
    numbers: 'old calm',
  },
  pump: {
    name: 'Six dangers, three changes',
    about: 'Rate what can go wrong with a pump, and choose the changes that help the most.',
    course: 'Human–Computer Interaction',
    numbers: 'worst controls',
  },
  pinch: {
    name: 'Two fingers on a photo',
    about: 'Move, turn and stretch a photo so that it stays under your fingers.',
    course: 'Human–Computer Interaction',
    numbers: 'fit slip scale',
  },
  gestures: {
    name: 'Teach a gesture',
    about: 'Draw a shape, watch how it gets cleaned up and compared, and teach new ones.',
    course: 'Human–Computer Interaction',
    numbers: 'known taught',
  },
  speech: {
    name: 'Speak, type, listen or look',
    about: 'Four ways to ask a machine something. Find out when each one is the fastest.',
    course: 'Human–Computer Interaction',
    numbers: 'ways words results',
  },
  dwell: {
    name: 'Click with your eyes',
    about: 'Pictures open when a gaze rests on them. Look around without opening anything.',
    course: 'Human–Computer Interaction',
    numbers: 'wrong each hands',
  },
  headset: {
    name: 'A picture that comes late',
    about: 'Turn your head in a headset and calm down a swimming room.',
    course: 'Human–Computer Interaction',
    numbers: 'swim late quick',
  },
  assist: {
    name: 'Act, ask or leave it',
    about: 'Tell a calendar helper how sure it has to be before it acts.',
    course: 'Human–Computer Interaction',
    numbers: 'cost wrong acts',
  },
  cowrite: {
    name: 'Two people, one text',
    about: 'Cut the line between two editors, type in both, and see what survives.',
    course: 'Human–Computer Interaction',
    numbers: 'both lost',
  },
  kitchen: {
    name: 'Six moments in a kitchen',
    about: 'Decide for each moment whether to speak, touch or wave.',
    course: 'Human–Computer Interaction',
    numbers: 'low evening kinds',
  },
  confound: {
    name: 'An unfair comparison',
    about: 'Two equally fast designs, and a study that says otherwise. Make it fair.',
    course: 'Human–Computer Interaction',
    numbers: 'gap left',
  },
  orders: {
    name: 'Who gets what first',
    about: 'Twelve people try four designs. Change the order, and see which one wins.',
    course: 'Human–Computer Interaction',
    numbers: 'learn off right',
  },
  dance: {
    name: 'Twenty studies in a row',
    about: 'Run the same study again and again, and see how much the results jump.',
    course: 'Human–Computer Interaction',
    numbers: 'n power runs',
  },
  shuffle: {
    name: 'Could it be luck?',
    about: 'Shuffle the labels a thousand times and see how often luck does as well.',
    course: 'Human–Computer Interaction',
    numbers: 'sets shuffles',
  },
  footprints: {
    name: 'Your clicks, written down',
    about: 'Look for something on a small website and read your own log.',
    course: 'Human–Computer Interaction',
    numbers: 'sites steps',
  },
  careful: {
    name: 'Quick or careful',
    about: 'Play the same game with two instructions, and compare time, mistakes and effort.',
    course: 'Human–Computer Interaction',
    numbers: 'fast careful',
  },
  anon: {
    name: 'Find your neighbor',
    about: 'A survey without names. Hide enough that nobody stands alone.',
    course: 'Human–Computer Interaction',
    numbers: 'least use',
  },
  followup: {
    name: 'Four questions, thirteen days',
    about: 'Choose studies until you know enough to decide.',
    course: 'Human–Computer Interaction',
    numbers: 'doubt days',
  },
  click: {
    name: 'One click',
    about: 'Follow a click through five helpers, and pull a plug on any of them.',
    course: 'Internet Fundamentals',
    numbers: 'words pictures ms broken',
  },
  share: {
    name: 'Sharing one line',
    about: 'Give every home a reserved part, or let them all send packets.',
    course: 'Internet Fundamentals',
    numbers: 'homes busy shared trouble',
  },
  haul: {
    name: 'Fiber against a van',
    about: 'Send a message, a movie or a whole archive in four ways.',
    course: 'Internet Fundamentals',
    numbers: 'van trips ratio fiber',
  },
  orbit: {
    name: 'Cable or satellite',
    about: 'Raise a satellite and race it against the cable under the sea.',
    course: 'Internet Fundamentals',
    numbers: 'height sky cable gap',
  },
  wifi: {
    name: 'A router in a flat',
    about: 'Move the router around and watch the signal pass through walls.',
    course: 'Internet Fundamentals',
    numbers: 'good boxes fast slowest',
  },
  envelope: {
    name: 'What a packet weighs',
    about: 'Wrap a message in four labels and see who reads which.',
    course: 'Internet Fundamentals',
    numbers: 'bytes share packets',
  },
  peers: {
    name: 'A provider’s bill',
    about: 'Connect a small network to the big ones without going broke.',
    course: 'Internet Fundamentals',
    numbers: 'cost ms paid',
  },
  choppy: {
    name: 'A choppy call',
    about: 'Start a microwave and an upload, then find the trouble with three rows of pings.',
    course: 'Internet Fundamentals',
    numbers: 'quality upload oven evening cures',
  },
  octets: {
    name: 'Thirty-two switches',
    about: 'Flip the bits of an address and see who it belongs to.',
    course: 'Internet Fundamentals',
    numbers: 'flips own last number',
  },
  subnets: {
    name: 'Cutting up a street',
    about: 'Halve a block of 256 addresses until every group has its own part.',
    course: 'Internet Fundamentals',
    numbers: 'served blocks guests idle',
  },
  lease: {
    name: 'Addresses on loan',
    about: 'Run a day in a café and choose how long an address is lent.',
    course: 'Internet Fundamentals',
    numbers: 'away visitors asked minutes',
  },
  nat: {
    name: 'The router’s notebook',
    about: 'Send packets out and in, and watch the router swap the addresses.',
    course: 'Internet Fundamentals',
    numbers: 'guest lost back twins rows open',
  },
  eyeballs: {
    name: 'IPv6 against IPv4',
    about: 'Let two kinds of addresses race for the same page.',
    course: 'Internet Fundamentals',
    numbers: 'total broken both six',
  },
  forward: {
    name: 'Which way out?',
    about: 'Test packets against a routing table, and add a row of your own.',
    course: 'Internet Fundamentals',
    numbers: 'moved extra rows',
  },
  hijack: {
    name: 'A false route',
    about: 'Let an impostor claim somebody else’s addresses, and win them back.',
    course: 'Internet Fundamentals',
    numbers: 'wrong fake checks',
  },
  cables: {
    name: 'Cables of the world',
    about: 'Cut a cable, find out who is offline, and lay a spare one.',
    course: 'Internet Fundamentals',
    numbers: 'cuts offline full ping far',
  },
  url: {
    name: 'Parts of an address',
    about: 'Edit a web address and see who gets to read which part.',
    course: 'Internet Fundamentals',
    numbers: 'blue reviews shop found',
  },
  resolve: {
    name: 'Who knows this name?',
    about: 'Ask for a name and watch the question travel from the root to the shop.',
    course: 'Internet Fundamentals',
    numbers: 'out lookups ms name',
  },
  stale: {
    name: 'Answers that expire',
    about: 'Change a number and see how long the old one lives on in eight places.',
    course: 'Internet Fundamentals',
    numbers: 'last asks ttl right',
  },
  records: {
    name: 'A zone to repair',
    about: 'Correct the records of a shop until its website and its mail work.',
    course: 'Internet Fundamentals',
    numbers: 'works',
  },
  moving: {
    name: 'Moving a website',
    about: 'Plan a move so that nobody finds a closed door.',
    course: 'Internet Fundamentals',
    numbers: 'lost keep lead',
  },
  answers: {
    name: 'The nearest answer',
    about: 'Send nine cities to three data centers, and switch one of them off.',
    course: 'Internet Fundamentals',
    numbers: 'failed ping down checks',
  },
  lookalike: {
    name: 'Who owns this name?',
    about: 'Build a name that looks like a bank and find out who it belongs to.',
    course: 'Internet Fundamentals',
    numbers: 'front foreign odd real',
  },
  vanished: {
    name: 'Four closed shops',
    about: 'Find out with real commands why four websites are gone, and bring them back.',
    course: 'Internet Fundamentals',
    numbers: 'open runs',
  },
  doors: {
    name: 'Doors with numbers',
    about: 'Decide which programs run and who may knock at them.',
    course: 'Internet Fundamentals',
    numbers: 'shop login leaks base seen',
  },
  shake: {
    name: 'Hello before the page',
    about: 'Count the round trips before the first word of a page arrives.',
    course: 'Internet Fundamentals',
    numbers: 'rtt first lost',
  },
  resend: {
    name: 'Lose a packet',
    about: 'Lose any of eight packets and see how the gap is noticed and closed.',
    course: 'Internet Fundamentals',
    numbers: 'lost late done',
  },
  convoy: {
    name: 'Filling a long line',
    about: 'Send more before the first receipt is back, until the line is full.',
    course: 'Internet Fundamentals',
    numbers: 'rtt fill window rate',
  },
  crowd: {
    name: 'Sharing by backing off',
    about: 'Put up to four downloads on one line, and make one of them greedy.',
    course: 'Internet Fundamentals',
    numbers: 'fair greedy senders loss used',
  },
  late: {
    name: 'Wait or skip',
    about: 'Drive a race over a bad line and choose what happens to lost positions.',
    course: 'Internet Fundamentals',
    numbers: 'worst loss mean skip',
  },
  quic: {
    name: 'Three files, one connection',
    about: 'Lose a packet and see which files have to wait for it.',
    course: 'Internet Fundamentals',
    numbers: 'lost blocked waits move total',
  },
  live: {
    name: 'A concert over a shaky line',
    about: 'Choose quality and reserve so that the picture never freezes.',
    course: 'Internet Fundamentals',
    numbers: 'stalls behind quality wise',
  },
  letter: {
    name: 'Write a request by hand',
    about: 'Type a letter to a web server, line by line, and read its answer.',
    course: 'Internet Fundamentals',
    numbers: 'status tea spanish',
  },
  verbs: {
    name: 'Links that change things',
    about: 'Choose the verbs of an album. Then let a search engine visit it.',
    course: 'Internet Fundamentals',
    numbers: 'lost extra crawls repeats liked',
  },
  status: {
    name: 'Whose move is it?',
    about: 'Change the situation and see which three digits come back.',
    course: 'Internet Fundamentals',
    numbers: 'found status',
  },
  headers: {
    name: 'The small print',
    about: 'Let a browser and a shop agree on language, size and label.',
    course: 'Internet Fundamentals',
    numbers: 'kb spanish shown',
  },
  redirect: {
    name: 'Signposts',
    about: 'Send four old addresses to the right one, without detours or circles.',
    course: 'Internet Fundamentals',
    numbers: 'worst lost',
  },
  parcel: {
    name: 'How a form is packed',
    about: 'Type into a form and see what really travels in three kinds of packaging.',
    course: 'Internet Fundamentals',
    numbers: 'url ratio photo whole',
  },
  api: {
    name: 'Talk to a tea shop’s API',
    about: 'Read, filter and change the list of teas with requests of your own.',
    course: 'Internet Fundamentals',
    numbers: 'price whole status',
  },
  twice: {
    name: 'One lamp or two?',
    about: 'Break an order in four ways and see how often the card is charged.',
    course: 'Internet Fundamentals',
    numbers: 'charged knows answer slow tries',
  },
  cafe: {
    name: 'Eyes on the line',
    about: 'Look at your own traffic as the café, the provider and the site see it.',
    course: 'Internet Fundamentals',
    numbers: 'name vpn words lock',
  },
  mixing: {
    name: 'A secret made in public',
    about: 'Mix two secrets in front of everybody and see who can follow.',
    course: 'Internet Fundamentals',
    numbers: 'years same size',
  },
  cert: {
    name: 'Papers, please',
    about: 'Make out a certificate that four addresses accept.',
    course: 'Internet Fundamentals',
    numbers: 'good names known life',
  },
  passkey: {
    name: 'At the thief’s door',
    about: 'Try to log in on a copy of your bank, with four kinds of keys.',
    course: 'Internet Fundamentals',
    numbers: 'fake hurry thief inside',
  },
  cookies: {
    name: 'Who gets the cookie?',
    about: 'Set five rules for a cookie and see on which trips it goes along.',
    course: 'Internet Fundamentals',
    numbers: 'next restart link embed open pay script',
  },
  origin: {
    name: 'Fences between tabs',
    about: 'Let one site read another, and keep the rest outside.',
    course: 'Internet Fundamentals',
    numbers: 'shop game login',
  },
  guestbook: {
    name: 'A guestbook that runs code',
    about: 'Post comments, some of them nasty, and choose how the page treats them.',
    course: 'Internet Fundamentals',
    numbers: 'stolen code exact runs posts',
  },
  fort: {
    name: 'Six attacks on one login',
    about: 'Pick protections that stop everything and still don’t annoy anybody.',
    course: 'Internet Fundamentals',
    numbers: 'stopped bother',
  },
  waterfall: {
    name: 'What the page waits for',
    about: 'Rearrange how a page loads and see when its words and its picture appear.',
    course: 'Internet Fundamentals',
    numbers: 'picture words line kb',
  },
  cached: {
    name: 'A week of visits',
    about: 'Choose how long a browser may keep each file, and watch out for old ones.',
    course: 'Internet Fundamentals',
    numbers: 'old big asks kb',
  },
  edges: {
    name: 'A copy around the corner',
    about: 'Put copies of a shop around the world and see who waits less.',
    course: 'Internet Fundamentals',
    numbers: 'slowest copies mean mine',
  },
  squeeze: {
    name: 'Squeeze a text',
    about: 'Type anything and see which parts become a short note.',
    course: 'Internet Fundamentals',
    numbers: 'before left notes',
  },
  multiplex: {
    name: 'One by one, or all at once',
    about: 'Load a wall of pictures in the old and in the new way, side by side.',
    course: 'Internet Fundamentals',
    numbers: 'gain files slow fast',
  },
  doorbell: {
    name: 'Hear the news',
    about: 'Compare four ways to learn of news, and break the line in the middle.',
    course: 'Internet Fundamentals',
    numbers: 'missed asks wait drop talks',
  },
  offline: {
    name: 'An app in a tunnel',
    about: 'Order books on a train and see what a tunnel does to them.',
    course: 'Internet Fundamentals',
    numbers: 'x inside mouth lost twice woke',
  },
  journey: {
    name: 'From click to thank you',
    about: 'Speed up a first visit, an order and a second visit from far away.',
    course: 'Internet Fundamentals',
    numbers: 'first form again count far',
  },
  noise: {
    name: 'A voltage and a line',
    about: 'Shake a signal and see how far apart high and low have to be.',
    course: 'Networking',
    numbers: 'safe swing noise',
  },
  drift: {
    name: 'Two clocks',
    about: 'Let the receiver’s clock run slow, and give it something to hold on to.',
    course: 'Networking',
    numbers: 'wrong off extra quiet',
  },
  stars: {
    name: 'Dots on a map',
    about: 'Pack more bits into each signal until the dots run into each other.',
    course: 'Networking',
    numbers: 'rate far best',
  },
  framing: {
    name: 'A mark in the stream',
    about: 'Hide the start mark inside a message, and keep it in one piece.',
    course: 'Networking',
    numbers: 'inside pieces same',
  },
  crc: {
    name: 'Three watchmen',
    about: 'Damage a message and see which check notices.',
    course: 'Networking',
    numbers: 'flips parity sum crc',
  },
  hamming: {
    name: 'Three circles',
    about: 'Break a bit, and three circles find out which one it was.',
    course: 'Networking',
    numbers: 'broken right',
  },
  budget: {
    name: 'A budget of decibels',
    about: 'Send a signal through copper, glass or air and see what’s left.',
    course: 'Networking',
    numbers: 'margin km amps fiber',
  },
  valley: {
    name: 'A link across the valley',
    about: 'Choose a radio, a dish and a mast, and then let it rain.',
    course: 'Networking',
    numbers: 'rate cost rain',
  },
  ether: {
    name: 'Talking at the same time',
    about: 'Several computers share one cable. Teach them manners and watch the crashes disappear.',
    course: 'Networking',
    numbers: 'people useful load',
  },
  dissect: {
    name: 'Inside a frame',
    about: 'Take a frame apart, byte by byte, and see how much of it is your message.',
    course: 'Networking',
    numbers: 'all extra size',
  },
  bridge: {
    name: 'A switch that learns',
    about:
      'Send frames through a switch, watch it learn who is where, and move a cable behind its back.',
    course: 'Networking',
    numbers: 'copies lost moved got known',
  },
  arp: {
    name: 'Who has this address?',
    about: 'Follow a question through a small network, and see what happens if a stranger answers.',
    course: 'Networking',
    numbers: 'liar done right fooled',
  },
  spanning: {
    name: 'The endless shout',
    about: 'Connect five switches in circles, shout once, and stop the storm with a tree.',
    course: 'Networking',
    numbers: 'guard cut reached storm quiet peak',
  },
  vlan: {
    name: 'Three networks in one box',
    about: 'Give each socket of two switches a network, and check who can still hear whom.',
    course: 'Networking',
    numbers: 'mixed apart',
  },
  hidden: {
    name: 'Two that can’t hear each other',
    about: 'Move two laptops apart until each believes the air is free, then let them ask first.',
    course: 'Networking',
    numbers: 'hidden useful',
  },
  silent: {
    name: 'A quiet office',
    about: 'Read the counters of a switch, find the cause, and change as little as possible.',
    course: 'Networking',
    numbers: 'fixed pulls',
  },
  mask: {
    name: 'A stencil for addresses',
    about: 'Move the border between network and device, and see which two addresses belong together.',
    course: 'Networking',
    numbers: 'same front',
  },
  allot: {
    name: 'Dividing up a block',
    about: 'Give four teams a block each. The sizes and the order decide whether everybody fits.',
    course: 'Networking',
    numbers: 'good waste',
  },
  gateway: {
    name: 'Next door or out?',
    about: 'Set a laptop’s network and its way out, and find out which places it can reach.',
    course: 'Networking',
    numbers: 'printer server world',
  },
  summary: {
    name: 'One line for many',
    about: 'Replace a list of networks with one short block, without catching a stranger’s.',
    course: 'Networking',
    numbers: 'wrong missed lines',
  },
  mtu: {
    name: 'Too big for the tunnel',
    about:
      'Send a file through a narrow tunnel, with and without the message that says how narrow it is.',
    course: 'Networking',
    numbers: 'mute done packets',
  },
  probe: {
    name: 'Packets with few lives',
    about: 'Send packets that die on the way, and collect the notes to draw a map of the route.',
    course: 'Networking',
    numbers: 'found end',
  },
  slaac: {
    name: 'An address you make yourself',
    about: 'Build IPv6 addresses in three ways, and see whether a website can recognize you.',
    course: 'Networking',
    numbers: 'visits people places',
  },
  merger: {
    name: 'Two companies, one plan',
    about: 'Two companies used the same addresses. Move the offices until everybody can be reached.',
    course: 'Networking',
    numbers: 'clash lines',
  },
  signposts: {
    name: 'Signposts by hand',
    about: 'Turn the signs of five routers until a packet arrives and its answer finds the way back.',
    course: 'Networking',
    numbers: 'there back cut',
  },
  gossip: {
    name: 'Only talking to the neighbors',
    about:
      'Six routers learn all distances from what their neighbors say. Close a road and let the news travel.',
    course: 'Networking',
    numbers: 'right cut rounds known',
  },
  infinity: {
    name: 'The rumor that won’t end',
    about: 'A cable is cut, and three routers keep convincing each other that there’s a way.',
    course: 'Networking',
    numbers: 'gone rounds',
  },
  flood: {
    name: 'Everybody gets the map',
    about: 'Pass on the news until all six routers have the same map, then find the shortest ways.',
    course: 'Networking',
    numbers: 'maps tree sent',
  },
  weights: {
    name: 'The price of a road',
    about: 'Give roads a cost and steer the traffic, so that no road is overloaded.',
    course: 'Networking',
    numbers: 'peak changed',
  },
  flows: {
    name: 'Sharing several roads',
    about: 'Spread connections over equal roads, and see what a single huge one does to the plan.',
    course: 'Networking',
    numbers: 'uneven mixed roads calls',
  },
  deals: {
    name: 'Who pays whom?',
    about: 'Decide which routes your network passes on to customers, friends and providers.',
    course: 'Networking',
    numbers: 'reach leak money',
  },
  ringroad: {
    name: 'A ring that heals itself',
    about: 'Tune how fast a ring notices a failure, without letting it panic.',
    course: 'Networking',
    numbers: 'worst alarms cut',
  },
  delays: {
    name: 'Where the time goes',
    about:
      'Stretch the cables, speed up the line and see which part of a packet’s journey takes the longest.',
    course: 'Networking',
    numbers: 'far km line all',
  },
  jam: {
    name: 'Nearly full is too full',
    about: 'Raise the load on a router and watch the line of waiting packets get out of hand.',
    course: 'Networking',
    numbers: 'wait load steady',
  },
  bloat: {
    name: 'The kind buffer',
    about: 'Upload a video and watch your ping. Then change how much the router keeps in store.',
    course: 'Networking',
    numbers: 'ping use',
  },
  serve: {
    name: 'Who goes first?',
    about: 'A call, a video and a download share a line. Choose the rule that decides who’s next.',
    course: 'Networking',
    numbers: 'call video share cheat',
  },
  bucket: {
    name: 'A bucket of tokens',
    about:
      'Set the refill and the size of a bucket, so that short bursts pass and constant use is limited.',
    course: 'Networking',
    numbers: 'photo broken hog',
  },
  early: {
    name: 'Say it early',
    about: 'Twelve senders share a line. Choose how they find out that it’s getting full.',
    course: 'Networking',
    numbers: 'lost wait use',
  },
  smooth: {
    name: 'Smooth it out',
    about: 'Hold back the words of a call for a moment, so that late ones still make it.',
    course: 'Networking',
    numbers: 'late total shake',
  },
  rushhour: {
    name: 'A day on the office line',
    about: 'Two meetings, one big backup and a line that’s too small for both at once.',
    course: 'Networking',
    numbers: 'clear late start',
  },
  repeat: {
    name: 'One missing piece',
    about: 'Lose some of twelve pieces and compare three ways to repair it.',
    course: 'Networking',
    numbers: 'rounds extra lost',
  },
  rto: {
    name: 'How long is too long?',
    about: 'A sender has to decide when an answer counts as lost, while the road keeps changing.',
    course: 'Networking',
    numbers: 'early idle learned',
  },
  brim: {
    name: 'The receiver says stop',
    about: 'A slow reader, a small table and a sender that should notice when it’s full.',
    course: 'Networking',
    numbers: 'stops read lost',
  },
  sawtooth: {
    name: 'A fair saw',
    about: 'Two connections follow the same rule. See which rules make them share a line fairly.',
    course: 'Networking',
    numbers: 'use fair',
  },
  cubic: {
    name: 'Loss or delay?',
    about: 'Let three drivers send over a long line for a minute, with a few accidental losses.',
    course: 'Networking',
    numbers: 'use wait trip bad',
  },
  nagle: {
    name: 'Tiny packets',
    about: 'Find out why a small request sometimes takes 40 milliseconds too long.',
    course: 'Networking',
    numbers: 'time packets collect',
  },
  states: {
    name: 'Hello, goodbye and silence',
    about: 'Open a connection, end it, or cut the cable and see who still believes in it.',
    course: 'Networking',
    numbers: 'clean over ghost',
  },
  longfat: {
    name: 'Long and fat',
    about: 'Find out what holds back a transfer over a fast line around the world.',
    course: 'Networking',
    numbers: 'speed many trip',
  },
  socket: {
    name: 'A file that answers',
    about: 'Run a server and two guests line by line, and see who has to wait for whom.',
    course: 'Networking',
    numbers: 'served refused',
  },
  chunks: {
    name: 'A stream has no messages',
    about: 'Three messages go into a stream. Decide how the receiver finds them again.',
    course: 'Networking',
    numbers: 'right tricky cuts',
  },
  waiter: {
    name: 'Ten thousand guests, one waiter',
    about: 'Compare four ways to serve many guests at the same time.',
    course: 'Networking',
    numbers: 'guests memory wait feast',
  },
  backoff: {
    name: 'The server is back',
    about: 'Two hundred phones want their server back. Choose when each one tries again.',
    course: 'Networking',
    numbers: 'last peak',
  },
  endian: {
    name: 'Which end first?',
    about: 'Send a number between two computers that store their bytes in a different order.',
    course: 'Networking',
    numbers: 'right always amount',
  },
  discover: {
    name: 'Is there a printer here?',
    about: 'Look for a printer among 24 devices, and don’t wake the lamps.',
    course: 'Networking',
    numbers: 'found woken away list',
  },
  balancer: {
    name: 'One address, many machines',
    about: 'Spread guests over four servers, even if one is slow or broken.',
    course: 'Networking',
    numbers: 'failed wait',
  },
  lag: {
    name: 'Did the ball hit?',
    about: 'Aim at a runner over a slow line, and let the server turn back time.',
    course: 'Networking',
    numbers: 'hit ping unfair',
  },
  fabric: {
    name: 'Many small switches',
    about: 'Wire a data center from ordinary switches, then break one and see what’s left.',
    course: 'Networking',
    numbers: 'servers ratio cost',
  },
  overlay: {
    name: 'A network on top of a network',
    about:
      'Two companies use the same addresses on the same hosts. Move machines and keep them reachable.',
    course: 'Networking',
    numbers: 'arrived moved wrapped fresh',
  },
  vpn: {
    name: 'A private line through public land',
    about: 'Write the list of what goes through a tunnel, and don’t lose your printer.',
    course: 'Networking',
    numbers: 'offices printer video',
  },
  vpc: {
    name: 'Your corner of the cloud',
    about: 'Give three subnets their way out, so that customers get in and strangers don’t.',
    course: 'Networking',
    numbers: 'passed',
  },
  rulebook: {
    name: 'Rules are read from the top',
    about: 'Put five firewall rules in an order that treats six packets correctly.',
    course: 'Networking',
    numbers: 'right',
  },
  match: {
    name: 'Match, then act',
    about: 'Fill the table of a switch, by conversation, by destination or by kind.',
    course: 'Networking',
    numbers: 'asked video blocked talks',
  },
  incast: {
    name: 'Everybody answers at once',
    about: 'Up to sixty servers answer in the same instant. Give the switch a chance.',
    course: 'Networking',
    numbers: 'time servers buffer',
  },
  lift: {
    name: 'The shop moves to the cloud',
    about: 'Spread a shop over two buildings, set one of them on fire, and watch the bill.',
    course: 'Networking',
    numbers: 'passed cost',
  },
  capture: {
    name: 'Read what really happened',
    about: 'Filter 2,400 recorded packets until the five that matter are left.',
    course: 'Networking',
    numbers: 'shown gap found',
  },
  halving: {
    name: 'Cut the problem in half',
    about: 'Eight links could be broken. Find the right one with as few tests as possible.',
    course: 'Networking',
    numbers: 'found tests',
  },
  speedtest: {
    name: 'How fast is it really?',
    about: 'Run a speed test and find out what it has really measured.',
    course: 'Networking',
    numbers: 'shown line',
  },
  bursts: {
    name: 'An average hides the spike',
    about: 'Look at the same second in finer and finer steps until the spikes show up.',
    course: 'Networking',
    numbers: 'seen lost',
  },
  change: {
    name: 'Change it without fear',
    about: 'Change the rules of a router 120 km away without locking yourself out.',
    course: 'Networking',
    numbers: 'done drives down',
  },
  spare: {
    name: 'Two of everything?',
    about: 'Add spare lines, and find out what makes them fail together.',
    course: 'Networking',
    numbers: 'hours count up',
  },
  flooded: {
    name: 'Too many guests at the door',
    about: 'Protect a shop from three kinds of floods and keep the real customers.',
    course: 'Networking',
    numbers: 'worst served',
  },
  night: {
    name: 'Ten past three',
    about: 'The network is down at night. Decide what to do first, and watch the clock.',
    course: 'Networking',
    numbers: 'fixed minutes told',
  },
  ceiling: {
    name: 'The ceiling',
    about: 'Add visitors to a kitchen and watch the waiting time shoot up near its limit',
    course: 'Scalability, Security and Reliability',
    numbers: 'load takes workers',
  },
  narrow: {
    name: 'The narrowest place',
    about: 'Widen a pipe with four parts, one by one, and see which one decides',
    course: 'Scalability, Security and Reliability',
    numbers: 'through cost',
  },
  inside: {
    name: 'How many are inside',
    about: 'Open the doors of a café and see how full it gets, and why it stops',
    course: 'Scalability, Security and Reliability',
    numbers: 'come most ran',
  },
  tails: {
    name: 'The slowest one percent',
    about: 'Look at 1,000 answers in three ways, and at pages that need many of them',
    course: 'Scalability, Security and Reliability',
    numbers: 'parts pages slow',
  },
  helpers: {
    name: 'Ten cooks, one oven',
    about: 'Add cooks until they stop helping, and then until they get in the way',
    course: 'Scalability, Security and Reliability',
    numbers: 'faster helpers chat',
  },
  bigger: {
    name: 'Bigger or more',
    about: 'Build the same strength from one giant or many small machines, and break one',
    course: 'Scalability, Security and Reliability',
    numbers: 'worst cost broken',
  },
  rehearsal: {
    name: 'A dress rehearsal',
    about: 'Put together a load test, and see how far its promise is from the truth',
    course: 'Scalability, Security and Reliability',
    numbers: 'gap hours',
  },
  saleplan: {
    name: 'The night before the sale',
    about: 'Plan a ticket sale with three sliders, and find what gives in first',
    course: 'Scalability, Security and Reliability',
    numbers: 'busy pay minutes servers',
  },
  basket: {
    name: 'Any server will do',
    about: 'Fill a basket while three servers take turns, and then break one of them',
    course: 'Scalability, Security and Reliability',
    numbers: 'seen put lost killed used',
  },
  dealer: {
    name: 'Who gets the next one?',
    about: 'Hand out jobs to eight servers in four ways, and watch the lines grow',
    course: 'Scalability, Security and Reliability',
    numbers: 'worst steps lame asks',
  },
  sticky: {
    name: 'Same guest, same table',
    about: 'Add a server and see how many guests have to change their table',
    course: 'Scalability, Security and Reliability',
    numbers: 'moved tables before',
  },
  staffing: {
    name: 'More staff by the hour',
    about: 'Set the rule that adds servers over a day, and see when it comes too late',
    course: 'Scalability, Security and Reliability',
    numbers: 'late hours',
  },
  coldstart: {
    name: 'The first one waits',
    about: 'Decide how long sleeping programs stay in memory, and who has to wake them',
    course: 'Scalability, Security and Reliability',
    numbers: 'cold minutes waits',
  },
  backlog: {
    name: 'Do it later',
    about: 'Move slow work onto a list and see how long the list gets',
    course: 'Scalability, Security and Reliability',
    numbers: 'answer empty workers aside',
  },
  bus: {
    name: 'Wait for the bus',
    about: 'Fill a bus before it leaves, and trade trips against waiting',
    course: 'Scalability, Security and Reliability',
    numbers: 'trips wait load',
  },
  saleday: {
    name: 'The sale opens at ten',
    about: 'Prepare a ticket sale with five measures, and live through its first 20 minutes',
    course: 'Scalability, Security and Reliability',
    numbers: 'lost end cost ran',
  },
  hitrate: {
    name: 'The second time is free',
    about: 'Make the shelf for finished answers bigger, and see how few it takes',
    course: 'Scalability, Security and Reliability',
    numbers: 'trips places',
  },
  evict: {
    name: 'What stays, what goes?',
    about: 'Watch a small shelf fill up under four rules, and let a robot loose on it',
    course: 'Scalability, Security and Reliability',
    numbers: 'hits robot steps',
  },
  oldnews: {
    name: 'Old news',
    about: 'Decide how long a copy may live while the real price keeps changing',
    course: 'Scalability, Security and Reliability',
    numbers: 'old asks worst',
  },
  stampede: {
    name: 'Everyone at once',
    about: 'Let a popular answer expire, and stop a thousand people from fetching it',
    course: 'Scalability, Security and Reliability',
    numbers: 'fans peak wait',
  },
  writers: {
    name: 'Who writes first?',
    about: 'Run two programs step by step, and find the order that leaves an old price behind',
    course: 'Scalability, Security and Reliability',
    numbers: 'bad first done safe',
  },
  onion: {
    name: 'Layer upon layer',
    about: 'Set how long four layers keep a copy, and see how old it can get',
    course: 'Scalability, Security and Reliability',
    numbers: 'oldest base',
  },
  celebrity: {
    name: 'The celebrity',
    about: 'Send all fans to one server, and then spread them out',
    course: 'Scalability, Security and Reliability',
    numbers: 'fans top writes',
  },
  coldcache: {
    name: 'The cache is empty',
    about: 'Restart a cache and let people back in without drowning the database',
    course: 'Scalability, Security and Reliability',
    numbers: 'full peak ran',
  },
  trips: {
    name: 'Ask once, not a hundred times',
    about: 'See how a page spends its time on the road to the database',
    course: 'Scalability, Security and Reliability',
    numbers: 'rows way ms',
  },
  replicas: {
    name: 'Copies for the readers',
    about: 'Add copies of a database, and find out who misses their own comment',
    course: 'Scalability, Security and Reliability',
    numbers: 'reads top missing copies',
  },
  shards: {
    name: 'Cut it into pieces',
    about: 'Choose what to cut the orders by, and see who has to ask everybody',
    course: 'Scalability, Security and Reliability',
    numbers: 'top mean',
  },
  relocate: {
    name: 'Moving with the lights on',
    about: 'Move a table while people keep ordering, in an order of your choice',
    course: 'Scalability, Security and Reliability',
    numbers: 'done harm',
  },
  counter: {
    name: 'A line at the counter',
    about: 'Find the number of connections with which a database is fastest',
    course: 'Scalability, Security and Reliability',
    numbers: 'total n',
  },
  feed: {
    name: 'Do the work before they ask',
    about: 'Decide when to add up the sales: at each look, at each sale, or by the clock',
    course: 'Scalability, Security and Reliability',
    numbers: 'cost old looks changes',
  },
  attic: {
    name: 'Off to the attic',
    about: 'Move old months to cheap storage, and see who notices',
    course: 'Scalability, Security and Reliability',
    numbers: 'cost quick search',
  },
  reviews: {
    name: 'Reviews for the whole world',
    about: 'Grow from a thousand to a billion reviews, and build only what’s needed',
    course: 'Scalability, Security and Reliability',
    numbers: 'era ok extra days',
  },
  services: {
    name: 'One program or thirty?',
    about: 'Cut a program into services, and count how often they have to call each other',
    course: 'Scalability, Security and Reliability',
    numbers: 'people across crowd lonely',
  },
  hedge: {
    name: 'Don’t wait for everyone',
    about: 'Ask many helpers at once, and keep the slowest one from deciding',
    course: 'Scalability, Security and Reliability',
    numbers: 'helpers enough slow extra',
  },
  neighbors: {
    name: 'A thousand customers, one house',
    about: 'Let one customer throw a party, and help the neighbors sleep',
    course: 'Scalability, Security and Reliability',
    numbers: 'party sleepless used',
  },
  closer: {
    name: 'Closer to the people',
    about: 'Place servers on a map, and see how long light takes to get to people',
    course: 'Scalability, Security and Reliability',
    numbers: 'mean worst cost',
  },
  bill: {
    name: 'What does a click cost?',
    about: 'Follow the money of a million clicks, and fix what matters',
    course: 'Scalability, Security and Reliability',
    numbers: 'clicks month fixes',
  },
  diet: {
    name: 'Less is faster',
    about: 'Take weight off a page until it opens in a second',
    course: 'Scalability, Security and Reliability',
    numbers: 'seconds mbit fixes',
  },
  garage: {
    name: 'From a garage to a stadium',
    about: 'Grow from 100 to 10 million users, and build each thing just in time',
    course: 'Scalability, Security and Reliability',
    numbers: 'stage downs wasted',
  },
  burglar: {
    name: 'What’s worth stealing?',
    about: 'See which way in is the cheapest, and make it more expensive',
    course: 'Scalability, Security and Reliability',
    numbers: 'loot comes spent',
  },
  openings: {
    name: 'Every door you open',
    about: 'Walk around a company and close the doors that nobody needs',
    course: 'Scalability, Security and Reliability',
    numbers: 'year broken',
  },
  border: {
    name: 'Where trust ends',
    about: 'Order tickets with a message written by hand, and see what the server believes',
    course: 'Scalability, Security and Reliability',
    numbers: 'hand amount price wrong code',
  },
  keyring: {
    name: 'As little as possible',
    about: 'Take away keys that nobody uses, and see what a lost one can do',
    course: 'Scalability, Security and Reliability',
    numbers: 'mean blocked',
  },
  moat: {
    name: 'Walls behind walls',
    about: 'Put walls with holes behind each other, and watch who gets through',
    course: 'Scalability, Security and Reliability',
    numbers: 'through walls',
  },
  failsafe: {
    name: 'Which way does it fall?',
    about: 'Decide what stays open when the power goes out, then pull the plug',
    course: 'Scalability, Security and Reliability',
    numbers: 'danger cost cut',
  },
  stride: {
    name: 'Six ways to go wrong',
    about: 'Ask six questions about each part of a drawing, and find the gaps',
    course: 'Scalability, Security and Reliability',
    numbers: 'gaps asked',
  },
  dentist: {
    name: 'The app for the dentist',
    about: 'Protect a small practice with a small budget',
    course: 'Scalability, Security and Reliability',
    numbers: 'left price',
  },
  cracking: {
    name: 'How long does guessing take?',
    about: 'Change the length and the characters of a password, and race three thieves',
    course: 'Scalability, Security and Reliability',
    numbers: 'years symbols length',
  },
  salted: {
    name: 'Never write it down',
    about: 'Choose how a shop stores passwords, and look at the stolen list',
    course: 'Scalability, Security and Reliability',
    numbers: 'years signIn twins',
  },
  stuffing: {
    name: 'The same key everywhere',
    about: 'Defend a shop against a million passwords that leaked somewhere else',
    course: 'Scalability, Security and Reliability',
    numbers: 'robots opened annoyed reuse',
  },
  onetime: {
    name: 'Six digits that expire',
    about: 'Let a phone and a server calculate the same code, and set the clock wrong',
    course: 'Scalability, Security and Reliability',
    numbers: 'off wide ok steps',
  },
  bound: {
    name: 'A key nobody can phish',
    about: 'Follow a link to a fake sign-in page with a password, with a code and with a key',
    course: 'Scalability, Security and Reliability',
    numbers: 'fake done stolen into',
  },
  signedin: {
    name: 'Still you?',
    about: 'Decide how long a sign-in is good for, and then lose the phone',
    course: 'Scalability, Security and Reliability',
    numbers: 'signIns thief money lookups',
  },
  consent: {
    name: 'Sign in with somebody else',
    about: 'Walk through the seven steps, and let somebody read along',
    course: 'Scalability, Security and Reliability',
    numbers: 'done spy stolen extra',
  },
  recovery: {
    name: 'I lost my phone',
    about: 'Make rules for a help desk that let people in, but not thieves',
    course: 'Scalability, Security and Reliability',
    numbers: 'fakes mean',
  },
  roles: {
    name: 'Rooms and keycards',
    about: 'Give rights to people or to jobs, and take away what nobody needs',
    course: 'Scalability, Security and Reliability',
    numbers: 'missing extra work',
  },
  depends: {
    name: 'It depends',
    about: 'Write a rule for a patient’s file that lets the right people in at the right time',
    course: 'Scalability, Security and Reliability',
    numbers: 'wrong stuck',
  },
  receipts: {
    name: 'Change the number in the address',
    about: 'Read other people’s orders by counting up, and then close the gap',
    course: 'Scalability, Security and Reliability',
    numbers: 'seen mine asks',
  },
  inject: {
    name: 'When a name becomes a command',
    about: 'Type into a search box, and watch where the database stops reading text',
    course: 'Scalability, Security and Reliability',
    numbers: 'neill evil leaked',
  },
  fetcher: {
    name: 'A messenger with too many keys',
    about: 'Give a server addresses to fetch, and keep it away from your own cellar',
    course: 'Scalability, Security and Reliability',
    numbers: 'good leaks used',
  },
  uploads: {
    name: 'Files from strangers',
    about: 'Seven files arrive, and four of them mean trouble',
    course: 'Scalability, Security and Reliability',
    numbers: 'harm refused used',
  },
  diary: {
    name: 'A diary nobody can rewrite',
    about: 'Change a line in a log, seal it again, and see if anyone notices',
    course: 'Scalability, Security and Reliability',
    numbers: 'changed redone found',
  },
  portal: {
    name: 'The school portal',
    about: 'Decide who sees what about a child, and mind the one who mustn’t',
    course: 'Scalability, Security and Reliability',
    numbers: 'missing leaks danger log',
  },
  penguin: {
    name: 'Scramble it properly',
    about: 'Scramble a picture block by block, and see if you can still recognize it',
    course: 'Scalability, Security and Reliability',
    numbers: 'two seen',
  },
  sealed: {
    name: 'A seal, not a box',
    about: 'Change a scrambled payment order without being able to read it',
    course: 'Scalability, Security and Reliability',
    numbers: 'edited twice paid boxed',
  },
  vault: {
    name: 'Where do the keys live?',
    about: 'Choose a place for a key, and see what each theft gives away',
    course: 'Scalability, Security and Reliability',
    numbers: 'open hours tb',
  },
  leaked: {
    name: 'A password in the code',
    about: 'A key was saved with the program six versions ago. Find out what still helps',
    course: 'Scalability, Security and Reliability',
    numbers: 'works robot minutes',
  },
  supply: {
    name: 'Parts from strangers',
    about: 'Decide which parts to take from others, and count the strangers',
    course: 'Scalability, Security and Reliability',
    numbers: 'people days risky pin',
  },
  factory: {
    name: 'Who built this?',
    about: 'Send four intruders through a software factory, and place the guards',
    course: 'Scalability, Security and Reliability',
    numbers: 'caught used',
  },
  patchday: {
    name: 'Patch day',
    about: 'Four hundred warnings, time for ten, and six that matter',
    course: 'Scalability, Security and Reliability',
    numbers: 'missed room',
  },
  leaknight: {
    name: 'A key on the internet',
    about: 'Put six tasks in order while the clock is running',
    course: 'Scalability, Security and Reliability',
    numbers: 'bill down data',
  },
  limits: {
    name: 'Not so fast',
    about: 'Count requests in two ways, and let three partners test your limit',
    course: 'Scalability, Security and Reliability',
    numbers: 'steady worst',
  },
  robots: {
    name: 'Customers or robots?',
    about: 'Six kinds of visitors come at 10 am. Decide what makes one suspicious',
    course: 'Scalability, Security and Reliability',
    numbers: 'lost robots',
  },
  intruder: {
    name: 'Something isn’t right',
    about: 'Tune an alarm that’s right 99 percent of the time and still nearly always wrong',
    course: 'Scalability, Security and Reliability',
    numbers: 'right missed total',
  },
  contain: {
    name: 'Lock it, but keep the traces',
    about: 'A thief is on server 3. Choose what to do, step by step',
    course: 'Scalability, Security and Reliability',
    numbers: 'lost traces clean steps',
  },
  forget: {
    name: 'What you don’t have',
    about: 'Decide what a shop needs to know about people, and for how long',
    course: 'Scalability, Security and Reliability',
    numbers: 'works harm crowd',
  },
  bounty: {
    name: 'Pay someone to break in',
    about: 'Set a reward for honest burglars, and find the cheapest year',
    course: 'Scalability, Security and Reliability',
    numbers: 'total found',
  },
  breakin: {
    name: 'The weekend break-in',
    about: 'Prepare on a quiet day for a break-in on Saturday at 2 am',
    course: 'Scalability, Security and Reliability',
    numbers: 'affected told hours',
  },
  isup: {
    name: 'What does “up” mean?',
    about: 'Choose what your robot checks, and compare it with what customers got',
    course: 'Scalability, Security and Reliability',
    numbers: 'gap',
  },
  nines: {
    name: 'How many nines?',
    about: 'Close last year’s holes until the year fits your target',
    course: 'Scalability, Security and Reliability',
    numbers: 'level over days',
  },
  chains: {
    name: 'Chains and spares',
    about: 'Add spares to a chain of five parts, and take out a link',
    course: 'Scalability, Security and Reliability',
    numbers: 'up cost',
  },
  mistakes: {
    name: 'A budget for mistakes',
    about: 'Plan a month of updates with 43 minutes of downtime to spend',
    course: 'Scalability, Security and Reliability',
    numbers: 'done left',
  },
  burnrate: {
    name: 'When should the phone ring?',
    about: 'Tune an alarm for a hiccup, an outage and a slow leak',
    course: 'Scalability, Security and Reliability',
    numbers: 'missed noise after',
  },
  perfect: {
    name: 'The price of perfect',
    about: 'Set a target for a blog, a shop and an emergency number',
    course: 'Scalability, Security and Reliability',
    numbers: 'sum',
  },
  promises: {
    name: 'A promise with a price',
    about: 'Write a contract, and see how a real year turns out',
    course: 'Scalability, Security and Reliability',
    numbers: 'year broken',
  },
  agree: {
    name: 'A target for the ticket shop',
    about: 'Spend 20 weeks of work on four journeys',
    course: 'Scalability, Security and Reliability',
    numbers: 'lost weeks',
  },
  golden: {
    name: 'Four numbers on the wall',
    about: 'Choose four gauges, then live through five very different mornings',
    course: 'Scalability, Security and Reliability',
    numbers: 'seen screens',
  },
  logbook: {
    name: 'A diary worth reading',
    about: 'Decide what each log line holds, and what it can answer at 3 am',
    course: 'Scalability, Security and Reliability',
    numbers: 'answered cost secret',
  },
  spanline: {
    name: 'Follow one request',
    about: 'See where 1.5 seconds go, step by step, and take them out',
    course: 'Scalability, Security and Reliability',
    numbers: 'total changes',
  },
  cardinal: {
    name: 'Count without going broke',
    about: 'Put labels on two counters and watch the bill multiply',
    course: 'Scalability, Security and Reliability',
    numbers: 'answered cost',
  },
  zoomout: {
    name: 'A picture that lies',
    about: 'Zoom out until a six-second peak disappears',
    course: 'Scalability, Security and Reliability',
    numbers: 'points top',
  },
  wolf: {
    name: 'The alarm that cried wolf',
    about: 'Decide what may wake someone, and how long they’ll still get up',
    course: 'Scalability, Security and Reliability',
    numbers: 'caught rings',
  },
  outside: {
    name: 'Is it me or them?',
    about: 'Look from different places until only one cause still fits',
    course: 'Scalability, Security and Reliability',
    numbers: 'solved looks',
  },
  tuesday: {
    name: 'Slow since Tuesday',
    about: 'Slice an average until the guilty change shows itself',
    course: 'Scalability, Security and Reliability',
    numbers: 'wait undone',
  },
  deadline: {
    name: 'How long do you wait?',
    about: 'Choose when to hang up, on a good day and on a bad one',
    course: 'Scalability, Security and Reliability',
    numbers: 'cut busy',
  },
  tryagain: {
    name: 'Three times three times three',
    about: 'Set how often three layers try again, and watch the wave come back',
    course: 'Scalability, Security and Reliability',
    numbers: 'works load peak',
  },
  fuse: {
    name: 'The fuse',
    about: 'Tune a fuse so that few wait in vain and nobody is blocked for nothing',
    course: 'Scalability, Security and Reliability',
    numbers: 'waited blocked wrong on',
  },
  bulkhead: {
    name: 'Watertight rooms',
    about: 'Build walls in a ship before the least important room floods',
    course: 'Scalability, Security and Reliability',
    numbers: 'others normal',
  },
  shed: {
    name: 'Say no early',
    about: 'Three times too many people want in. Decide who gets an answer',
    course: 'Scalability, Security and Reliability',
    numbers: 'pay useful',
  },
  gracefully: {
    name: 'A little worse is fine',
    about: 'Decide for five pieces of a page what happens when one is missing',
    course: 'Scalability, Security and Reliability',
    numbers: 'sold wrong',
  },
  outbox: {
    name: 'Saved, but not sent',
    about: 'Pull the plug at any moment and see whether order and ticket still match',
    course: 'Scalability, Security and Reliability',
    numbers: 'bad',
  },
  partner: {
    name: 'The payment partner is slow',
    about: 'Prepare for a Friday on which nobody answers',
    course: 'Scalability, Security and Reliability',
    numbers: 'sold look twice days',
  },
  batches: {
    name: 'Sixty changes',
    about: 'Bring the same sixty changes out in large or small bundles',
    course: 'Scalability, Security and Reliability',
    numbers: 'down longest',
  },
  canary: {
    name: 'One canary first',
    about: 'Choose how many people get a new version first, and how long you watch',
    course: 'Scalability, Security and Reliability',
    numbers: 'hurt seen',
  },
  bluegreen: {
    name: 'Two of everything for a minute',
    about: 'Swap ten servers in three ways, with a broken version',
    course: 'Scalability, Security and Reliability',
    numbers: 'trouble',
  },
  flags: {
    name: 'A switch for every feature',
    about: 'Decide who sees a new feature, without a new release',
    course: 'Scalability, Security and Reliability',
    numbers: 'count team angry on',
  },
  expand: {
    name: 'Change the table while people eat',
    about: 'Rename a column in six moves without a failed order',
    course: 'Scalability, Security and Reliability',
    numbers: 'done slips',
  },
  wayback: {
    name: 'The way back',
    about: 'Five releases that turn out to be mistakes. Which of them can be undone?',
    course: 'Scalability, Security and Reliability',
    numbers: 'worst lost',
  },
  settings: {
    name: 'Settings are code, too',
    about: 'Five small slips are waiting. Choose what stops them',
    course: 'Scalability, Security and Reliability',
    numbers: 'minutes slow',
  },
  friday: {
    name: 'Friday, 4 pm',
    about: 'Four things are ready, and the weekend is close',
    course: 'Scalability, Security and Reliability',
    numbers: 'sum',
  },
  zones: {
    name: 'One building burns',
    about: 'Spread servers and the database so that any building may burn down',
    course: 'Scalability, Security and Reliability',
    numbers: 'share wait servers',
  },
  losing: {
    name: 'How much may you lose?',
    about: 'Choose a safety net for three kinds of data, and let the fire break out at any time',
    course: 'Scalability, Security and Reliability',
    numbers: 'gap back cost',
  },
  restoring: {
    name: 'The backup nobody tried',
    about: 'Rehearse until the backup really brings the shop back',
    course: 'Scalability, Security and Reliability',
    numbers: 'works hours',
  },
  chaos: {
    name: 'Break it on purpose',
    about: 'Pull five plugs without hurting many people',
    course: 'Scalability, Security and Reliability',
    numbers: 'found hurt tried',
  },
  command: {
    name: 'Who does what?',
    about: 'Twelve people in one call. Give them roles and watch the lines',
    course: 'Scalability, Security and Reliability',
    numbers: 'minutes people',
  },
  nofault: {
    name: 'Nobody’s fault',
    about: 'A tired evening, repeated a hundred times. What really helps?',
    course: 'Scalability, Security and Reliability',
    numbers: 'gone told days',
  },
  finale: {
    name: 'The concert of the year',
    about: 'A wave of fans, an army of robots and a fire, all within an hour',
    course: 'Scalability, Security and Reliability',
    numbers: 'fans down twice days',
  },
  sprout: {
    name: 'Grow a tree',
    about: 'Type a few tags, forget half of them, and see the tree your browser makes of it',
    course: 'Web Applications',
    numbers: 'entries endings',
  },
  argue: {
    name: 'The rule with the last word',
    about: 'Write a rule of your own, and beat three others without shouting',
    course: 'Web Applications',
    numbers: 'green ids shout',
  },
  halves: {
    name: 'Two halves in one row',
    about: 'Give two cards some space without pushing one of them out',
    course: 'Web Applications',
    numbers: 'row pad gap',
  },
  leftover: {
    name: 'Too much room, too little room',
    about: 'Decide who grows and who gives way when a row changes its width',
    course: 'Web Applications',
    numbers: 'search button spill',
  },
  fitgrid: {
    name: 'One line, three screens',
    about: 'Set the smallest width of a card, and watch a phone, a tablet and a wall',
    course: 'Web Applications',
    numbers: 'phone wall',
  },
  stages: {
    name: 'What moving costs',
    about: 'Move a flag in five ways, and see what the browser has to redo each time',
    course: 'Web Applications',
    numbers: 'moved fps things',
  },
  askfirst: {
    name: 'Questions first',
    about: 'Sort eight steps so that the page is laid out only once',
    course: 'Web Applications',
    numbers: 'forced right',
  },
  invitation: {
    name: 'Four complaints, one page',
    about: 'Look into a broken page, and repair each fault at its cause',
    course: 'Web Applications',
    numbers: 'fixed',
  },
  nextup: {
    name: 'What comes next?',
    about: 'Give four lines a time to speak, and watch in which order the browser gets to them',
    course: 'Web Applications',
    numbers: 'reversed',
  },
  travel: {
    name: 'A click on its way',
    about: 'Press a box inside a box inside a box, and see who hears about it',
    course: 'Web Applications',
    numbers: 'trash deleted opened closed',
  },
  pieces: {
    name: 'One pair of hands',
    about: 'Cut a long job into pieces, and freeze your own page to feel the difference',
    course: 'Web Applications',
    numbers: 'worst done',
  },
  pause: {
    name: 'After the last letter',
    about: 'Choose when a search starts, for recorded typing and for your own',
    course: 'Web Applications',
    numbers: 'requests delay',
  },
  painted: {
    name: 'The painted button',
    about: 'Teach a colored box everything that a real button can do',
    course: 'Web Applications',
    numbers: 'able',
  },
  doorcheck: {
    name: 'Two people check the ticket',
    about: 'Decide what the browser checks and what the server checks, and let six orders in',
    course: 'Web Applications',
    numbers: 'bad slow',
  },
  draft: {
    name: 'Twenty minutes of writing',
    about: 'Keep a draft in up to three places, and let five mishaps happen',
    course: 'Web Applications',
    numbers: 'lost leak',
  },
  saturday: {
    name: 'Six guests and a form',
    about: 'Set up a form so that six unlucky people all get onto the list',
    course: 'Web Applications',
    numbers: 'made',
  },
  derived: {
    name: 'Who updates the number?',
    about: 'Let guests come and go, and see which numbers on the page fall behind',
    course: 'Web Applications',
    numbers: 'wrong notes events',
  },
  picture: {
    name: 'The page is a picture',
    about: 'Edit the data of a dinner as text, and the page is drawn again with every key',
    course: 'Web Applications',
    numbers: 'guests full twice missing',
  },
  spot: {
    name: 'Notes that wander',
    about: 'A real list with real fields: choose how rows are recognized, then let somebody join',
    course: 'Web Applications',
    numbers: 'joined mixed born',
  },
  home: {
    name: 'Five things and four homes',
    about:
      'Decide where each piece of state is kept, then reload, share the link and visit as somebody else',
    course: 'Web Applications',
    numbers: 'wrong',
  },
  trail: {
    name: 'What Back brings back',
    about: 'Decide which steps leave a page in the history, then press Back like Mina does',
    course: 'Web Applications',
    numbers: 'surprises presses out',
  },
  timetravel: {
    name: 'A tablecloth with a past',
    about: 'Paint a tablecloth, undo it, and compare three ways to keep the old versions',
    course: 'Web Applications',
    numbers: 'painted undone memory',
  },
  ghosts: {
    name: 'Screens that can’t exist',
    about: 'Drive a page with three switches into nonsense, then try it with one word',
    course: 'Web Applications',
    numbers: 'events failures ghosts',
  },
  liar: {
    name: 'Five phones, one dinner',
    about: 'Find out why five guests see five different things, and repair the app until they agree',
    course: 'Web Applications',
    numbers: 'right',
  },
  lastyear: {
    name: 'Three generations of an app',
    about: 'Edit the answer of a server, and see what each of three app versions makes of it',
    course: 'Web Applications',
    numbers: 'working broken',
  },
  tray: {
    name: 'Ten dishes and their cooks',
    about: 'Choose which fields to fetch and in how many trips, and watch the requests on a timeline',
    course: 'Web Applications',
    numbers: 'missing extra time distance',
  },
  turnpage: {
    name: 'Turning pages while others write',
    about: 'Read comments page by page while new ones come in at the top',
    course: 'Web Applications',
    numbers: 'pages written repeated skipped',
  },
  lastword: {
    name: 'Three questions, three answers',
    about: 'Set how long each answer takes, and decide which of them may reach the screen',
    course: 'Web Applications',
    numbers: 'scrambled right vain',
  },
  asif: {
    name: 'A heart on credit',
    about: 'Press a real heart button in front of a slow server that sometimes says no',
    course: 'Web Applications',
    numbers: 'felt yes no lie',
  },
  yesterday: {
    name: 'A day with an old list',
    about: 'Set how long a list counts as fresh, and look at it eleven times during the day',
    course: 'Web Applications',
    numbers: 'waits stale requests',
  },
  twocooks: {
    name: 'Two cooks, one recipe',
    about: 'Edit the same recipe on two phones, and save both',
    course: 'Web Applications',
    numbers: 'noor ben lost',
  },
  golive: {
    name: 'Five phones and a tunnel',
    about: 'Give an app the right tools, then play an evening with bad signal and lost answers',
    course: 'Web Applications',
    numbers: 'agree requests',
  },
  midletter: {
    name: 'A letter of 40 minutes',
    about: 'Set how long a sign-in lasts, and see what happens to a long letter and to the next guest',
    course: 'Web Applications',
    numbers: 'lost prompts stranger',
  },
  kitten: {
    name: 'Orders from the kitten page',
    about: 'Five ways lead to your server. Decide which of them may place an order',
    course: 'Web Applications',
    numbers: 'orders works',
  },
  fourplaces: {
    name: 'One comment, four places',
    about: 'Type a comment and pack it for a text, a label, a link and a program',
    course: 'Web Applications',
    numbers: 'bad odd',
  },
  houseguest: {
    name: 'A map moves in',
    about: 'Invite a map from another company into a page, and decide what it can reach',
    course: 'Web Applications',
    numbers: 'map reach',
  },
  devtools: {
    name: 'Press F12',
    about: 'Look behind a page with the developer tools, and clear out what doesn’t belong there',
    course: 'Web Applications',
    numbers: 'leaks missing',
  },
  paid: {
    name: 'Five customers at the till',
    about: 'Decide whose word counts as a payment, and serve five customers',
    course: 'Web Applications',
    numbers: 'seen wrong',
  },
  walkthrough: {
    name: 'Fifty minutes before dinner',
    about: 'Knock on five places of an app, and spend your time where it helps the most',
    course: 'Web Applications',
    numbers: 'risk minutes',
  },
  cooked: {
    name: 'Four pages, four kitchens',
    about:
      'Decide for each page where it’s cooked, and see how long people wait and how much the server has to do',
    course: 'Web Applications',
    numbers: 'wrong late work',
  },
  feeling: {
    name: 'A page you can feel',
    about: 'Load a page in real time, press a heart, and bring three numbers into the green',
    course: 'Web Applications',
    numbers: 'lcp inp cls',
  },
  suitcase: {
    name: 'What’s in the suitcase?',
    about: 'Unpack a program that’s too big, tile by tile',
    course: 'Web Applications',
    numbers: 'start broken',
  },
  holdstill: {
    name: 'Hit the right button',
    about: 'Press Cancel while things are still pushing into the page',
    course: 'Web Applications',
    numbers: 'cls wrong holes',
  },
  longlist: {
    name: 'Ten thousand real rows',
    about: 'Scroll through 10,000 rows, built all at once or only where you look',
    course: 'Web Applications',
    numbers: 'rows nodes gap seen',
  },
  mondaytab: {
    name: 'Kim’s tab, Monday to Friday',
    about: 'Release a new version every evening without breaking an old tab',
    course: 'Web Applications',
    numbers: 'errors lost keep',
  },
  whereto: {
    name: 'Three keys, no mouse',
    about: 'Delete two dishes with the keyboard, and hear what a screen reader says',
    course: 'Web Applications',
    numbers: 'gone escaped lost keys',
  },
  dinner: {
    name: 'An hour before dinner',
    about: 'Spend 60 minutes on repairs, and watch three phones at eight o’clock',
    course: 'Web Applications',
    numbers: 'first photo ready twice stale minutes',
  },
  rentbuy: {
    name: 'Buy or rent?',
    about: 'Decide how many machines to buy and how many to rent, hour by hour',
    course: 'Cloud Computing',
    numbers: 'cost own evening',
  },
  hosts: {
    name: 'Ten guests, three hosts',
    about: 'Fit ten rented machines into three real ones, by cores and by memory',
    course: 'Cloud Computing',
    numbers: 'placed',
  },
  sizes: {
    name: 'Three programs and a menu',
    about: 'Pick kind and size of a machine for a web page, a printer and a database',
    course: 'Cloud Computing',
    numbers: 'month tight',
  },
  credits: {
    name: 'A piggy bank for minutes',
    about: 'Run three hours of work on a cheap machine that has to save up for it',
    course: 'Cloud Computing',
    numbers: 'small work slowed done',
  },
  baked: {
    name: 'Dressed before it wakes up',
    about: 'Move chores from the start of a machine into its image',
    course: 'Cloud Computing',
    numbers: 'ready leaked stale builds',
  },
  survive: {
    name: 'What’s left in the morning',
    about: 'Put three things on three kinds of disks, and delete the machine',
    course: 'Cloud Computing',
    numbers: 'gone lost stuck month',
  },
  whose: {
    name: 'A year with seven surprises',
    about: 'Hand over more or fewer duties, and see who answers the phone',
    course: 'Cloud Computing',
    numbers: 'hit duties own',
  },
  movein: {
    name: 'Out of the closet',
    about: 'Move 48,000 orders while new ones keep coming in',
    course: 'Cloud Computing',
    numbers: 'moved lost away off',
  },
  threehouses: {
    name: 'Three houses, one city',
    about: 'Spread machines over houses and turn off a light',
    course: 'Cloud Computing',
    numbers: 'machines dark lit refused',
  },
  whichcity: {
    name: 'A city for your machines',
    about: 'Weigh distance, price, exhaust and law on a map of the world',
    course: 'Cloud Computing',
    numbers: 'vienna ms price grams eu',
  },
  scopes: {
    name: 'How far does it reach?',
    about: 'Find the parts of a shop that live in only one house',
    course: 'Cloud Computing',
    numbers: 'dark open month',
  },
  standby: {
    name: 'A second kitchen',
    about: 'Prepare a second city, from a backup to a whole shop, and time the move',
    course: 'Cloud Computing',
    numbers: 'down lost month',
  },
  switchover: {
    name: 'The sign on the door',
    about: 'Send visitors to another city, quickly and without false alarms',
    course: 'Cloud Computing',
    numbers: 'most alarms',
  },
  stayhome: {
    name: 'Where Eva’s name turns up',
    about: 'Follow the data of one order through five services and three cities',
    course: 'Cloud Computing',
    numbers: 'leaks broken apart',
  },
  chatty: {
    name: 'Two programs that chat all day',
    about: 'See what crosses the street between two houses, and what it costs',
    course: 'Cloud Computing',
    numbers: 'cost houses',
  },
  quietcity: {
    name: 'Wait or move?',
    about: 'Find a rule for outages of unknown length, and then play one live',
    course: 'Cloud Computing',
    numbers: 'mean outages',
  },
  shelves: {
    name: 'Three kinds of shelves',
    about: 'Change a file on a disk, in a shared folder and in object storage',
    course: 'Cloud Computing',
    numbers: 'amp moved size',
  },
  prefix: {
    name: 'Folders that don’t exist',
    about: 'Type the beginning of a name and see what a storage answers',
    course: 'Cloud Computing',
    numbers: 'vienna extra',
  },
  multipart: {
    name: 'A movie on a train',
    about: 'Choose the size of the pieces and how many travel at once',
    course: 'Cloud Computing',
    numbers: 'finished pieces tunnel',
  },
  signedlink: {
    name: 'A link with a signature',
    about: 'Sign a link, let time pass, and try to change it',
    course: 'Cloud Computing',
    numbers: 'open late sign',
  },
  revisions: {
    name: 'Versions on a pile',
    about: 'Save, delete and restore files with and without old versions',
    course: 'Cloud Computing',
    numbers: 'wild fine',
  },
  coldshelf: {
    name: 'Door, back room, cellar',
    about: 'Decide when photos move to a cheaper place',
    course: 'Cloud Computing',
    numbers: 'cost waits',
  },
  photovault: {
    name: 'The path of a photo',
    about: 'Build a storage for two million photos and play a year',
    course: 'Cloud Computing',
    numbers: 'ok cost',
  },
  spares: {
    name: 'A photo in pieces',
    about: 'Cut a photo up, compute spare pieces, and break disks and houses',
    course: 'Cloud Computing',
    numbers: 'alive dark broken space',
  },
  layercake: {
    name: 'Layers of an image',
    about: 'Reorder a recipe and see which layers are built again',
    course: 'Cloud Computing',
    numbers: 'ok secs mb',
  },
  density: {
    name: 'Walls or curtains?',
    about: 'Fill a host with programs and let one of them break out',
    course: 'Cloud Computing',
    numbers: 'n hole hit',
  },
  reconcile: {
    name: 'Wanted and there',
    about: 'Stop boxes and machines while somebody keeps comparing',
    course: 'Cloud Computing',
    numbers: 'lost dark gap hands want',
  },
  requests: {
    name: 'Room for twelve boxes',
    about: 'Reserve memory and cores, and set the limits',
    course: 'Cloud Computing',
    numbers: 'placed killed slow machines booked',
  },
  probes: {
    name: 'Alive, but not ready',
    about: 'Ask a box two questions and watch four minutes of its life',
    course: 'Cloud Computing',
    numbers: 'errors restarts good',
  },
  rolling: {
    name: 'One in, one out',
    about: 'Replace eight boxes, first with a good version and then with a broken one',
    course: 'Cloud Computing',
    numbers: 'good bad',
  },
  labels: {
    name: 'Look for the label',
    about: 'Change labels and see where the door sends its visitors',
    course: 'Cloud Computing',
    numbers: 'inside errors kept ones',
  },
  fixpods: {
    name: 'Five boxes in trouble',
    about: 'Read what happened, read the log, and repair the wish',
    course: 'Cloud Computing',
    numbers: 'fine',
  },
  perphoto: {
    name: 'A helper for each photo',
    about: 'Drop photos into a bucket and watch who wakes up',
    course: 'Cloud Computing',
    numbers: 'out runs busy in',
  },
  memdial: {
    name: 'The memory dial',
    about: 'Give a function more memory and compare time and cost',
    course: 'Cloud Computing',
    numbers: 'image ms cost fits',
  },
  helperflood: {
    name: 'A thousand helpers, one database',
    about: 'Send a rush through functions to a database with 100 lines',
    course: 'Cloud Computing',
    numbers: 'burst failed again secs peak',
  },
  visible: {
    name: 'Out of sight for a moment',
    about: 'Choose how long a letter stays hidden while somebody works on it',
    course: 'Cloud Computing',
    numbers: 'crash printed secs work',
  },
  badletters: {
    name: 'The letter nobody can read',
    about: 'Keep two broken letters from stopping all the others',
    course: 'Cloud Computing',
    numbers: 'done innocent stuck twice rounds',
  },
  eventbus: {
    name: 'Who listens to what?',
    about: 'Write rules so that three listeners hear exactly what they need',
    course: 'Cloud Computing',
    numbers: 'right',
  },
  stepflow: {
    name: 'Steps with a way back',
    about: 'Let four steps survive a stutter, a broken printer and a crash',
    course: 'Cloud Computing',
    numbers: 'well',
  },
  bookline: {
    name: 'From phone to bookshelf',
    about: 'Build the way of an order and send 400 of them at once',
    course: 'Cloud Computing',
    numbers: 'lost twice stuck minutes links',
  },
  badge: {
    name: 'A key or a badge?',
    about: 'Let somebody copy a key, and see how long it’s worth something',
    course: 'Cloud Computing',
    numbers: 'badge thief broken doors',
  },
  verdict: {
    name: 'Allow, deny, or nothing',
    about: 'Write three rules and watch how six requests are decided',
    course: 'Cloud Computing',
    numbers: 'right',
  },
  trimstar: {
    name: 'Take the star apart',
    about: 'Remove rights that nobody uses, then let a year go by',
    course: 'Cloud Computing',
    numbers: 'left broken ran',
  },
  visitor: {
    name: 'A visitor from another account',
    about: 'Let the right guest in, for the right customer',
    course: 'Cloud Computing',
    numbers: 'right',
  },
  openbucket: {
    name: 'The box on the sidewalk',
    about: 'Show one picture to everybody without opening the whole bucket',
    course: 'Cloud Computing',
    numbers: 'shown leaked all',
  },
  accounts: {
    name: 'Walls between accounts',
    about: 'Spread six things over accounts, then let somebody break in',
    course: 'Cloud Computing',
    numbers: 'accounts play shop calm hit',
  },
  rotate: {
    name: 'Change the lock at noon',
    about: 'Swap a password while four programs keep using it',
    course: 'Cloud Computing',
    numbers: 'errors done',
  },
  lastday: {
    name: 'The last day at work',
    about: 'Close seven ways in without stopping the backup',
    course: 'Cloud Computing',
    numbers: 'left broken',
  },
  thebill: {
    name: 'A bill with 48 lines',
    about: 'Open a bill group by group until you find what has grown',
    course: 'Cloud Computing',
    numbers: 'lines grown',
  },
  egress: {
    name: 'It costs to leave',
    about: 'Follow four streams of data and make the bill smaller',
    course: 'Cloud Computing',
    numbers: 'views sum',
  },
  commit: {
    name: 'How much do you promise?',
    about: 'Draw a line through 168 hours and compare two years',
    course: 'Cloud Computing',
    numbers: 'year half level',
  },
  spotmarket: {
    name: 'The cheap seats',
    about: 'Finish a night’s work on a machine that’s taken away again and again',
    course: 'Cloud Computing',
    numbers: 'ready cost cheap',
  },
  bored: {
    name: 'Lights off at night',
    about: 'Switch a test shop on and off without locking anybody out',
    course: 'Cloud Computing',
    numbers: 'on missing',
  },
  whoordered: {
    name: 'Who ordered this?',
    about: 'Set a bell for thirty forgotten machines',
    course: 'Cloud Computing',
    numbers: 'damage alarms watch',
  },
  halve: {
    name: 'Half the bill in ten days',
    about: 'Put seven measures in the right order',
    course: 'Cloud Computing',
    numbers: 'sum days',
  },
  clicked: {
    name: 'Somebody clicked something',
    about: 'Compare a recipe with what’s really running, and settle the differences',
    course: 'Cloud Computing',
    numbers: 'apart wise',
  },
  planfirst: {
    name: 'Look before you leap',
    about: 'Edit a recipe and read what would happen before it does',
    course: 'Cloud Computing',
    numbers: 'done added changed lost',
  },
  needs: {
    name: 'What needs what?',
    about: 'Build seven things in rounds, without one of them missing what it needs',
    course: 'Cloud Computing',
    numbers: 'done failed minutes',
  },
  statelock: {
    name: 'The notebook in the kitchen',
    about: 'Let two people change the same notebook at the same time',
    course: 'Cloud Computing',
    numbers: 'real lost waited',
  },
  kitchens: {
    name: 'One recipe, three kitchens',
    about: 'Set up testing, rehearsal and the live shop from one recipe',
    course: 'Cloud Computing',
    numbers: 'good',
  },
  replaceit: {
    name: 'Don’t fix it, replace it',
    about: 'Turn four repaired machines into four twins',
    course: 'Cloud Computing',
    numbers: 'kinds fresh works junk',
  },
  fromnothing: {
    name: 'Rebuild it by Friday',
    about: 'Prepare for the day when the whole account is gone',
    course: 'Cloud Computing',
    numbers: 'hours days',
  },
  flipover: {
    name: 'The understudy',
    about: 'Let a second database step in when the first one goes dark',
    course: 'Cloud Computing',
    numbers: 'back lost',
  },
  apart: {
    name: 'The stove and the pantry',
    about: 'Run a database with and without a shared store of data',
    course: 'Cloud Computing',
    numbers: 'waiting cost data',
  },
  scanned: {
    name: 'Read less, pay less',
    about: 'Ask one question about March and watch how much is read for it',
    course: 'Cloud Computing',
    numbers: 'cost',
  },
  tablekeys: {
    name: 'A drawer with a good name',
    about: 'Choose what decides in which drawer an order ends up',
    course: 'Cloud Computing',
    numbers: 'open read hottest',
  },
  quota: {
    name: 'The limit nobody read',
    about: 'Prepare five limits for eight times as many visitors',
    course: 'Cloud Computing',
    numbers: 'times blocked asked before',
  },
  control: {
    name: 'When the control room goes dark',
    about: 'Survive an afternoon on which nothing new can be started',
    course: 'Cloud Computing',
    numbers: 'lost total ok',
  },
  oldorders: {
    name: 'Ten years of orders',
    about: 'Spread ten years over four kinds of storage',
    course: 'Cloud Computing',
    numbers: 'cost ok',
  },
  sevenways: {
    name: 'Seven ways to move',
    about: 'Empty a basement with five programs before the lease ends',
    course: 'Cloud Computing',
    numbers: 'days month bad',
  },
  truck: {
    name: 'A truck full of disks',
    about: 'Race a truck against an internet line',
    course: 'Cloud Computing',
    numbers: 'tb days pause fits cost',
  },
  halfhalf: {
    name: 'Half here, half there',
    about: 'Keep a shop quick although its database is in a basement',
    course: 'Cloud Computing',
    numbers: 'page cost survives',
  },
  twoclouds: {
    name: 'How hard is it to leave?',
    about: 'Decide for each part how tightly it’s tied to one cloud',
    course: 'Cloud Computing',
    numbers: 'care exit',
  },
  edgeof: {
    name: 'Close to the camera',
    about: 'Spread three jobs over a camera, a box and the cloud',
    course: 'Cloud Computing',
    numbers: 'ok cut',
  },
  sunny: {
    name: 'When the wind blows',
    about: 'Find a clean hour and a clean place for seven hours of computing',
    course: 'Cloud Computing',
    numbers: 'kg cost ok',
  },
  december: {
    name: 'December',
    about: 'Turn off a whole city in the best week of the year',
    course: 'Cloud Computing',
    numbers: 'out ms turned back cost',
  },
  dockdesk: {
    name: 'A laptop with Docker',
    about: 'Type real commands and watch images and containers come and go',
    course: 'Docker and Kubernetes',
    numbers: 'most left images',
  },
  bench: {
    name: 'The price of a line',
    about: 'Change a Dockerfile and see what each line costs in the next build',
    course: 'Docker and Kubernetes',
    numbers: 'quick',
  },
  xray: {
    name: 'An X-ray of an image',
    about: 'See what takes up the space, and leave it out',
    course: 'Docker and Kubernetes',
    numbers: 'mb secret',
  },
  glass: {
    name: 'Sheets of glass',
    about: 'Look through the layers of an image, and write only on the top one',
    course: 'Docker and Kubernetes',
    numbers: 'old lost',
  },
  switchboard: {
    name: 'The switchboard',
    about: 'Plug three containers into networks and follow a request',
    course: 'Docker and Kubernetes',
    numbers: 'page open',
  },
  composer: {
    name: 'Who’s ready first?',
    about: 'Start three containers from one file and watch the first seconds',
    course: 'Docker and Kubernetes',
    numbers: 'crashes ready',
  },
  noteboard: {
    name: 'Notes on a board',
    about: 'Send the staff of a cluster home one by one, and see which work is left undone.',
    course: 'Docker and Kubernetes',
    numbers: 'running waiting',
  },
  onename: {
    name: 'One name for all of them',
    about: 'Follow a request through a Service to pods whose addresses keep changing.',
    course: 'Docker and Kubernetes',
    numbers: 'seen ok',
  },
  twoplaces: {
    name: 'One image, two rooms',
    about: 'Change a setting and find out when the running program notices.',
    course: 'Docker and Kubernetes',
    numbers: 'lb restarts',
  },
  seating: {
    name: 'Who sits where?',
    about: 'Seat eight pods on four machines and see how the scheduler decides.',
    course: 'Docker and Kubernetes',
    numbers: 'seated pairs',
  },
  filmstrip: {
    name: 'Three evenings on film',
    about: 'Bring a site through an update, a broken version and new machines without losing a visitor.',
    course: 'Docker and Kubernetes',
    numbers: 'nights copies',
  },
  crewdesk: {
    name: 'Four patients',
    about: 'Find out with real commands why four parts of a cluster don’t run, and repair them.',
    course: 'Docker and Kubernetes',
    numbers: 'healthy',
  },
  lockers: {
    name: 'Lockers with a name',
    about: 'Throw pods away and see whether their notes come back.',
    course: 'Docker and Kubernetes',
    numbers: 'back shelf',
  },
  nightshift: {
    name: 'A night with jobs',
    about: 'Plan reports for one night, with a slow hour and a gap in the middle.',
    course: 'Docker and Kubernetes',
    numbers: 'out most cut done',
  },
  drawday: {
    name: 'A day you draw yourself',
    about: 'Draw the visitors with your finger and watch the autoscaler try to keep up.',
    course: 'Docker and Kubernetes',
    numbers: 'lost paid top',
  },
  punchcard: {
    name: 'A card with holes',
    about: 'Take rights away from a robot until it can do its two jobs and nothing else.',
    course: 'Docker and Kubernetes',
    numbers: 'jobs harm',
  },
  twonotes: {
    name: 'Two notes that should agree',
    about: 'Let a robot keep a cluster the way Git describes it, even if somebody meddles.',
    course: 'Docker and Kubernetes',
    numbers: 'healed undone same',
  },
  warmday: {
    name: 'The first warm Saturday',
    about: 'Bring a site through a rush, a power cut and an update within twelve minutes.',
    course: 'Docker and Kubernetes',
    numbers: 'over lost copies',
  },
  badday: {
    name: 'One bad day',
    about: 'Change four habits of a program and see which of them saves the most orders',
    course: 'Cloud-Native Architecture',
    numbers: 'lost changes',
  },
  train: {
    name: 'The release train',
    about: 'Let finished changes wait for each other, or let every team go on its own',
    course: 'Cloud-Native Architecture',
    numbers: 'wait teams shared',
  },
  threeroses: {
    name: 'Three roses',
    about: 'Take away facts until every place knows just enough about a rose',
    course: 'Cloud-Native Architecture',
    numbers: 'shared missing',
  },
  thinline: {
    name: 'Where it’s thin',
    about: 'Color nine jobs so that few changes cross a border',
    course: 'Cloud-Native Architecture',
    numbers: 'crossing parts biggest',
  },
  chattycalls: {
    name: 'The price of a question',
    about: 'Move the prices far away and count the trips',
    course: 'Cloud-Native Architecture',
    numbers: 'ms items away city',
  },
  walls: {
    name: 'Walls inside one house',
    about: 'Close shortcuts between rooms, and see which of them were worth it',
    course: 'Cloud-Native Architecture',
    numbers: 'broken days desks',
  },
  vine: {
    name: 'A vine around an old tree',
    about: 'Move six paths to a new program, a small share first',
    course: 'Cloud-Native Architecture',
    numbers: 'old moved hurt',
  },
  cutshop: {
    name: 'Cut the flower shop',
    about: 'Put eleven jobs into programs and keep an eye on four limits',
    course: 'Cloud-Native Architecture',
    numbers: 'wait ms care waste',
  },
  threereaders: {
    name: 'A promise in writing',
    about: 'Change an answer in eight ways and see which of its three readers break',
    course: 'Cloud-Native Architecture',
    numbers: 'made broken',
  },
  wirebytes: {
    name: 'Numbers instead of names',
    about: 'Write the same order in 95 bytes and in 11, and tap every single one',
    course: 'Cloud-Native Architecture',
    numbers: 'bytes wrong new',
  },
  longcall: {
    name: 'The call that never ends',
    about: 'Start more copies and find out whether anybody calls them',
    course: 'Cloud-Native Architecture',
    numbers: 'most idle copies ms',
  },
  leases: {
    name: 'A list that’s a little old',
    about: 'Decide how quickly an address disappears from the list',
    course: 'Cloud-Native Architecture',
    numbers: 'wrong kicked asks',
  },
  howareyou: {
    name: 'How are you, really?',
    about: 'Choose the question that decides which copy gets visitors',
    course: 'Cloud-Native Architecture',
    numbers: 'lost',
  },
  assistants: {
    name: 'An assistant for every program',
    about: 'Move retries and encryption out of the programs, and see what it costs',
    course: 'Cloud-Native Architecture',
    numbers: 'mb days retries services ms',
  },
  travelclock: {
    name: 'The clock travels along',
    about: 'Let a slow service find out that the customer has already left',
    course: 'Cloud-Native Architecture',
    numbers: 'wasted happy slow',
  },
  onescreen: {
    name: 'One screen, six kitchens',
    about: 'Decide for six parts of a screen whether they’re worth waiting for',
    course: 'Cloud-Native Architecture',
    numbers: 'slow broken parts jumps empty',
  },
  whohears: {
    name: 'Somebody ordered roses',
    about: 'Decide who gets asked and who just listens, and let one of them have a bad day',
    course: 'Cloud-Native Architecture',
    numbers: 'ms lost wrong down',
  },
  inenvelope: {
    name: 'What’s in the envelope?',
    about: 'Fill an envelope for four readers, without telling them too much',
    course: 'Cloud-Native Architecture',
    numbers: 'asks loose bytes lost',
  },
  bookmarks: {
    name: 'A diary you can read twice',
    about: 'Repair a counter, move its bookmark back and read all pages again',
    course: 'Cloud-Native Architecture',
    numbers: 'right twice stock',
  },
  keylanes: {
    name: 'Lanes for what belongs together',
    about: 'Sort forty letters into lanes and find the ones that were read too early',
    course: 'Cloud-Native Architecture',
    numbers: 'mixed wait lanes',
  },
  conductor: {
    name: 'With or without a conductor',
    about: 'Let the fourth of five steps fail and see who undoes the first three',
    course: 'Cloud-Native Architecture',
    numbers: 'left failed links',
  },
  powercut: {
    name: 'Pull the plug',
    about: 'Cut the power in the middle of an order and count how often the card is charged',
    course: 'Cloud-Native Architecture',
    numbers: 'charges done risky cuts',
  },
  lostletter: {
    name: 'The bouquet that never came',
    about: 'Catch eighteen orders that got lost without anybody noticing',
    course: 'Cloud-Native Architecture',
    numbers: 'silent late behind calls',
  },
  onepantry: {
    name: 'One pantry, five cooks',
    about: 'Rename three columns of a table that five programs read, without breaking any',
    course: 'Cloud-Native Architecture',
    numbers: 'changes broken moved',
  },
  askorcopy: {
    name: 'Ask, or keep a copy?',
    about: 'Choose for four facts whether a page asks for them or keeps a copy',
    course: 'Cloud-Native Architecture',
    numbers: 'ms wrong loose ears down dead',
  },
  questionbook: {
    name: 'A notebook for questions',
    about: 'Give the busiest questions their own notebook, and look over Ana’s shoulder',
    course: 'Cloud-Native Architecture',
    numbers: 'ms books gone',
  },
  everyrose: {
    name: 'Everything that ever happened',
    about: 'Find a typo in the book of a cold room and correct it without erasing',
    course: 'Cloud-Native Architecture',
    numbers: 'off erased reads',
  },
  shoulder: {
    name: 'Reading over the shoulder',
    about: 'Copy twelve prices while people keep changing them',
    course: 'Cloud-Native Architecture',
    numbers: 'done wrong waits how',
  },
  forgetme: {
    name: 'Forget me, everywhere',
    about: 'Delete one address from eleven places, and leave one of them alone',
    course: 'Cloud-Native Architecture',
    numbers: 'left law day',
  },
  lastforty: {
    name: 'The last forty roses',
    about: 'Sell forty roses to three hundred people, each of them once',
    course: 'Cloud-Native Architecture',
    numbers: 'sold double angry',
  },
  pockets: {
    name: 'Nothing in the pockets',
    about: 'Send copies of the shop home, and see what was only in their pockets',
    course: 'Cloud-Native Architecture',
    numbers: 'closed lost ms',
  },
  countline: {
    name: 'Count the line, not the sweat',
    about: 'Decide when more helpers are called while photos pile up',
    course: 'Cloud-Native Architecture',
    numbers: 'wait turns paid',
  },
  warmchair: {
    name: 'Keep a chair warm',
    about: 'Fill a few seats with placeholders that get up when a rush comes',
    course: 'Cloud-Native Architecture',
    numbers: 'wait rush machines',
  },
  slowerplease: {
    name: 'Slower, please',
    about: 'Pull a brake at the right station, so that no bouquet ends up on the floor',
    course: 'Cloud-Native Architecture',
    numbers: 'at lost out',
  },
  howmany: {
    name: 'How many at once?',
    about: 'Let a program feel how many calls a bank has room for',
    course: 'Cloud-Native Architecture',
    numbers: 'ms idle',
  },
  staysjam: {
    name: 'The jam that stays',
    about: 'Clear a jam whose cause has been gone for half an hour',
    course: 'Cloud-Native Architecture',
    numbers: 'load tries well turned',
  },
  dealtcards: {
    name: 'Dealt like cards',
    about: 'Deal eight copies to 56 customers, so that a broken app hurts almost nobody',
    course: 'Cloud-Native Architecture',
    numbers: 'bad dead half load',
  },
  nightbefore: {
    name: 'The night before Valentine’s Day',
    about: 'Keep the line short during a burst while one of four copies recovers',
    course: 'Cloud-Native Architecture',
    numbers: 'wait lost falls away',
  },
  caretaker: {
    name: 'Look, compare, repair',
    about:
      'Change a list, crash copies, and see who notices: somebody who waits for messages, or somebody who looks',
    course: 'Cloud-Native Architecture',
    numbers: 'missed wrong copies how',
  },
  oneform: {
    name: 'One form instead of nine files',
    about: 'Give five short answers, and read the nine files that a form makes out of them',
    course: 'Cloud-Native Architecture',
    numbers: 'files open data size new',
  },
  guardrails: {
    name: 'Guardrails, not gates',
    about:
      'Choose rules for what may enter the cluster, and see whom they’d stop, for good or for no reason',
    course: 'Cloud-Native Architecture',
    numbers: 'risky wrong stop seen',
  },
  oneorten: {
    name: 'One house or ten?',
    about: 'Split a shop into clusters, by service or by city, and turn off the light in one of them',
    course: 'Cloud-Native Architecture',
    numbers: 'hurt hours test',
  },
  passport: {
    name: 'A passport for an hour',
    about: 'Decide what a service asks the five visitors at its door',
    course: 'Cloud-Native Architecture',
    numbers: 'wrong shut checks',
  },
  ownshop: {
    name: 'A shop of your own for the afternoon',
    about: 'Send a request with a note through a shared test shop, up to your own version',
    course: 'Cloud-Native Architecture',
    numbers: 'copies calm mine people minutes',
  },
  oneroad: {
    name: 'Thirty teams, one road',
    about: 'Choose what three people build for thirty teams in one quarter',
    course: 'Cloud-Native Architecture',
    numbers: 'saved used must done',
  },
  followbouquet: {
    name: 'Follow the bouquet',
    about: 'Speed up some of the services that work on one order, and see whether the customer notices',
    course: 'Cloud-Native Architecture',
    numbers: 'total weeks only',
  },
  strangeones: {
    name: 'Keep the strange ones',
    about: 'Decide which orders’ stories are kept, by dice at the start or by what happened at the end',
    course: 'Cloud-Native Architecture',
    numbers: 'errors slow share usual memory',
  },
  rehearse: {
    name: 'Rehearse in the dark',
    about: 'Let a new price service answer along with the old one, and look at every difference',
    course: 'Cloud-Native Architecture',
    numbers: 'calm twice slow done',
  },
  maygo: {
    name: 'May I go now?',
    about: 'Send new versions in an order in which everybody can still read everybody else',
    course: 'Cloud-Native Architecture',
    numbers: 'stock broken shop app',
  },
  onebouquet: {
    name: 'What does one bouquet cost?',
    about:
      'Give back what six services have reserved and never use, without cutting into the busiest hour',
    course: 'Cloud-Native Architecture',
    numbers: 'cents tight trial',
  },
  needany: {
    name: 'Do you need any of this?',
    about:
      'Choose tools for a flower shop, a start-up and a big company, and see how much of the week is left',
    course: 'Cloud-Native Architecture',
    numbers: 'flower posy start',
  },
  mothersday: {
    name: 'Mother’s Day',
    about: 'Spend ten days on getting ready, open the shop, and read what happened',
    course: 'Cloud-Native Architecture',
    numbers: 'share twice days open',
  },
  lampwords: {
    name: 'Speak Lantern',
    about: 'Make a lamp blink with five words, and let the machine do the counting',
    course: 'Compiler Design',
    numbers: 'same lines',
  },
  readorwrite: {
    name: 'Read out or written down',
    about: 'See after how many runs it pays off to translate a program',
    course: 'Compiler Design',
    numbers: 'runs win fresh fog',
  },
  sixdesks: {
    name: 'Six desks in a row',
    about: 'Change a program and follow one of its lines through all six stages of a compiler',
    course: 'Compiler Design',
    numbers: 'words machine desk',
  },
  samelight: {
    name: 'Same light, other words',
    about: 'Rewrite a program, and let nine different inputs check that nobody would notice',
    course: 'Compiler Design',
    numbers: 'same steps',
  },
  meetmiddle: {
    name: 'Meet in the middle',
    about: 'Connect languages and machines, directly or through one shared draft',
    course: 'Compiler Design',
    numbers: 'languages machines shared saved',
  },
  climbladder: {
    name: 'A ladder of compilers',
    about: 'Let a small, slow compiler build a big, quick one, and let that one build itself',
    course: 'Compiler Design',
    numbers: 'same fancy built',
  },
  tinycompiler: {
    name: 'A compiler in your pocket',
    about: 'Type a sum, watch four stages work, and take a wheel out of the clockwork',
    course: 'Compiler Design',
    numbers: 'result broken done first',
  },
  cutmarks: {
    name: 'Where does a word end?',
    about: 'Cut a line of code between its characters until every piece is a word',
    course: 'Compiler Design',
    numbers: 'fine line pieces',
  },
  patternkit: {
    name: 'A pattern workshop',
    about: 'Build a pattern for numbers, names or texts, and see which of ten samples fit',
    course: 'Compiler Design',
    numbers: 'right point quotes',
  },
  wordwalk: {
    name: 'A walk along the letters',
    about: 'Walk through a small map letter by letter, and repair its arrows and ends',
    course: 'Compiler Design',
    numbers: 'right',
  },
  crowdname: {
    name: 'A name for every crowd',
    about: 'Turn a map with crowds into one with a single place at a time, question by question',
    course: 'Compiler Design',
    numbers: 'done crowds circles more',
  },
  samecircles: {
    name: 'Circles that say the same',
    about: 'Compare circles, find the word that tells them apart, or merge them',
    course: 'Compiler Design',
    numbers: 'circles',
  },
  munch: {
    name: 'The longest word wins',
    about: 'Change the order of rules and decide who gets the next piece of text',
    course: 'Compiler Design',
    numbers: 'right pieces',
  },
  indents: {
    name: 'Spaces that mean something',
    about: 'Move lines in and out, and see how spaces turn into marks for beginning and end',
    course: 'Compiler Design',
    numbers: 'once wrong deep',
  },
  twolights: {
    name: 'Two places at once',
    about:
      'Read a text while several circles are lit, and compare that with trying one road after the other',
    course: 'Compiler Design',
    numbers: 'tries looks length',
  },
  selfrule: {
    name: 'A rule that mentions itself',
    about: 'Replace one word again and again, and grow a whole light show out of four short rules',
    course: 'Compiler Design',
    numbers: 'beats used',
  },
  derive: {
    name: 'How a sentence came to be',
    about: 'Grow a sentence from its rules, from the left or from the right, and compare the trees',
    course: 'Compiler Design',
    numbers: 'both brackets steps',
  },
  twotrees: {
    name: 'One sentence, many trees',
    about: 'Type a sentence, and leaf through every tree that the rules allow',
    course: 'Compiler Design',
    numbers: 'trees results',
  },
  tighter: {
    name: 'Who holds on tighter?',
    about: 'Set the strength of every sign, and watch the tree and the result change',
    course: 'Compiler Design',
    numbers: 'result same',
  },
  whoseelse: {
    name: 'Whose else is it?',
    about:
      'Hang an else on one if or the other, and compare what the lamp does in four kinds of weather',
    course: 'Compiler Design',
    numbers: 'right near',
  },
  pilecount: {
    name: 'Counting needs a pile',
    about: 'Read brackets with a map and with a pile, and find a text that only one of them understands',
    course: 'Compiler Design',
    numbers: 'pile map circles length mixed deep',
  },
  rulebench: {
    name: 'A workbench for rules',
    about: 'Write the rules of a small language, and try them on eleven sentences',
    course: 'Compiler Design',
    numbers: 'right',
  },
  descent: {
    name: 'One function for every rule',
    about: 'Watch functions call each other, wait on a pile, and hand their trees back',
    course: 'Compiler Design',
    numbers: 'deep done',
  },
  peekwords: {
    name: 'How far ahead?',
    about: 'Change how four kinds of lines are written, and see how many words a parser has to peek at',
    course: 'Compiler Design',
    numbers: 'both need',
  },
  firstafter: {
    name: 'What can come first?',
    about: 'Write rules, and watch two lists grow in rounds until nothing new turns up',
    course: 'Compiler Design',
    numbers: 'minus done',
  },
  tablewalk: {
    name: 'A table that parses',
    about: 'Follow a sentence through a table with a pile next to it, cell by cell',
    course: 'Compiler Design',
    numbers: 'late stuck sums',
  },
  whofirst: {
    name: 'Who asks whom first?',
    about: 'Rewrite rules that go in circles, without losing a single sentence',
    course: 'Compiler Design',
    numbers: 'loops right',
  },
  tugofwar: {
    name: 'A tug-of-war for numbers',
    about: 'Give a new sign two numbers, and decide who gets what’s in the middle',
    course: 'Compiler Design',
    numbers: 'result same',
  },
  trynotes: {
    name: 'Try, go back, remember',
    about: 'Count how often each rule is tried, with notes and without',
    course: 'Compiler Design',
    numbers: 'fits deep tries',
  },
  waitdecide: {
    name: 'Wait first, decide later',
    about:
      'Build a tree from its leaves with two moves, taking and folding, and get into a dead end on purpose',
    course: 'Compiler Design',
    numbers: 'done traps long',
  },
  dotmoves: {
    name: 'A dot that moves',
    about: 'Move a dot through the rules, and see which of them are still possible',
    course: 'Compiler Design',
    numbers: 'mixed places',
  },
  wholemap: {
    name: 'The map of all dots',
    about: 'Write rules, and watch the map of everything a parser could have seen grow circle by circle',
    course: 'Compiler Design',
    numbers: 'circles lines',
  },
  twogrids: {
    name: 'Two grids and a pile',
    about: 'Follow a sentence through the two tables that drive most generated parsers',
    course: 'Compiler Design',
    numbers: 'high done',
  },
  twomoves: {
    name: 'When two moves fit',
    about:
      'Compare four methods on five languages, look into the cells with two entries, and settle them',
    course: 'Compiler Design',
    numbers: 'sums result same',
  },
  keepgoing: {
    name: 'Keep going after a mistake',
    about: 'Switch three habits on and off, and count real mistakes and false alarms',
    course: 'Compiler Design',
    numbers: 'found noise',
  },
  onlychanged: {
    name: 'Read only what changed',
    about: 'Edit a program, and see which parts of its tree can stay',
    course: 'Compiler Design',
    numbers: 'small big',
  },
  bracketshome: {
    name: 'The brackets can go home',
    about: 'Take away everything a tree doesn’t need, until two different texts have the same tree',
    course: 'Compiler Design',
    numbers: 'same most',
  },
  handwalk: {
    name: 'Three ways through a tree',
    about:
      'Calculate a tree by tapping its parts, with as few cups as possible, and compare three walks',
    course: 'Compiler Design',
    numbers: 'walks cups',
  },
  whichone: {
    name: 'Which one is meant?',
    about: 'Change a program until three different rules for names agree about it',
    course: 'Compiler Design',
    numbers: 'agree lights',
  },
  drawers: {
    name: 'A pile of drawers',
    about: 'Write a program, and watch how a compiler looks for each name in a pile of drawers',
    course: 'Compiler Design',
    numbers: 'deep',
  },
  twopasses: {
    name: 'Used before it was written',
    about: 'Sort functions in a file so that a compiler can read it only once',
    course: 'Compiler Design',
    numbers: 'notes passes wrong',
  },
  backpacks: {
    name: 'Names that travel along',
    about: 'Make functions in a loop, and choose what goes into their backpacks',
    course: 'Compiler Design',
    numbers: 'threes ways',
  },
  didyoumean: {
    name: 'Did you mean this?',
    about: 'Tune the rules for a helpful hint until eight typed words are handled right',
    course: 'Compiler Design',
    numbers: 'right',
  },
  renameall: {
    name: 'Rename it everywhere',
    about: 'Rename a variable in a program where the same three letters appear nine times',
    course: 'Compiler Design',
    numbers: 'caught right',
  },
  whenknown: {
    name: 'Before it runs, or while it runs?',
    about:
      'Send a program with a hidden mistake to sea, and compare a check in advance with one on the way',
    course: 'Compiler Design',
    numbers: 'careful crash',
  },
  climbtypes: {
    name: 'Types climb up the tree',
    about: 'Write a value, and watch each part of its tree get a type from the leaves up',
    course: 'Compiler Design',
    numbers: 'bool names',
  },
  guesstypes: {
    name: 'You don’t have to say it',
    about: 'Write a function without types, and collect the clues that give them away',
    course: 'Compiler Design',
    numbers: 'match',
  },
  solveunknown: {
    name: 'Solve for the question mark',
    about: 'Turn a function into equations between types, and solve them one by one',
    course: 'Compiler Design',
    numbers: 'endless solved',
  },
  onebox: {
    name: 'One box for everything',
    about: 'Compare three ways to turn one general function into machine code',
    course: 'Compiler Design',
    numbers: 'big slow',
  },
  whofits: {
    name: 'A dog is an animal',
    about: 'Find out who fits where, for single animals, lists and jobs',
    course: 'Compiler Design',
    numbers: 'crash reversed',
  },
  maybenothing: {
    name: 'Maybe there’s nothing',
    about: 'Change a program until the compiler is sure that a silent radio can’t hurt it',
    course: 'Compiler Design',
    numbers: 'clean lit',
  },
  typerules: {
    name: 'Rules that let good programs in',
    about:
      'Choose the rules of a language so that six mistakes are caught and four good programs get in',
    course: 'Compiler Design',
    numbers: 'caught kept',
  },
  threenames: {
    name: 'Three names per line',
    about:
      'Turn a value into lines with one sign each, and see how many notes are needed at the same time',
    course: 'Compiler Design',
    numbers: 'wide',
  },
  onlyjumps: {
    name: 'Jumps instead of brackets',
    about: 'Watch a program run that has lost all its brackets and only knows jumps',
    course: 'Compiler Design',
    numbers: 'flashes jumps',
  },
  cutblocks: {
    name: 'One way in, one way out',
    about: 'Cut flat code into blocks, and see the map of the program appear',
    course: 'Compiler Design',
    numbers: 'right',
  },
  nowayaround: {
    name: 'Nobody gets past this one',
    about: 'Close a block on the map, and see who can’t be reached anymore',
    course: 'Compiler Design',
    numbers: 'cut weaker',
  },
  newnames: {
    name: 'A new name for every value',
    about: 'Give each value its own name, and see where it’s made and used',
    course: 'Compiler Design',
    numbers: 'meet straight',
  },
  wheremeet: {
    name: 'Where two values meet',
    about: 'Write new values into a map, and watch where their roads run into each other',
    course: 'Compiler Design',
    numbers: 'chain quiet',
  },
  pileorcups: {
    name: 'A pile, or cups with names',
    about: 'Run the same calculation on a machine with a pile and on one with cups',
    course: 'Compiler Design',
    numbers: 'flat tall',
  },
  drawmap: {
    name: 'Draw this map',
    about: 'Write a program whose map looks exactly like the one you’re given',
    course: 'Compiler Design',
    numbers: 'maps',
  },
  stillneeded: {
    name: 'Is this still needed?',
    about: 'Walk through a program backward, and see for each value how long somebody still needs it',
    course: 'Compiler Design',
    numbers: 'dead names width',
  },
  whicharrives: {
    name: 'Which value arrives?',
    about: 'Tap a line, and see all the lines its values may come from',
    course: 'Compiler Design',
    numbers: 'from',
  },
  roundandround: {
    name: 'Round and round, until nothing moves',
    about:
      'Visit the blocks of a program until they agree on what’s needed, with as few visits as possible',
    course: 'Compiler Design',
    numbers: 'calm visits',
  },
  everyroad: {
    name: 'On every road, or on some?',
    about: 'Decide what three blocks do, and find out when an old result can be used again',
    course: 'Compiler Design',
    numbers: 'risky sure',
  },
  maybesign: {
    name: 'When in doubt, say maybe',
    about: 'Calculate with nothing but plus, minus and zero, and compare it with the truth',
    course: 'Compiler Design',
    numbers: 'sharp vague',
  },
  samebox: {
    name: 'Two names, one box',
    about: 'Let pointers share a box, and see when a clever shortcut goes wrong',
    course: 'Compiler Design',
    numbers: 'luck wrong',
  },
  sevenwarnings: {
    name: 'A warning before it happens',
    about: 'Write a program that runs, and still gets as many different warnings as possible',
    course: 'Compiler Design',
    numbers: 'kinds',
  },
  foldnow: {
    name: 'Calculate it now',
    about:
      'Tap the lines of a draft whose numbers are known, until the lamp has nothing left to calculate',
    course: 'Compiler Design',
    numbers: 'all left',
  },
  dominofall: {
    name: 'Nobody asked for that',
    about: 'Switch off one line, and watch which others lose their only reader',
    course: 'Compiler Design',
    numbers: 'fell off',
  },
  numbertwice: {
    name: 'You’ve done that already',
    about: 'Give every value a number, and find the sums that are there already',
    course: 'Compiler Design',
    numbers: 'fake saved',
  },
  carryout: {
    name: 'Carry it out of the loop',
    about: 'Move lines out of a loop, and check whether the lamp still does the same',
    course: 'Compiler Design',
    numbers: 'saved trap',
  },
  cheapsteps: {
    name: 'Cheaper neighbors',
    about: 'Build a multiplication out of shifts and sums that take only one beat each',
    course: 'Compiler Design',
    numbers: 'won',
  },
  housecall: {
    name: 'Move in with the caller',
    about: 'Decide for each call whether the function should move in, and keep an eye on time and room',
    course: 'Compiler Design',
    numbers: 'cycles words',
  },
  cleaningorder: {
    name: 'Who cleans up first?',
    about: 'Send a function past five desks in an order of your own, and count the beats',
    course: 'Compiler Design',
    numbers: 'cycles',
  },
  odosideas: {
    name: 'Are you allowed to?',
    about: 'Find numbers that prove a clever shortcut wrong, by hand or with a robot',
    course: 'Compiler Design',
    numbers: 'bad',
  },
  shelfwalk: {
    name: 'Walk along the shelf',
    about: 'Change a loop so that it uses up a whole row of numbers before it fetches the next one',
    course: 'Compiler Design',
    numbers: 'seen trips',
  },
  smalltiles: {
    name: 'Small tiles',
    about: 'Turn a table around in tiles, and find the size that fits the desk',
    course: 'Compiler Design',
    numbers: 'found',
  },
  roundsinone: {
    name: 'Four rounds in one',
    about: 'Pack several rounds of a loop into one, and don’t forget the rest',
    course: 'Compiler Design',
    numbers: 'always per words',
  },
  fourlanes: {
    name: 'Four numbers in one go',
    about: 'Write a loop for a machine that does the same thing in several lanes at once',
    course: 'Compiler Design',
    numbers: 'right times',
  },
  dependsweb: {
    name: 'Does round 5 need round 4?',
    about: 'Choose what each round reads and writes, and see which rounds may run together',
    course: 'Compiler Design',
    numbers: 'edge free',
  },
  seafloor: {
    name: 'A map of the sea floor',
    about: 'Rewrite a slow loop over 4,096 squares until it’s more than three times as fast',
    course: 'Compiler Design',
    numbers: 'beats right',
  },
  treetiles: {
    name: 'Tiles on a tree',
    about: 'Cover the tree of a sum with the machine’s words, and find the cheapest way',
    course: 'Compiler Design',
    numbers: 'best',
  },
  cupjuggle: {
    name: 'Four cups on the table',
    about: 'Work through nine lines with four registers, and decide who has to go to memory',
    course: 'Compiler Design',
    numbers: 'trips',
  },
  colormap: {
    name: 'Neighbors never share a color',
    about: 'Color the names of a program so that nobody who’s needed at the same time shares a register',
    course: 'Compiler Design',
    numbers: 'right colors gone',
  },
  whogoes: {
    name: 'Somebody has to go',
    about: 'Send values of a loop to memory, and see what that costs in each round',
    course: 'Compiler Design',
    numbers: 'fits beats',
  },
  onewalk: {
    name: 'Once from top to bottom',
    about: 'Hand out registers in a single walk, with a rule for when all of them are taken',
    course: 'Compiler Design',
    numbers: 'free three',
  },
  dontwait: {
    name: 'Don’t just stand there',
    about: 'Sort machine words so that the machine never waits for its memory',
    course: 'Compiler Design',
    numbers: 'right beats',
  },
  beatit: {
    name: 'Beat the compiler',
    about: 'Edit real machine code until it’s quicker than what the compiler has made',
    course: 'Compiler Design',
    numbers: 'right beats',
  },
  pileup: {
    name: 'How do I get back?',
    about: 'Watch the pile grow while a function calls itself, and forget to put a register away',
    course: 'Compiler Design',
    numbers: 'deep wrong',
  },
  puttogether: {
    name: 'Somebody else has that one',
    about: 'Put files together into one program, and fill in all the addresses that are missing',
    course: 'Compiler Design',
    numbers: 'missing twice size',
  },
  gluewords: {
    name: 'A machine that doesn’t exist',
    about: 'Invent new words for a bytecode machine, so that it has to fetch fewer of them',
    course: 'Compiler Design',
    numbers: 'fresh beats',
  },
  stringpull: {
    name: 'What nobody can reach',
    about: 'Cut strings between boxes, follow the rest from the door, and throw away what’s left',
    course: 'Compiler Design',
    numbers: 'room cuts plan',
  },
  nurserysize: {
    name: 'The young ones don’t stay long',
    about: 'Build a nursery for new objects, and compare its pauses with those of one big room',
    course: 'Compiler Design',
    numbers: 'beats longest young',
  },
  holdingon: {
    name: 'Count who’s holding on',
    about: 'Write a few lines, and watch boxes count the hands that hold them',
    course: 'Compiler Design',
    numbers: 'leak rescued',
  },
  barknote: {
    name: 'Which bark is it?',
    about: 'Give a line a memory for the kinds of animals it has seen, and sort the animals',
    course: 'Compiler Design',
    numbers: 'sorted crowded',
  },
  busyones: {
    name: 'Only the busy parts',
    about: 'Decide after how many calls a function is worth compiling, for a page and for a game',
    course: 'Compiler Design',
    numbers: 'page game',
  },
  bethouse: {
    name: 'A bet you can lose',
    about: 'Bet on what kind of value comes next, and see what a lost bet costs',
    course: 'Compiler Design',
    numbers: 'right beats',
  },
  dicehunt: {
    name: 'Programs nobody wrote',
    about: 'Let dice write programs, run each one twice, and catch the three mistakes in the compiler',
    course: 'Compiler Design',
    numbers: 'found rolled',
  },
  smallcase: {
    name: 'Make it smaller',
    about: 'Take lines out of a long program until only the ones that show the mistake are left',
    course: 'Compiler Design',
    numbers: 'lines tries',
  },
  rebuildit: {
    name: 'Only what has changed',
    about: 'Change a file, and decide what really has to be translated again',
    course: 'Compiler Design',
    numbers: 'comment inside full',
  },
  bornagain: {
    name: 'The giants next door',
    about: 'Write Minnow, see the WebAssembly bytes it turns into, and let your browser run them',
    course: 'Compiler Design',
    numbers: 'loop size',
  },
  lastline: {
    name: 'The whole way, one last time',
    about: 'Follow a line through all desks, and turn down the improvements that change its meaning',
    course: 'Compiler Design',
    numbers: 'good bad caught',
  },
  weave: {
    name: 'Two hands, one stage',
    about: 'Be the scheduler for two puppeteers and collect every show their scripts can turn into.',
    course: 'Concurrency',
    numbers: 'seen',
  },
  doorcount: {
    name: 'Two doors, one wall',
    about: 'Two people count visitors on the same wall, move by move, and you choose who’s next.',
    course: 'Concurrency',
    numbers: 'inside wall',
  },
  howshows: {
    name: 'How many shows?',
    about: 'Set how many moves everyone has and watch the number of possible orders explode.',
    course: 'Concurrency',
    numbers: 'ivo mara shows',
  },
  luckystreak: {
    name: 'A thousand good rehearsals',
    about: 'Change the size of a gap in the code and compare rehearsals with a whole season.',
    course: 'Concurrency',
    numbers: 'calm storm season',
  },
  gapfinder: {
    name: 'The gap between look and grab',
    about: 'Slide one visitor into the other one’s gap, then close the gap.',
    course: 'Concurrency',
    numbers: 'crash one double',
  },
  whoshares: {
    name: 'Whose is it?',
    about:
      'Decide what two people share while they count, and see how many orders and results are left.',
    course: 'Concurrency',
    numbers: 'right orders shared',
  },
  allshows: {
    name: 'The map of all shows',
    about: 'See every situation that a small program can get into, and the way that leads to a bad one.',
    course: 'Concurrency',
    numbers: 'bad found spots',
  },
  crown: {
    name: 'How long to wear the crown',
    about: 'Choose which lines need the lock, and see who has to wait for how long.',
    course: 'Concurrency',
    numbers: 'safe minutes',
  },
  courtesy: {
    name: 'Four kinds of good manners',
    about: 'Try to share a stage with notes alone, and let a search break every idea but one.',
    course: 'Concurrency',
    numbers: 'broken good',
  },
  swaplock: {
    name: 'One “free” sign',
    about: 'Build a lock with two moves, break it, and then build it with a single swap.',
    course: 'Concurrency',
    numbers: 'broke swap tries inside',
  },
  spinsleep: {
    name: 'Look again, or take a nap?',
    about: 'Choose how long to keep looking before going to sleep, and see what it costs at worst.',
    course: 'Concurrency',
    numbers: 'worst limit',
  },
  biglock: {
    name: 'One key or twelve?',
    about: 'Change the number of keys for a cabinet and see when more keys stop helping.',
    course: 'Concurrency',
    numbers: 'keys time counts spare',
  },
  readwrite: {
    name: 'Lookers and painters',
    about: 'Let many people look at a poster at once, and make sure the painter still gets a turn.',
    course: 'Concurrency',
    numbers: 'painter together line',
  },
  stripes: {
    name: 'Four keys for sixteen drawers',
    about: 'Hang keys on drawers until no key is much busier than the others.',
    course: 'Concurrency',
    numbers: 'busiest speed',
  },
  doomed: {
    name: 'The map with a trap',
    about: 'Walk two people through a map of all situations and find the corner without a way out.',
    course: 'Concurrency',
    numbers: 'stuck made',
  },
  fourlegs: {
    name: 'A table with four legs',
    about: 'Kick out one of the four conditions and see that no evening gets stuck anymore.',
    course: 'Concurrency',
    numbers: 'tried frozen',
  },
  ordering: {
    name: 'Who takes what first?',
    about: 'Swap the order in which people take things until the arrows no longer make a circle.',
    course: 'Concurrency',
    numbers: 'swaps stuck',
  },
  waitgraph: {
    name: 'Send somebody home',
    about: 'Read who waits for whom, find the circles, and break them as cheaply as possible.',
    course: 'Concurrency',
    numbers: 'circles lost sent',
  },
  afteryou: {
    name: 'Two polite people in a corridor',
    about: 'Choose how often each one steps aside and see how long they block each other.',
    course: 'Concurrency',
    numbers: 'average',
  },
  boost: {
    name: 'A watchdog on Mars',
    about: 'Let a long radio message hold up the most important job, and then lend some importance.',
    course: 'Concurrency',
    numbers: 'boost radio late',
  },
  fivespoons: {
    name: 'Soup for five',
    about: 'Choose which hand everyone starts with and how many may sit down.',
    course: 'Concurrency',
    numbers: 'frozen soups low seats',
  },
  cue: {
    name: 'Ask, or be told',
    about: 'Choose how often to look at the curtain, and compare it with a bell.',
    course: 'Concurrency',
    numbers: 'late looks',
  },
  wakeup: {
    name: 'Two moons in a box',
    about: 'Send two people to sleep, wake them up, and see who reaches into an empty box.',
    course: 'Concurrency',
    numbers: 'empty loop again served',
  },
  lostcall: {
    name: '81 ways to call Ivo',
    about: 'See on a map at which moments a call gets lost, and close the gap.',
    course: 'Concurrency',
    numbers: 'red',
  },
  lanterns: {
    name: 'A bowl of lanterns',
    about: 'Take lanterns, put them back, and sneak one in that nobody took.',
    course: 'Concurrency',
    numbers: 'most bounded refused',
  },
  betweenrooms: {
    name: 'A shelf between two rooms',
    about: 'Change the size of the shelf and how much the times vary.',
    course: 'Concurrency',
    numbers: 'size pace spread',
  },
  curtain: {
    name: 'The last one opens the curtain',
    about: 'Hand jobs from one person to the next until everyone finishes together.',
    course: 'Concurrency',
    numbers: 'open',
  },
  scenechange: {
    name: 'Thirty seconds of darkness',
    about: 'Choose who gives whom a cue so that the scenery changes without a crash.',
    course: 'Concurrency',
    numbers: 'crashed late cues',
  },
  onepair: {
    name: 'Five puppets and wet glue',
    about: 'Decide what Pim does next, and never stare at glue.',
    course: 'Concurrency',
    numbers: 'done puppets',
  },
  whatfirst: {
    name: 'Now, next or later',
    about: 'Change when each line prints until the letters spell a word.',
    course: 'Concurrency',
    numbers: 'right',
  },
  together: {
    name: 'Four things for one page',
    about: 'Move lines and take away waits until the page is ready in three seconds.',
    course: 'Concurrency',
    numbers: 'time broken',
  },
  holdup: {
    name: 'A speech in pieces',
    about: 'Cut a long speech into pieces and watch the dragon move smoothly again.',
    course: 'Concurrency',
    numbers: 'worst extra',
  },
  lateanswer: {
    name: 'Typing “fox”',
    about: 'Slow down single answers, and stop an old one from covering up the new one.',
    course: 'Concurrency',
    numbers: 'wrong right asks',
  },
  fewatatime: {
    name: 'Forty posters, one printer',
    about: 'Find out how many posters to send at the same time.',
    course: 'Concurrency',
    numbers: 'refused time',
  },
  nostrings: {
    name: 'Who’s still running?',
    about: 'Let somebody fall over and see who goes on without them.',
    course: 'Concurrency',
    numbers: 'loose tied left fell',
  },
  passiton: {
    name: 'Three things change hands',
    about: 'Choose whether to share, give away or copy, so that nobody gets in anybody’s way.',
    course: 'Concurrency',
    numbers: 'bad copies',
  },
  handover: {
    name: 'A shelf, or only hands',
    about: 'Send letters over a shelf or hand to hand, and let the shelf fall over.',
    course: 'Concurrency',
    numbers: 'lost size got',
  },
  firstcome: {
    name: 'Two doors and a bell',
    about: 'Decide how one person waits for two doors and closing time.',
    course: 'Concurrency',
    numbers: 'rate worst home',
  },
  mailboxes: {
    name: 'Rooms with a mailbox',
    about: 'Write to a group, let everyone open their letters, and watch somebody fall over.',
    course: 'Concurrency',
    numbers: 'read fell left',
  },
  assembly: {
    name: 'Three stations in a row',
    about: 'Put people at three stations until a puppet is ready every two minutes.',
    course: 'Concurrency',
    numbers: 'pace people',
  },
  snapshots: {
    name: 'Versions of a seating plan',
    about: 'Change seats in three different ways and see which pieces are shared.',
    course: 'Concurrency',
    numbers: 'versions made torn',
  },
  ticketoffice: {
    name: 'One slot for every wish',
    about: 'Design the letters and the office so that every seat is sold exactly once.',
    course: 'Concurrency',
    numbers: 'twice lost worst time',
  },
  notepads: {
    name: 'Two signs and two notepads',
    about: 'Let two people write, look and wait for their notes until both end up on stage.',
    course: 'Concurrency',
    numbers: 'crashes safe',
  },
  reorder: {
    name: 'Tidy up four lines',
    about: 'Change the order of four lines and see who notices.',
    course: 'Concurrency',
    numbers: 'trips missing atomic',
  },
  happens: {
    name: 'Release and acquire',
    about: 'Say “ready” in three ways on three kinds of computers.',
    course: 'Concurrency',
    numbers: 'bad phone cost',
  },
  casloop: {
    name: 'Look, then only if',
    about: 'Up to five people count with compare and swap.',
    course: 'Concurrency',
    numbers: 'people worst best',
  },
  aba: {
    name: 'The Fox is back',
    about: 'Take puppets from a pile while somebody else changes it.',
    course: 'Concurrency',
    numbers: 'broken caught',
  },
  closetogether: {
    name: 'Four counters in memory',
    about: 'Move four counters apart until nobody has to wait.',
    course: 'Concurrency',
    numbers: 'pace bytes own',
  },
  litmus: {
    name: 'A test bench for two threads',
    about: 'Build tiny programs and see what three kinds of computers can show.',
    course: 'Concurrency',
    numbers: 'cured',
  },
  costumes: {
    name: 'Thirty costumes and one pair of scissors',
    about: 'Add people, scissors and a stencil until thirty costumes are done in time.',
    course: 'Concurrency',
    numbers: 'hours people',
  },
  workspan: {
    name: 'A costume with six jobs',
    about: 'Cut the right jobs in half until three people are done in time.',
    course: 'Concurrency',
    numbers: 'time people cuts',
  },
  stealing: {
    name: 'Four piles of work',
    about: 'Choose who takes work from where, and look at every single minute.',
    course: 'Concurrency',
    numbers: 'time fetched',
  },
  tournament: {
    name: 'Sixteen numbers in four rounds',
    about: 'Let numbers meet in pairs, with five rules and up to eight people.',
    course: 'Concurrency',
    numbers: 'odd quick',
  },
  poolsize: {
    name: 'Threads for eight cores',
    about: 'Find the number of threads that keeps eight cores busy without a long line.',
    course: 'Concurrency',
    numbers: 'wait busy line limit',
  },
  badnight: {
    name: 'Three shows with a mistake',
    about: 'Hunt three bugs with four tools and see which one finds what.',
    course: 'Concurrency',
    numbers: 'found nights',
  },
  openingnight: {
    name: 'Two shelves and a count',
    about: 'Find a bad night, change one rule, and try every possible night.',
    course: 'Concurrency',
    numbers: 'found replayed wrong',
  },
  stonelaying: {
    name: 'Eight million stones',
    about: 'Many people lay a huge mosaic. Set how many there are and how slow each of them is.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'days slow',
  },
  carsorbuses: {
    name: 'Sports cars or buses',
    about: 'Quick cars with one seat, slow buses with fifty. Who brings everybody to work first?',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'win people',
  },
  pictureadd: {
    name: 'Sums under a triangle',
    about:
      'Two tables are hidden in pictures. A triangle decides which numbers the graphics chip adds up.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'places triangles',
  },
  oneformula: {
    name: 'One formula for every stone',
    about: 'Write one line, and your own graphics chip works it out for millions of points.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'stones moves',
  },
  anyorder: {
    name: 'In any order',
    about: 'Let a loop run in another order and see whether the result stays the same.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'safe broken',
  },
  wheretime: {
    name: 'Where the time goes',
    about: 'A GPU makes one part of a program much quicker. Find out what holds up the rest.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'times changes',
  },
  truckride: {
    name: 'Is it worth the trip?',
    about: 'Numbers go to the GPU and back. See when the way takes longer than the work.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'win sums',
  },
  sixorders: {
    name: 'Office or crew?',
    about: 'Six orders, one quick office and one large crew. Decide who does what.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'time',
  },
  onesheet: {
    name: 'The same line for everybody',
    about: '128 threads get one line of code. Change it until they lay the pattern on the plan.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'plans',
  },
  whereami: {
    name: 'Which thread is it?',
    about: 'Tap a stone and see which thread of which block takes care of it.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'size bx by tx ty',
  },
  cutcrews: {
    name: 'Crews that don’t come out even',
    about: '200 stones, crews of 64. Round up, check the edge, and nobody is forgotten or too many.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'stones missing outside',
  },
  twohouses: {
    name: 'Two memories, one road',
    about: 'Bring four numbers to the GPU, have them doubled, and get them back, in the right order.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'right steps',
  },
  orderslip: {
    name: 'The office doesn’t wait',
    about: 'A kernel starts, and the CPU goes on at once. Find the right moment to wait.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'right time',
  },
  shear: {
    name: 'A picture with the wrong width',
    about: 'One wrong number in the formula, and the whole picture tips over.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'off',
  },
  phrasebook: {
    name: 'One idea, six languages',
    about: 'The same kernel in CUDA, HIP, OpenCL, Metal, WebGPU and SYCL.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'words tongues',
  },
  softedges: {
    name: 'Ask your eight neighbors',
    about:
      'Set how much the neighbors count, and make a picture softer, sharper, or see only its edges.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'rounds dark soft',
  },
  caller: {
    name: 'One voice, eight pairs of hands',
    about:
      'Every call changes all eight numbers at once. Reach the row that’s wanted with as few calls as you can.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'rows',
  },
  halfwait: {
    name: 'Red and blue in one crew',
    about: 'Mixed crews hear both recipes. Swap stones until nobody has to wait.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'calls',
  },
  fractal: {
    name: 'The longest loop decides',
    about:
      'A famous picture where some stones need 1 round and others 64. Cut it into crews and see who waits.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'whole calls',
  },
  meetagain: {
    name: 'Pull it out of the if',
    about: 'Move the lines that both branches share, and watch the crew come together sooner.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'beats right',
  },
  cpuvectors: {
    name: 'Four, eight or sixteen at once',
    about: 'The same idea in a processor, with a mask for the numbers that are left over.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'numbers commands',
  },
  nextcrew: {
    name: 'Somebody else’s turn',
    about: 'Add crews until the caller is never silent, although every trip to the memory takes long.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'busy crews wait',
  },
  roomfor: {
    name: 'How many crews fit?',
    about: 'Registers, shared memory, seats: find out what fills the room first.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'crews shelf',
  },
  sortfirst: {
    name: 'Hard ones and easy ones',
    about: 'Sort the work, or hand out the next piece as soon as somebody is free.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'much none',
  },
  placeit: {
    name: 'Pocket, shelf or warehouse?',
    about: 'Four things, three places. Put what’s used often close to the crew, as long as it fits.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'fits beats',
  },
  trolleys: {
    name: 'What rides along for nothing',
    about:
      '32 people each take a stone. See how many trolleys have to come, and how much on them nobody wants.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'used trips',
  },
  boxup: {
    name: 'One box per stone, or per fact?',
    about: 'Pack the same data in two ways and see what the crew really needs from each tray.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'one all facts',
  },
  rowcolumn: {
    name: 'Alone or as a crew',
    about: 'The best way through a table for one quick person, and the best way for 32 people at once.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'one crew',
  },
  shelfonce: {
    name: 'Fetch once, use often',
    about: 'Bring a tile with its neighbors onto the shelf and count how many trips that saves.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'reach per',
  },
  wideroad: {
    name: 'How much has to be on the road?',
    about: 'A wide road stays empty if only a few people order. Find out how many it takes.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'road full',
  },
  forgets: {
    name: 'A shelf that forgets',
    about: 'Four coats of paint and a shelf that’s too small. Cut the work into pieces that fit.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'hits piece',
  },
  turnit: {
    name: 'Turn a wall, tile by tile',
    about: 'Rows become columns. Find the smallest tile that wastes nothing.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'waste tile',
  },
  tablewait: {
    name: 'Wait at the right moment',
    about:
      'Eight people put something on a shelf and take what the neighbor has put there. Find the right place to wait.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'wrong spread',
  },
  onebowl: {
    name: 'Eight hands in one bowl',
    about:
      'A crew counts at the same call, and stones vanish. Give everybody a bowl, or use one command that can’t be split.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'total atomic ran',
  },
  linebowl: {
    name: 'How many bowls?',
    about:
      'One counter means a long line, and a thousand mean a lot of adding up. Find the best number.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'beats',
  },
  whisper: {
    name: 'Ask the person next to you',
    about: 'Three calls inside the crew, and all eight people know the total.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'done calls',
  },
  nokey: {
    name: 'A lock in a crew',
    about: 'One voice, one key, four people. See why it gets stuck, and what works in its place.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'calls stuck',
  },
  nochat: {
    name: 'Blocks that wait for each other',
    about: 'Few rooms, and a block that waits for one that isn’t even in yet.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'stuck solved',
  },
  othersum: {
    name: 'The order changes the sum',
    about: 'Sixteen numbers with four digits each, added in different ways.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'sums off',
  },
  colorcount: {
    name: 'Count the colors with a crowd',
    about: 'Three ways to fill six bowls: one is wrong, one is slow, and one is what everybody uses.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'right beats',
  },
  oneleft: {
    name: 'One number is left',
    about:
      'Sixteen numbers meet in different ways. Compare the rounds, and find the rule that doesn’t allow it.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'calls odd',
  },
  ribbons: {
    name: 'Where does mine start?',
    about: 'Eight ribbons of different lengths, and three calls until each one lies in the right place.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'wrong calls',
  },
  keepgood: {
    name: 'Close the gaps',
    about: 'Mark the good stones, count up to each one, and move them, all at the same time.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'kept step',
  },
  neighborheat: {
    name: 'Heat a metal plate',
    about:
      'Every field looks at its neighbors, a hundred times in a row. Turn it up until it goes wild.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'wild calm',
  },
  sortnet: {
    name: 'A net that sorts',
    about: 'Take comparisons out of the net and see which ones it can do without.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'removed fails',
  },
  mostlynothing: {
    name: 'Store a table without its zeros',
    about: 'Two sliders, three lists, and the point from which the trick no longer pays.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'more filled',
  },
  waves: {
    name: 'News in the tunnels',
    about: 'Pick a station and watch the news travel to all the others, wave by wave.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'done waves',
  },
  snow: {
    name: 'Snow in boxes',
    about: 'Four hundred flakes, and each one only asks those nearby. Find the best size for a box.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'checks missed',
  },
  roofwalk: {
    name: 'Under the roof',
    about:
      'Move your kernel along the roof of a graphics card, and find the corner where nothing stands idle.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'sums road',
  },
  labelread: {
    name: 'From the box to your kernel',
    about: 'Start with 82.6 trillion sums per second and see what’s left, reason by reason.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'got reasons',
  },
  stopclock: {
    name: 'Stop at the right moment',
    about: 'One kernel, one clock, and four ways to measure nonsense.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'off runs',
  },
  fewdigits: {
    name: 'Fewer bits, same picture',
    about: 'Store brightness or prices in 32, 16, 8 or 4 bits, and look for the mistake.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'bits off prices',
  },
  onetrip: {
    name: 'One walk in place of five',
    about: 'Join five steps for a picture, but watch out for the one that looks at its neighbors.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'kernels right',
  },
  busylight: {
    name: 'What the display doesn’t tell you',
    about: 'Get the display to 100% with nearly nobody at work, and then fill the hall.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'fooled real',
  },
  warmhall: {
    name: 'Turn down the clock',
    about: 'Two kernels and one slider for the speed. For one of them, slower costs nothing.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'saved longer',
  },
  findbrake: {
    name: 'Find the brake',
    about: 'Four suspects and a table with numbers. Every repair costs a day.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'faster repairs',
  },
  tablefish: {
    name: 'Four numbers move a fish',
    about:
      'Turn, stretch or mirror a picture with a table of two by two, and watch the sum for a single stone.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'off',
  },
  tiled: {
    name: 'Tiles for two tables',
    about: 'The same sums in another order. Find the largest tile that still fits on the shelf.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'fetch shelf',
  },
  pulse: {
    name: 'Numbers in step',
    about: 'A field of small machines multiplies two tables. Every number is fetched only once.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'done size',
  },
  layerlists: {
    name: 'Draw something',
    about: 'Three lists with 25 numbers each decide whether it’s a plus, a ring or a cross.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'shapes',
  },
  modelfits: {
    name: 'Does it fit?',
    about:
      'Weights, slopes, notes: see what takes up the memory when you ask a model and when you train it.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'fits billions room',
  },
  smallsteps: {
    name: 'Tiny steps with few digits',
    about: 'Train one weight with 16 bits, and find out why it won’t move.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'off',
  },
  fillbus: {
    name: 'A bus for questions',
    about: 'More seats, longer waits, more answers per second. Find the point where everybody’s happy.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'slowest rate',
  },
  chathall: {
    name: 'A hall full of chats',
    about: '24 questions, answers of all lengths, and three ways to give out seats and memory.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'wait cards',
  },
  threelines: {
    name: 'One ramp, three lines',
    about: 'Unload, lay and load six walls. See what happens if they don’t wait for each other.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'time',
  },
  neighborhall: {
    name: 'From hall to hall',
    about: 'Two buildings with four halls each. Pick a start and a target, and compare the roads.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'ms gb',
  },
  splitwall: {
    name: 'Watch the seam',
    about: 'Several halls soften one picture. Without rows from the neighbors, the seams go wrong.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'wrong trips',
  },
  ringsum: {
    name: 'Everybody needs the sum',
    about: 'Send lists to one hall or around in a ring, step by step.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'done most',
  },
  cutmodel: {
    name: 'Copy, floor or slice',
    about: 'Three ways to spread a large model over several cards, and what each of them costs.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'fits size busy',
  },
  shareshop: {
    name: 'One loud customer',
    about: 'Seven customers on one GPU: take turns, work at the same time, or put up walls.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'loud quiet down',
  },
  darkhall: {
    name: 'When a hall goes dark',
    about: 'Thousands of cards, a breakdown every few hours. Find out how often you should save.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'halls useful',
  },
  bighall: {
    name: 'Plan the big hall',
    about: 'Weights, words, cards, roads and saves. The time and the bill follow.',
    course: 'GPU Architecture and Parallel Computing',
    numbers: 'billions words days cost',
  },
  stickynote: {
    name: 'Eleven steps on a sticky note',
    about: 'Hand a release over to a robot, one step at a time, and count the rough weeks',
    course: 'CI/CD',
    numbers: 'rough script',
  },
  threeweeks: {
    name: 'Two people, one timetable',
    about: 'Choose how long two people work apart before they put their pages together',
    course: 'CI/CD',
    numbers: 'worst pace',
  },
  twogreens: {
    name: 'Six changes that all work',
    about: 'Let changes into the main line and find two that don’t get along',
    course: 'CI/CD',
    numbers: 'red changes',
  },
  robotday: {
    name: 'The robot’s routine',
    about: 'Put five steps in the right order, so that a mistake gets reported',
    course: 'CI/CD',
    numbers: 'told',
  },
  exitcodes: {
    name: 'What the robot hears',
    about: 'Break a line of a script, and see which number arrives at the end',
    course: 'CI/CD',
    numbers: 'heard tests',
  },
  standstill: {
    name: 'Everybody stands still',
    about: 'The main line is broken, and eight people need it. Choose what to do first',
    course: 'CI/CD',
    numbers: 'lost search',
  },
  bisectline: {
    name: 'Sixty-four suspects',
    about: 'Find the change that broke something, with as few tests as possible',
    course: 'CI/CD',
    numbers: 'found tries',
  },
  monthride: {
    name: 'A month on the mountain',
    about: 'Decide how often a cabin rides, and what happens if one is broken',
    course: 'CI/CD',
    numbers: 'down wait team',
  },
  whowakes: {
    name: 'Who wakes the robot?',
    about: 'Choose the events that start a pipeline, and look at a whole day of them',
    course: 'CI/CD',
    numbers: 'right',
  },
  emptyroom: {
    name: 'Two rooms',
    about: 'Find out what the second job really gets from the first one',
    course: 'CI/CD',
    numbers: 'new steps fresh',
  },
  wiring: {
    name: 'Who waits for whom?',
    about: 'Tie and cut the arrows between six jobs, and watch the clock',
    course: 'CI/CD',
    numbers: 'minutes early',
  },
  pantry: {
    name: 'A pantry for packages',
    about: 'Choose what’s written on the boxes, and see what each run finds',
    course: 'CI/CD',
    numbers: 'seconds copies',
  },
  twelvecooks: {
    name: 'One dish in twelve kitchens',
    about: 'Test on fewer versions and systems without missing a mistake',
    course: 'CI/CD',
    numbers: 'found cost',
  },
  sweeper: {
    name: 'What still runs?',
    about: 'Decide which steps run on good days and on bad days',
    course: 'CI/CD',
    numbers: 'wrong',
  },
  touched: {
    name: 'What can this change break?',
    about: 'Follow a change through nine parts, and test only what it reaches',
    course: 'CI/CD',
    numbers: 'week missed spare gap wide',
  },
  tenminutes: {
    name: 'Ten minutes, no more',
    about: 'Shorten a slow pipeline with as little work as possible',
    course: 'CI/CD',
    numbers: 'minutes days',
  },
  nets: {
    name: 'Three nets',
    about: 'Hang small, middle and big tests below each other, and see what falls through',
    course: 'CI/CD',
    numbers: 'caught minutes find',
  },
  turnstile: {
    name: 'Five gates in a row',
    about: 'Put the gates in order, so that a broken change turns back early',
    course: 'CI/CD',
    numbers: 'red paid',
  },
  moody: {
    name: 'Which test is moody?',
    about: 'Compare three runs of the same commit, and set the right tests aside',
    course: 'CI/CD',
    numbers: 'wrong lost',
  },
  mutants: {
    name: 'Seven little changes',
    about: 'Change one spot of a program after another, and see which tests notice',
    course: 'CI/CD',
    numbers: 'killed tests cover',
  },
  heavypile: {
    name: 'One pile, many hands',
    about: 'Share test files between helpers until nobody stands around',
    course: 'CI/CD',
    numbers: 'minutes helpers paid',
  },
  lineup: {
    name: 'A queue in front of main',
    about: 'Let eight green changes in without breaking anything',
    course: 'CI/CD',
    numbers: 'broken last runs',
  },
  gatekeeper: {
    name: 'The rules of the door',
    about: 'Choose rules for the main line, and see who still gets past them',
    course: 'CI/CD',
    numbers: 'right',
  },
  gateplan: {
    name: 'Where to put each gate',
    about: 'Before the merge, after it, or at night: find a place for six checks',
    course: 'CI/CD',
    numbers: 'wait alarms guests',
  },
  threestations: {
    name: 'Is it still the same cabin?',
    about: 'Build at each station or only once, and compare the fingerprints',
    course: 'CI/CD',
    numbers: 'same days once fixed',
  },
  samebytes: {
    name: 'Packed twice, byte by byte',
    about: 'Pack three files two times until both packages are the same',
    course: 'CI/CD',
    numbers: 'differ',
  },
  threenumbers: {
    name: 'Half a year with a library',
    about: 'Decide which new versions may come in, and who tries them out',
    course: 'CI/CD',
    numbers: 'broken open updates',
  },
  movinglabel: {
    name: 'The label that moves',
    about: 'Name what you use by its label or by its fingerprint, and watch a month go by',
    course: 'CI/CD',
    numbers: 'bad late',
  },
  stationsigns: {
    name: 'One cabin, three signs',
    about: 'Decide where the address of the database stands',
    course: 'CI/CD',
    numbers: 'right builds silent careful',
  },
  matkey: {
    name: 'The key under the mat',
    about: 'A key has slipped into the repository. Find out what helps and what only looks tidy',
    course: 'CI/CD',
    numbers: 'use copies after before',
  },
  meltingkey: {
    name: 'A letter in place of a key',
    about: 'Write the rule that decides which robot gets a key for an hour',
    course: 'CI/CD',
    numbers: 'wrong harm',
  },
  partslist: {
    name: 'What’s in the cabin?',
    about: 'Look for a broken part in 24 cabins, with a list and without one',
    course: 'CI/CD',
    numbers: 'missed hours fake knot',
  },
  darkride: {
    name: 'Riding along in the dark',
    about: 'Let new code run next to the old one and compare what they say',
    course: 'CI/CD',
    numbers: 'found felt',
  },
  twelvecabins: {
    name: 'Swap twelve cabins',
    about: 'Change the cabins on a running cable, a few at a time',
    course: 'CI/CD',
    numbers: 'least bad minutes broken',
  },
  twocables: {
    name: 'Two cables and a lever',
    about: 'Move all guests to a new cable, and be quick when it goes wrong',
    course: 'CI/CD',
    numbers: 'done errors',
  },
  firstcabin: {
    name: 'How much do two guests tell you?',
    about: 'Choose how many guests ride first, until the number means something',
    course: 'CI/CD',
    numbers: 'seen hurt minutes',
  },
  switchinside: {
    name: 'Who gets the new one?',
    about: 'Switch a feature on for some guests, and see who’s chosen at the next visit',
    course: 'CI/CD',
    numbers: 'share flicker twice',
  },
  tworooms: {
    name: 'How far back can you go?',
    about: 'Plan when an old column may go, so that the way back stays open',
    course: 'CI/CD',
    numbers: 'back tidy wrong',
  },
  waydown: {
    name: 'Back or forward?',
    about: 'Prepare for a bad release and see how long the guests wait',
    course: 'CI/CD',
    numbers: 'down',
  },
  fridayplan: {
    name: 'Twelve weeks and five rules',
    about: 'Find out which rules save the weekend and which only move the trouble',
    course: 'CI/CD',
    numbers: 'ruined bad wait',
  },
  fivenumbers: {
    name: 'The diary of a month',
    about: 'Try out habits and see what the five numbers make of them',
    course: 'CI/CD',
    numbers: 'often wait hours habits',
  },
  littleslaw: {
    name: 'What’s lying on the table?',
    about: 'Limit how much is open at once and watch changes get through quicker',
    course: 'CI/CD',
    numbers: 'week wait',
  },
  driftwatch: {
    name: 'Somebody has turned a screw',
    about: 'Turn the plan or the summit, and see which of them the robot believes',
    course: 'CI/CD',
    numbers: 'undone lasting',
  },
  previews: {
    name: 'Thirty changes and their mountains',
    about: 'Give each change its own test mountain without ruining yourself',
    course: 'CI/CD',
    numbers: 'wait cost',
  },
  firsterror: {
    name: 'Find the line',
    about: 'Look through 900 lines of log for the one that explains everything',
    course: 'CI/CD',
    numbers: 'found looks',
  },
  sickrobot: {
    name: 'The robot is ill',
    about: 'Prepare a way up that works without the pipeline',
    course: 'CI/CD',
    numbers: 'worst kept',
  },
  signature: {
    name: 'The pile in front of the committee',
    about: 'Decide who has to agree to a change, and what that finds',
    course: 'CI/CD',
    numbers: 'wait risky proof',
  },
  wholeline: {
    name: 'Build the whole line',
    about: 'Put a pipeline together and send twenty changes through it',
    course: 'CI/CD',
    numbers: 'minutes hurt sent',
  },
  eleven: {
    name: 'Eight files, one family',
    about: 'Compare copies of a song and draw the lines that the folder has lost',
    course: 'Version Control — Git and GitHub',
    numbers: 'links looks',
  },
  boxpack: {
    name: 'Pack the next commit',
    about: 'Sort one messy evening into commits that are about one thing each',
    course: 'Version Control — Git and GitHub',
    numbers: 'clean mixed leaked',
  },
  fingerprint: {
    name: 'Names made from content',
    about: 'Change one letter in an old commit, and watch every name after it change',
    course: 'Version Control — Git and GitHub',
    numbers: 'new first last',
  },
  heatsong: {
    name: 'Who touched this line?',
    about: 'Travel through nine commits and follow one line back to its first wording',
    course: 'Version Control — Git and GitHub',
    numbers: 'kofi steps at',
  },
  fourways: {
    name: 'Four commands that undo something',
    about: 'Undo three mishaps with real commands, and see what the others get',
    course: 'Version Control — Git and GitHub',
    numbers: 'fixed',
  },
  wrongcommand: {
    name: 'Three days, and the wrong command',
    about: 'Choose how often you commit and push, then lose everything and count what comes back',
    course: 'Version Control — Git and GitHub',
    numbers: 'lost day every',
  },
  stickies: {
    name: 'Notes on a history',
    about: 'Make branches, switch between them, and watch which note moves with a commit',
    course: 'Version Control — Git and GitHub',
    numbers: 'ahead behind left loose',
  },
  meetingpoint: {
    name: 'Where two lines meet',
    about: 'Put two branches anywhere in a history and see what a merge would have to do',
    course: 'Version Control — Git and GitHub',
    numbers: 'kinds',
  },
  bothwrote: {
    name: 'Two people, one chorus',
    about: 'Edit both versions of a song and watch Git put them together, line by line',
    course: 'Version Control — Git and GitHub',
    numbers: 'clash tilda kofi',
  },
  replay: {
    name: 'Copies on top',
    about: 'Merge or rebase a branch that somebody else already has, and see what they get',
    course: 'Version Control — Git and GitHub',
    numbers: 'rebased twins bass',
  },
  tidyup: {
    name: 'The to-do list of a rebase',
    about: 'Sort, join and drop nine messy commits without changing the result',
    course: 'Version Control — Git and GitHub',
    numbers: 'commits same mixed',
  },
  concert: {
    name: 'Only what the printer needs',
    about: 'Pick single commits and put them on top of an old version',
    course: 'Version Control — Git and GitHub',
    numbers: 'fixed strange clash',
  },
  threecopies: {
    name: 'Two laptops and a server',
    about: 'Let two people commit, push, fetch and pull, and see who knows what',
    course: 'Version Control — Git and GitHub',
    numbers: 'same both refused',
  },
  cutrequest: {
    name: 'Cut a week into requests',
    about: 'Split eight changes into pull requests that fit into somebody’s day',
    course: 'Version Control — Git and GitHub',
    numbers: 'breaks longest mixed',
  },
  threehistories: {
    name: 'Merge, squash or rebase',
    about: 'Bring in two pull requests and compare the histories that come out',
    course: 'Version Control — Git and GitHub',
    numbers: 'ready knots noise steps',
  },
  whodecides: {
    name: 'Who has to say yes?',
    about: 'Edit a CODEOWNERS file and see at once which rule decides on which file',
    course: 'Version Control — Git and GitHub',
    numbers: 'right',
  },
  leakclock: {
    name: 'A key is out',
    about: 'Choose what to do first after a leak, and see how long the key still works',
    course: 'Version Control — Git and GitHub',
    numbers: 'usable history views steps',
  },
  bothminds: {
    name: 'Two good ideas for one line',
    about: 'Ask why, and write a line that keeps what everybody wanted',
    course: 'Version Control — Git and GitHub',
    numbers: 'tilda kofi june named',
  },
  badwish: {
    name: 'Four kinds of data, one cut line',
    about: 'Decide for alerts, pictures, commands and comments what happens while the line is down',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'harm annoyed',
  },
  napkin: {
    name: 'A night on a napkin',
    about: 'Pictures, sizes and a line. See when the last picture arrives',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'gb gbit late pictures',
  },
  triptime: {
    name: 'Where should the catalog live?',
    about: 'Move it around the world and see who has to wait how long',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'worst rounds copies',
  },
  chatter: {
    name: 'Eighty workers, one counter',
    about: 'Let them talk less, and watch the total rise',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'rate stale workers bundle',
  },
  reasons: {
    name: 'What matters to you?',
    about: 'Weigh four wishes, and see when another plan wins',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'changed other gap',
  },
  firstnight: {
    name: 'The first night',
    about: 'Choose disks, lines and helpers. Then a disk dies, and the line is cut',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'lost late cost',
  },
  bigbox: {
    name: 'How far does one computer get?',
    about: 'Fill one large server with pictures of the sky, and see what runs out first',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'sites lasts over',
  },
  deaddisks: {
    name: 'A calendar of dead disks',
    about: 'Add disks until something is broken on every other day',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'disks red quiet broken',
  },
  remembers: {
    name: 'Switch off a server',
    about: 'Four servers, twelve visitors, and a list that shouldn’t get lost',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'off lost',
  },
  whosays: {
    name: 'Who may accept a change?',
    about: 'One boss, five bosses or none, on a map with a cut line',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'able slowest clash cut dark',
  },
  diskshare: {
    name: 'Own disks or shared storage',
    about: 'Add servers at night and send them home by day',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'hours late slow short',
  },
  brainaway: {
    name: 'The brain takes a break',
    about: 'How long can the hands go on without new orders?',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'served away stale',
  },
  cellular: {
    name: 'One poisoned request',
    about: 'Cut the servers into cells, and see how far the damage gets',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'down cells mixed',
  },
  startorder: {
    name: 'Start from zero',
    about: 'Eight services wait for each other. Find the arrow that lets them start',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'up soft',
  },
  wallsketch: {
    name: 'Three sketches, three troubles',
    about: 'A cut line, a flood and a bad version, against three designs',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'working troubles',
  },
  tailwrite: {
    name: 'A file that only grows',
    about: 'Write, delete, pull the plug, and rebuild the index from the file',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'old back alive',
  },
  flushstack: {
    name: 'Sorted files in a stack',
    about: 'Fill the memory, let it write sorted files, and look for a star',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'files looked found n',
  },
  maybehere: {
    name: 'Probably not in here',
    about: 'A field of bits that knows what a file doesn’t contain',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'wrong bits lied',
  },
  nightmerge: {
    name: 'Tidy up without a traffic jam',
    about: 'Merge files day or night, and watch how many a read has to open',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'worst stall busy room',
  },
  starhome: {
    name: 'A ring with many places',
    about: 'Add a server, and see which stars have to move',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'spread moved n each',
  },
  threeanswers: {
    name: 'How many have to answer?',
    about: 'Three copies, one of them slow, and two sliders',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'fresh p99 w99 alone slow',
  },
  ownstore: {
    name: 'A store of your own',
    about: 'Log, filter, merging and copies. Switch them on one at a time',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'lost all write read disks',
  },
  closefiles: {
    name: 'Files that close',
    about: 'Cut the log into files, and see when an old one may go',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'oldest gb files keep',
  },
  manylanes: {
    name: 'How many lanes?',
    about: 'Spread the flashes over lanes, and the lanes over helpers',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'speed idle order lanes',
  },
  uptodate: {
    name: 'Who’s up to date?',
    about: 'Send flashes, let the leader die, and count what was confirmed and lost',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'told lost falls refused slow',
  },
  teamread: {
    name: 'Lunch in the team',
    about: 'Twelve lanes, and helpers who come and go',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'moved stopped times gap team',
  },
  midnightlog: {
    name: 'A log for the whole night',
    about: 'Machines, copies, lanes and helpers, and one of them dies',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'speed gb lost stands dead machines keep idle',
  },
  threemarks: {
    name: 'One log, three bookmarks',
    about: 'Three programs read the same log, each at its own pace',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'n finder back map most',
  },
  councilmap: {
    name: 'Where does the council sit?',
    about: 'Give seats to the mountains, and see how quickly they decide and what they survive',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'dark ms seats spare',
  },
  truthtree: {
    name: 'Two people, one plan',
    about: 'Pilar and Elin write to the same note, with and without a look at the version',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'entries refused lost check',
  },
  leaseline: {
    name: 'How long is a lock?',
    about: 'Choose when a lock runs out and how often it’s extended',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'gap wrong messages',
  },
  sleepyguard: {
    name: 'The guard who fell asleep',
    about: 'Let a program sleep at the worst moment, and protect the mirror',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'wrong refused nap late ttl',
  },
  watchers: {
    name: 'Ask or be told?',
    about: 'A thousand programs want to know when a setting changes',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'load wrong missed n',
  },
  councilload: {
    name: 'What belongs in the council?',
    about: 'Load it with six kinds of data and watch how it copes',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'things ms mb seats back',
  },
  pointing: {
    name: 'Who points the telescope?',
    about: 'One mirror, two programs, and a night with four accidents',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'wrong idle swaps seats',
  },
  waitline: {
    name: 'A hundred in line',
    about: 'The leader goes home, and somebody has to be woken',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'messages turns left',
  },
  chunkup: {
    name: 'Cut a picture',
    about: 'Choose how large a chunk is, and see how quickly the picture comes together',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'seconds index mb servers',
  },
  askdesk: {
    name: 'Who carries the pictures?',
    about: 'Let everything pass through the index server, or only the questions',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'readers speed asks busy',
  },
  sixofnine: {
    name: 'Any six of nine',
    about: 'Cut a word into pieces, add extra ones, break disks, and get the word back',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'space broken ok k extra',
  },
  repairrace: {
    name: 'The race of the repairs',
    about: 'Twenty disks die every year. Repair them before the next one dies',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'every hours copies share',
  },
  boxesfull: {
    name: 'A billion small pictures',
    about: 'Store them as files or in big boxes, and count the trips to the disk',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'trips memory millions',
  },
  breakfast: {
    name: 'Before breakfast',
    about: 'One night of pictures, a line that gets cut, and a deadline at eight',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'ready space dark',
  },
  rackplace: {
    name: 'Three copies, three racks',
    about: 'Put the copies on servers and switch off a rack',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'copies survive cross down left',
  },
  movework: {
    name: 'Which one should travel?',
    about: 'Send the pictures to the program, or the program to the pictures',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'total net machines',
  },
  threesteps: {
    name: 'Map, shuffle, reduce',
    about: 'Count one night of flashes on four machines, step by step',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'stage sent by combine',
  },
  lastone: {
    name: 'Waiting for the last one',
    about: 'Eight machines, and one of them is slow. Cut the work, or do the end twice',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'end extra slow tasks',
  },
  heavykey: {
    name: 'One very heavy key',
    about: 'Half of the flashes belong to the Milky Way. Spread them out',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'worst steps pots',
  },
  askplan: {
    name: 'Let the planner choose',
    about: 'Turn on three tricks and watch the same question get cheaper',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'seconds moved read tricks',
  },
  packit: {
    name: 'Eight jobs, a few machines',
    about: 'Pack the jobs by hand, or let two simple rules do it',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'placed machines you',
  },
  wholesky: {
    name: 'The whole sky by Monday',
    about: 'Fifteen million pictures, sixty hours, and a budget',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'hours cost machines',
  },
  twoclocks: {
    name: 'Two clocks on every flash',
    about: 'Count flashes per minute while one mountain has no line and one camera is wrong',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'wrong cut camera',
  },
  buckets: {
    name: 'Cut the river into pieces',
    about: 'Equal, overlapping, or wherever there’s a pause. Catch an outburst in one piece',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'most count size',
  },
  closedoor: {
    name: 'When do you close the door?',
    about: 'Decide how long a minute stays open, and for how long you’ll correct it',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'wait lost open first',
  },
  photofloat: {
    name: 'A marker in the river',
    about: 'Send markers, crash the counter, and see whether the sum is still right',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'crashed photos wrong again',
  },
  ringonce: {
    name: 'It should ring only once',
    about: 'A counter crashes and repeats its work. Three ways to deal with the phone',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'twice wait every',
  },
  tworivers: {
    name: 'Two rivers meet',
    about: 'Match flashes with the weather of the same minute, whichever comes first',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'right memory newest',
  },
  sixtyseconds: {
    name: 'From the camera to the phone',
    about: 'Six steps and sixty seconds, even for the slowest flash of a hundred',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'typical slow wrong',
  },
  tenfold: {
    name: 'Ten times too much',
    about: 'Ten minutes with ten times as many flashes, and three things that help',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'worst crashed tricks',
  },
  kingdoms: {
    name: 'A thousand small kingdoms',
    about: 'Cut a table into ranges and give each of them to a server',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'largest worst ranges',
  },
  leaderhome: {
    name: 'Where does the leader live?',
    about: 'Follow the night around the world, or stay in one place',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'mean moves follow',
  },
  honestclock: {
    name: 'A clock that admits it',
    about: 'Two writes, two clocks, and a short wait that puts them in order',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'drift right wait honest',
  },
  hybrid: {
    name: 'Part time, part counter',
    about: 'Three clocks that disagree, and stamps that never run backward',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'notes back writers ahead',
  },
  pastread: {
    name: 'Read the past',
    about: 'How old may the answer be? Then any copy can give it to you',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'ms age keep space home',
  },
  tworealms: {
    name: 'A change in two kingdoms',
    about: 'Crash a swap at any moment, and see what a reader gets',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'kept undone mixed safe',
  },
  sunnydays: {
    name: 'What are you waiting for?',
    about: 'A year of waiting: 361 sunny days and four with a cut line',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'sunny wrong trips page',
  },
  fivetables: {
    name: 'One catalog for five mountains',
    about: 'Decide for five tables where they live',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'fits',
  },
  turnedview: {
    name: 'The same data, turned around',
    about: 'Four questions, one table. Store it once more for each question',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'slowest writes gb',
  },
  whereindex: {
    name: 'Where does the index live?',
    about: 'Next to the rows, or in a table of its own? Watch who has to work',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'work servers reads place',
  },
  fortyasked: {
    name: 'Ask forty, wait for one',
    about: 'Every machine is usually quick, and still the answer is slow',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'machines slow whole extra',
  },
  lyingcopy: {
    name: 'The copy that lied',
    about: 'Two people, five steps, and one order in which the cache is wrong forever',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'done raced lies',
  },
  noworlater: {
    name: 'Now, or when somebody asks?',
    about: 'Tell 900,000 fans at once, or let them fetch it',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'writes ms peak',
  },
  rebuildview: {
    name: 'Build it again',
    about: 'Ten years from the log, while the old page stays open',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'hours dark gaps helpers',
  },
  millionmap: {
    name: 'A map for a million',
    about: 'One evening, one sky map, and everybody looks at once',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'servers ms tb tricks',
  },
  cachelayers: {
    name: 'Three layers',
    about: 'The browser, the edge, and the store. Who answers?',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'home ms old',
  },
  stepdiary: {
    name: 'The diary',
    about: 'Turn off the power in the middle of an errand, and turn it on again',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'done crashes booked letters',
  },
  millionalarms: {
    name: 'A million alarm clocks',
    about: 'Find the two that are due without looking at all of them',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'count looked late lost peak',
  },
  stepfour: {
    name: 'Step four says no',
    about: 'Go back in order, and don’t do the final thing too early',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'tried worst news',
  },
  humanreply: {
    name: 'Waiting for Elin',
    about: 'A hundred questions to people: reminders, a deputy, and those who never answer',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'slow stuck mails deputy',
  },
  midway: {
    name: 'A new recipe, midway',
    about: '4,000 errands are on the road while you change the way',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'broken refused days',
  },
  tenthousand: {
    name: 'Fair lines',
    about: 'One customer with 9,000 jobs, and 99 with ten',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'small idle helpers all',
  },
  ninedays: {
    name: 'Nine days',
    about: 'Pack for an errand, send it off, and read what happened to it',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'done twice left blocked tools',
  },
  manyrestarts: {
    name: 'Three weeks, many restarts',
    about: 'Save the state, or begin again at night one',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'every done saves',
  },
  snowedin: {
    name: 'The snow is coming',
    about: 'Bring everything up the mountain that it would otherwise ask for',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'works days tb',
  },
  whatmissed: {
    name: 'What did I miss?',
    about: 'A tablet comes back and asks for the changes. By clock, or by number?',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'sent lost ghosts fast',
  },
  satwindow: {
    name: 'Three hours of satellite',
    about: 'A thin line that breaks twice. Choose the order',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'worth first wasted sent',
  },
  typingtogether: {
    name: 'Typing together',
    about: 'Type on both sides without a line, and then connect them',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'same both names',
  },
  numberblocks: {
    name: 'Numbers for the road',
    about: 'Five ways to give a name to something new, far away from everyone',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'days stops twice digits unused',
  },
  checkhome: {
    name: 'Check it at home',
    about: 'A tablet comes back with a month of changes and old rules',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'slipped lost checks',
  },
  elevendays: {
    name: 'Eleven days of snow',
    about: 'The disks fill up, the line comes back, and everything wants to go first',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'full catalog alert back',
  },
  snownotes: {
    name: 'Two notes about one night',
    about: 'Let two people change the same row, and put it back together',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'edits lost asked',
  },
  twoversions: {
    name: 'Two versions at one table',
    about: 'Upgrade ten servers one by one while they keep talking to each other',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'fresh format broken',
  },
  fieldnumbers: {
    name: 'Fields come and go',
    about: 'Give a new field a number, and watch old and new read each other’s messages',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'wrong no',
  },
  movinghouse: {
    name: 'Move house without closing',
    about: 'Five steps, and only one good order',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'missing odd stale done',
  },
  darkcompare: {
    name: 'Compare in the dark',
    about: 'Ask the new one as well, and show only the old answer',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'found noise load',
  },
  onemountain: {
    name: 'One mountain first',
    about: 'Three flaws that show themselves sooner or later. How long do you wait?',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'worst days',
  },
  splitfull: {
    name: 'Split while it’s full',
    about: 'Carry half of it away while more keeps coming in',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'hours pause slow write',
  },
  switchoff: {
    name: 'Switch it off for good',
    about: '48 universities still use the old way. Say goodbye properly',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'left months known',
  },
  springcatalog: {
    name: 'A new catalog by spring',
    about: '8,000 ranges in waves, and one in forty has a peculiarity',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'weeks hurt',
  },
  everystate: {
    name: 'Every order there is',
    about:
      'A small checker tries all steps from all situations and shows the shortest way to break the promise',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'people crash broken',
  },
  thousandnights: {
    name: 'A thousand nights in a minute',
    about: 'Play the same rough night again and again, each one from its own number',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'nights bad trouble',
  },
  anystory: {
    name: 'Does any story fit?',
    about: 'Change what people saw, and look for an order that explains it',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'fits old',
  },
  emptycellar: {
    name: 'It won’t come back by itself',
    about: 'The cache was empty for a moment. Get the system back on its feet',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'back visitors away',
  },
  oneless: {
    name: 'One place less',
    about: 'Be ready for a dark place without having to order anything',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'missing cost desk',
  },
  fiveminutes: {
    name: 'Five minutes for a stranger',
    about: 'Say the right things in the right order, before the time is up',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'clear lost time',
  },
  firstlight: {
    name: 'First light',
    about: 'One night, seven things that go wrong, and fourteen weeks to prepare',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'hurt cost',
  },
  rumorround: {
    name: 'A rumor gets around',
    about: 'Tell a few others in each round, and count how long it takes until all know it',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'servers all rounds lost',
  },
  watcherround: {
    name: 'Are you still there?',
    about: 'Thousands of servers watch each other, for two messages a second',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'servers sends alarms notice',
  },
  doubtline: {
    name: 'How large is the doubt?',
    about: 'A quiet line and a bumpy one, and one number for both',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'wrong room',
  },
  hashtree: {
    name: 'A tree of fingerprints',
    about: 'Change rows, and see which branches have to be compared',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'changed sent',
  },
  phonering: {
    name: 'Ask the neighbor’s neighbor',
    about: 'A small phone book, and calls that still get through quickly',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'servers book worst',
  },
  coinphoto: {
    name: 'A photo while everyone moves',
    about: 'Three photos at different times, and not a coin may be missing',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'way apart off',
  },
  halfshares: {
    name: 'Count without a center',
    about: 'Share a cake again and again until everybody knows how many you are',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'servers good rounds',
  },
  sensorwoods: {
    name: 'Sensors in a forest',
    about: 'A fire, a hundred small radios, and a battery for each',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'dead time days',
  },
  twohills: {
    name: 'Two generals',
    about: 'Send letters and riders between two hills. Can they ever be sure?',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'alone all caught',
  },
  stubbornroom: {
    name: 'No clock, no promise',
    about: 'Five servers, and a network that delays just the wrong message',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'done mean',
  },
  promisekeepers: {
    name: 'Promise first, then propose',
    about: 'Blue and red both want to be chosen, and only one may ever be',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'chosen both listen',
  },
  liarcouncil: {
    name: 'One of us is lying',
    about: 'Hundreds of ways to lie, tried at tables of different sizes',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'traitors broken people',
  },
  overlapgroups: {
    name: 'Two groups and an honest one',
    about: 'Find the number of votes that is safe and still gets things done',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'liars safe live servers',
  },
  blockdigger: {
    name: 'A chain that’s hard to rewrite',
    about: 'Change a word in an old block, and see how much work it takes to hide it',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'changed valid zeros',
  },
  bankledger: {
    name: 'Four banks, one ledger',
    about: 'Four ways to keep a shared book, with crashes and liars',
    course: 'Distributed Systems Architecture and Design',
    numbers: 'banks liars runs honest wait per',
  },
  dsOffice: {
    name: 'A day at the office',
    about: 'Change what people come for, and watch which way of keeping things wins',
    course: 'Data Structures',
    numbers: 'best visits',
  },
  dsStreet: {
    name: 'Boxes with house numbers',
    about: 'Put letters and numbers into memory and count the boxes that stay empty',
    course: 'Data Structures',
    numbers: 'bytes placed',
  },
  dsGrowth: {
    name: 'Twice as much, and then?',
    about: 'Fill the office and see which programs still finish',
    course: 'Data Structures',
    numbers: 'n slow rest',
  },
  dsHandful: {
    name: 'Eight for one trip',
    about: 'Read 64 numbers row by row or column by column',
    course: 'Data Structures',
    numbers: 'trips read columns hold',
  },
  dsMorning: {
    name: 'Three drawers, three questions',
    about: 'Choose how each drawer keeps its things',
    course: 'Data Structures',
    numbers: 'steps',
  },
  dsMiddle: {
    name: 'Who has to move?',
    about: 'Put things into a shelf and take them out, and count who has to move over',
    course: 'Data Structures',
    numbers: 'length moves put',
  },
  dsGrow: {
    name: 'How should it grow?',
    about: 'Choose how much larger the next shelf is, and see every single move',
    course: 'Data Structures',
    numbers: 'n each empty',
  },
  dsCoins: {
    name: 'Pay into the jar',
    about: 'Find the price that pays for all the moves',
    course: 'Data Structures',
    numbers: 'pay n low',
  },
  dsShrink: {
    name: 'In and out, all day',
    about: 'Let visitors come and go at the border, and find the rule that stays calm',
    course: 'Data Structures',
    numbers: 'moved n rule visits',
  },
  dsHalve: {
    name: 'Throw half of it away',
    about: 'Look at a few of fifteen sorted tags, and watch the impossible ones disappear',
    course: 'Data Structures',
    numbers: 'looks wanted sure',
  },
  dsFold: {
    name: 'Fold the shelf',
    about: 'Fold one long shelf into a table of any width',
    course: 'Data Structures',
    numbers: 'row column place wide',
  },
  dsKnots: {
    name: 'Tie the knots yourself',
    about: 'Put things into a chain with two knots, and see what gets lost in the wrong order',
    course: 'Data Structures',
    numbers: 'length lost knots',
  },
  dsBoth: {
    name: 'Leave without asking',
    about: 'Take things out of a chain with one string or with two',
    course: 'Data Structures',
    numbers: 'out walk knots first',
  },
  dsRing: {
    name: 'Will they meet?',
    about: 'Send a slow and a fast walker down a path that may end in a ring',
    course: 'Data Structures',
    numbers: 'steps met tail ring done',
  },
  dsPieces: {
    name: 'How many in one piece?',
    about: 'Put several numbers into each piece of a chain and watch memory, time and moves',
    course: 'Data Structures',
    numbers: 'bytes ns moves',
  },
  dsFree: {
    name: 'Free places hold hands',
    about: 'A chain on two plain shelves, where freed places are used again',
    course: 'Data Structures',
    numbers: 'one two used',
  },
  dsUndo: {
    name: 'Two piles',
    about: 'Do things, undo them and redo them, and see when a future is lost',
    course: 'Data Structures',
    numbers: 'back lost right done',
  },
  dsLine: {
    name: 'Around the table',
    about: 'A waiting line in a ring of eight places',
    course: 'Data Structures',
    numbers: 'waiting served round',
  },
  dsFull: {
    name: 'What does the program know?',
    about: 'Full and empty look the same. Choose what else to remember',
    course: 'Data Structures',
    numbers: 'waiting sure served',
  },
  dsTwo: {
    name: 'Turn it over',
    about: 'A waiting line made of two piles',
    course: 'Data Structures',
    numbers: 'served worst turns',
  },
  dsEnds: {
    name: 'Grow in both directions',
    about: 'A line made of small blocks that’s open at both ends',
    course: 'Data Structures',
    numbers: 'length blocks early',
  },
  dsNoon: {
    name: 'The rule at the door',
    about: 'More people come than can be served. Choose who waits',
    course: 'Data Structures',
    numbers: 'happy late come gone',
  },
  dsHash: {
    name: 'From letters to a locker',
    about: 'Type a name and watch how it becomes a door',
    course: 'Data Structures',
    numbers: 'put most lockers',
  },
  dsBirthday: {
    name: 'The party',
    about: 'Invite guests until two have the same birthday',
    course: 'Data Structures',
    numbers: 'parties shortest guests',
  },
  dsStrings: {
    name: 'Keep the strings short',
    about: '24 things, a few lockers and a formula of your choice',
    course: 'Data Structures',
    numbers: 'things lockers looks longest',
  },
  dsCrowd: {
    name: 'Crowds',
    about: 'What to do when a place is taken: three rules, the same guests',
    course: 'Data Structures',
    numbers: 'came most crowd sum',
  },
  dsGhost: {
    name: 'The lamp is right there',
    about: 'Take things out of a table and see what can still be found',
    course: 'Data Structures',
    numbers: 'notes lamp lost gone coin',
  },
  dsLoad: {
    name: 'When should everybody move?',
    about: 'How full a table may get, and what it costs',
    course: 'Data Structures',
    numbers: 'open miss empty',
  },
  dsMix: {
    name: 'Flip a bit',
    about: 'Change one bit of a name and see what happens to its number',
    course: 'Data Structures',
    numbers: 'changed same',
  },
  dsLists: {
    name: 'On both lists',
    about: 'Find what two lists have in common, by reading or with a set',
    course: 'Data Structures',
    numbers: 'asked looks both',
  },
  dsCoat: {
    name: 'Paint the coat',
    about: 'Change a thing that’s already in its locker, and look for it',
    course: 'Data Structures',
    numbers: 'painted found hidden',
  },
  dsOrder: {
    name: 'Two tables in one',
    about: 'A list of entries and a small table that points into it',
    course: 'Data Structures',
    numbers: 'things out gaps',
  },
  dsHood: {
    name: 'Take from the rich',
    about: 'Seat guests so that nobody ends up far from home',
    course: 'Data Structures',
    numbers: 'seated far sum swaps',
  },
  dsNest: {
    name: 'Two homes',
    about: 'Each guest has two possible places, and may push somebody out',
    course: 'Data Structures',
    numbers: 'home pushes',
  },
  dsMove: {
    name: 'A few at a time',
    about: 'Move to a larger table at once, or bit by bit',
    course: 'Data Structures',
    numbers: 'longest both total',
  },
  dsLru: {
    name: 'Four on the desk',
    about: 'A map and a chain that remember what was used last',
    course: 'Data Structures',
    numbers: 'asked trips kinds',
  },
  dsFamily: {
    name: 'Who’s above, who’s below?',
    about: 'Tap a number in a tree to see its depth, height and branch',
    course: 'Data Structures',
    numbers: 'depth height size',
  },
  dsWalks: {
    name: 'Four orders',
    about: 'Walk through a tree in four ways and see what gets written down',
    course: 'Data Structures',
    numbers: 'sorted visited last',
  },
  dsAsk: {
    name: 'Ask the tree',
    about: 'Search for a number, and watch half of the tree drop out with each question',
    course: 'Data Structures',
    numbers: 'asked found over',
  },
  dsPlant: {
    name: 'Plant seven tags',
    about: 'The order of planting decides how high the tree gets',
    course: 'Data Structures',
    numbers: 'planted floors',
  },
  dsPrune: {
    name: 'Who takes the place?',
    about: 'Take numbers out of a search tree without breaking the order',
    course: 'Data Structures',
    numbers: 'roots out left',
  },
  dsRange: {
    name: 'Skip whole branches',
    about: 'Find everything between two limits',
    course: 'Data Structures',
    numbers: 'hits skipped extra',
  },
  dsCrooked: {
    name: 'Crooked or straight?',
    about: 'The same numbers, planted in different orders',
    course: 'Data Structures',
    numbers: 'tags floors chance',
  },
  dsTurn: {
    name: 'Seven in a row',
    about: 'Turn a chain into a flat tree, one rotation at a time',
    course: 'Data Structures',
    numbers: 'floors turns',
  },
  dsLean: {
    name: 'Nobody leans by more than one',
    about: 'Plant numbers in an AVL tree and straighten it up',
    course: 'Data Structures',
    numbers: 'planted floors turns crooked',
  },
  dsKinds: {
    name: 'Four times crooked',
    about: 'Repair the four ways in which a tree can lean',
    course: 'Data Structures',
    numbers: 'done turns',
  },
  dsPaint: {
    name: 'Paint by rules',
    about: 'Color a tree so that it keeps the red-black rules',
    course: 'Data Structures',
    numbers: 'kept red',
  },
  dsDrawers: {
    name: 'Drawers that split',
    about: 'Watch a 2-3 tree grow, and see it in red and black',
    course: 'Data Structures',
    numbers: 'numbers floors colors',
  },
  dsDice: {
    name: 'Roll for your place',
    about: 'A tree that stays flat with the help of dice',
    course: 'Data Structures',
    numbers: 'n floors dice',
  },
  dsFame: {
    name: 'The tree learns',
    about: 'What you use moves to the top of a splay tree',
    course: 'Data Structures',
    numbers: 'asked steps kinds',
  },
  dsSkip: {
    name: 'Take the express',
    about: 'Ride through a skip list with as few looks as possible',
    course: 'Data Structures',
    numbers: 'looks wanted strings',
  },
  dsRank: {
    name: 'Who’s in place seven?',
    about: 'Find a place in a tree that knows its sizes',
    course: 'Data Structures',
    numbers: 'found place asked',
  },
  dsNext: {
    name: 'Three waiting rooms',
    about: 'Serve the most urgent with a pile, a sorted line and a heap',
    course: 'Data Structures',
    numbers: 'served work worst heap',
  },
  dsPlaces: {
    name: 'Two pictures of one thing',
    about: 'See a heap as a tree and as a list',
    course: 'Data Structures',
    numbers: 'place kids looked',
  },
  dsClimb: {
    name: 'The newcomer climbs',
    about: 'Let somebody into a heap',
    course: 'Data Structures',
    numbers: 'swaps done top newcomer',
  },
  dsSink: {
    name: 'Who moves up?',
    about: 'Serve the top one and repair the heap',
    course: 'Data Structures',
    numbers: 'served settled wrong',
  },
  dsPileUp: {
    name: 'Climb or sink?',
    about: 'Two ways to turn a pile into a heap',
    course: 'Data Structures',
    numbers: 'swaps done heap sinks backward',
  },
  dsMind: {
    name: 'Old notes, new notes',
    about: 'Change priorities without searching the heap',
    course: 'Data Structures',
    numbers: 'served skipped changes',
  },
  dsBest: {
    name: 'Only the best get in',
    about: 'Find the best few of thousands with a tiny heap',
    course: 'Data Structures',
    numbers: 'seen kept k work each',
  },
  dsHalves: {
    name: 'Keep the balance',
    about: 'Two heaps that always know the median',
    course: 'Data Structures',
    numbers: 'values balanced middle',
  },
  dsWords: {
    name: 'Words that share a beginning',
    about: 'Type words and see how many letters they share',
    course: 'Data Structures',
    numbers: 'words nodes saved',
  },
  dsSuggest: {
    name: 'Type, and see what’s left',
    about: 'Walk through a tree of words and get suggestions',
    course: 'Data Structures',
    numbers: 'letters left helmet',
  },
  dsSqueeze: {
    name: 'Squeeze the hallways',
    about: 'Turn a trie into a radix tree',
    course: 'Data Structures',
    numbers: 'words nodes tight',
  },
  dsForks: {
    name: 'Room or looks?',
    about: 'Three ways to build the nodes of a trie',
    course: 'Data Structures',
    numbers: 'words kb looks',
  },
  dsParcel: {
    name: 'Flip the address',
    about: 'The longest rule that fits an address wins',
    course: 'Data Structures',
    numbers: 'rules museum zoo',
  },
  dsEndings: {
    name: 'Any piece of any text',
    about: 'Find a piece in the sorted endings of a text',
    course: 'Data Structures',
    numbers: 'found piece text',
  },
  dsGap: {
    name: 'Write in the middle',
    about: 'Move a gap through a text and type into it',
    course: 'Data Structures',
    numbers: 'typed moves behind',
  },
  dsLetter: {
    name: 'Write without changing',
    about: 'Edit a letter with a list of pieces, and undo everything',
    course: 'Data Structures',
    numbers: 'pieces most undone',
  },
  dsTally: {
    name: 'Yellow minus red',
    about: 'The sum of any stretch from two running totals',
    course: 'Data Structures',
    numbers: 'days sum',
  },
  dsCorners: {
    name: 'Cut out a rectangle',
    about: 'The sum of any rectangle from four corners',
    course: 'Data Structures',
    numbers: 'sum squares',
  },
  dsLadder: {
    name: 'Jump by the last 1',
    about: 'Ask and change a Fenwick tree',
    course: 'Data Structures',
    numbers: 'day looks changed ask',
  },
  dsFloors: {
    name: 'As few pieces as possible',
    about: 'Cover a stretch with ready-made pieces of a segment tree',
    course: 'Data Structures',
    numbers: 'days pieces',
  },
  dsPath: {
    name: 'Who hears about it?',
    about: 'Change a day, and correct only the sums above it',
    course: 'Data Structures',
    numbers: 'changes top most least',
  },
  dsLater: {
    name: 'Notes on the doors',
    about: 'Raise a whole stretch with notes, and hand them down later',
    course: 'Data Structures',
    numbers: 'days touched notes raised asked',
  },
  dsStickers: {
    name: 'Two stickers for any stretch',
    about: 'The smallest value of any stretch from two stickers',
    course: 'Data Structures',
    numbers: 'days least both',
  },
  dsVisits: {
    name: 'Who was here?',
    about: 'Search a tree of visits for everybody who was here at one moment',
    course: 'Data Structures',
    numbers: 'here asked',
  },
  dsMap: {
    name: 'Build your own network',
    about: 'Connect stops with lines, and count the separate pieces',
    course: 'Data Structures',
    numbers: 'lines groups',
  },
  dsMatrix: {
    name: 'The table and the map',
    about: 'Change a map by tapping squares in its table',
    course: 'Data Structures',
    numbers: 'ones least most groups both',
  },
  dsPacked: {
    name: 'Three shelves for a whole city',
    about: 'Keep all neighbors on one shelf, and add lines to it',
    course: 'Data Structures',
    numbers: 'lines built moved',
  },
  dsTrip: {
    name: 'Sixteen minutes to the museum',
    about: 'Find your own way through one-way streets',
    course: 'Data Structures',
    numbers: 'there minutes lines',
  },
  dsWaiting: {
    name: 'Line, pile or heap?',
    about: 'Walk through a map with three different waiting rooms',
    course: 'Data Structures',
    numbers: 'there minutes lines visited',
  },
  dsMaze: {
    name: 'Build a maze',
    about: 'Build walls, and watch the shortest way change',
    course: 'Data Structures',
    numbers: 'walls steps',
  },
  dsFirst: {
    name: 'Start the day',
    about: 'Do tasks in an order that respects all arrows',
    course: 'Data Structures',
    numbers: 'done ready circle',
  },
  dsSame: {
    name: 'What was in the same suitcase?',
    about: 'Put things into groups with union-find',
    course: 'Data Structures',
    numbers: 'groups told news most',
  },
  dsSmaller: {
    name: 'Build the tallest tree you can',
    about: 'Join groups, and see how long the way up can get',
    course: 'Data Structures',
    numbers: 'deepest smaller groups',
  },
  dsShortcut: {
    name: 'Ask your way up',
    about: 'Let everybody on the way point straight at the top',
    course: 'Data Structures',
    numbers: 'asked steps deepest',
  },
  dsClues: {
    name: 'Six clues, and one can’t be true',
    about: 'Work out distances from clues, and find the wrong one',
    course: 'Data Structures',
    numbers: 'read lie groups asked',
  },
  dsSwitches: {
    name: 'Sixteen drivers, two days',
    about: 'Combine two sets, switch by switch',
    course: 'Data Structures',
    numbers: 'count both only',
  },
  dsLights: {
    name: 'Turn off the last light',
    about: 'Count the ones in a number, light by light',
    course: 'Data Structures',
    numbers: 'value ones rounds done',
  },
  dsBoxes: {
    name: 'Which box is the smallest?',
    about: 'Choose between a list, switches and stretches',
    course: 'Data Structures',
    numbers: 'entries row bytes',
  },
  dsTide: {
    name: 'Let the water rise',
    about: 'Count islands at every water level',
    course: 'Data Structures',
    numbers: 'level islands',
  },
  dsDownstairs: {
    name: 'Do I have to go downstairs?',
    about: 'Ask a Bloom filter for any name you like',
    course: 'Data Structures',
    numbers: 'names probably wrong',
  },
  dsAlarms: {
    name: 'Find the best board',
    about: 'Choose the lamps and the fingers of a Bloom filter',
    course: 'Data Structures',
    numbers: 'lamps fingers alarms',
  },
  dsPrints: {
    name: 'In, over, and out again',
    about: 'Keep short prints in two drawers, as a cuckoo filter does',
    course: 'Data Structures',
    numbers: 'names moved out',
  },
  dsFourRows: {
    name: 'Sixty calls, and four rows',
    about: 'Count callers with a count-min sketch',
    course: 'Data Structures',
    numbers: 'calls more',
  },
  dsRuns: {
    name: 'How large is the crowd?',
    about: 'Guess the number of people from their longest runs',
    course: 'Data Structures',
    numbers: 'people groups off',
  },
  dsFairHand: {
    name: 'Is it fair?',
    about: 'Keep three things from a stream, and check the odds',
    course: 'Data Structures',
    numbers: 'rounds gap seen',
  },
  dsBags: {
    name: 'Pack the second bag',
    about: 'Compare two bags by their smallest numbers',
    course: 'Data Structures',
    numbers: 'alike numbers off',
  },
  dsLoudest: {
    name: 'Will K be caught?',
    about: 'Find the loudest caller with just a few counters',
    course: 'Data Structures',
    numbers: 'counters mean done found',
  },
  dsWide: {
    name: 'Make the tree wide',
    about: 'Choose how much fits into a drawer, and count the trips',
    course: 'Data Structures',
    numbers: 'things trips keys',
  },
  dsSplit: {
    name: 'Fill it until it splits',
    about: 'Put numbers into a B-tree and watch the drawers split',
    course: 'Data Structures',
    numbers: 'count floors room',
  },
  dsLeaves: {
    name: 'From here to there',
    about: 'Walk along the bottom of a B+ tree',
    course: 'Data Structures',
    numbers: 'found drawers walk',
  },
  dsPiles: {
    name: 'When do the piles get merged?',
    about: 'Choose how an LSM tree tidies up',
    course: 'Data Structures',
    numbers: 'things piles work',
  },
  dsVersions: {
    name: 'Change it, and keep the old one',
    about: 'Change a tree and go back to any older version',
    course: 'Data Structures',
    numbers: 'versions look nodes',
  },
  dsSquares: {
    name: 'A city in squares',
    about: 'Build tram stops, and find the ones close by with a quadtree',
    course: 'Data Structures',
    numbers: 'stops asked looked near',
  },
  dsKeys: {
    name: 'How many keys?',
    about: 'Share a shelf between up to eight people',
    course: 'Data Structures',
    numbers: 'people keys done minutes',
  },
  dsWhich: {
    name: 'Let another one win',
    about: 'Change what people ask, and see which structure is the cheapest',
    course: 'Data Structures',
    numbers: 'won heap',
  },
  dsOneDay: {
    name: 'Open the office',
    about: 'Choose a structure for each of five counters, and get through the day',
    course: 'Data Structures',
    numbers: 'hours waiting',
  },
  alPiles: {
    name: 'The card in the middle',
    about: 'Find anybody’s card with three piles and three rounds',
    course: 'Algorithms 1',
    numbers: 'rounds left spot',
  },
  alPromise: {
    name: 'Three helpers, one question',
    about: 'See three helpers understand one promise in three ways',
    course: 'Algorithms 1',
    numbers: 'answers cards',
  },
  alHighest: {
    name: 'One hand, nine cards',
    about: 'Find the highest card with one look at each',
    course: 'Algorithms 1',
    numbers: 'looks sure',
  },
  alTrue: {
    name: 'The sentence that stays true',
    about: 'Watch an invariant hold or break, step by step',
    course: 'Algorithms 1',
    numbers: 'step over wrong seen',
  },
  alSquares: {
    name: 'The largest square',
    about: 'Cut a cloth into equal squares with Euclid’s algorithm',
    course: 'Algorithms 1',
    numbers: 'step over rounds tile',
  },
  alBreak: {
    name: 'Break all three',
    about: 'Build a deck that proves three tricks wrong',
    course: 'Algorithms 1',
    numbers: 'broken',
  },
  alPairs: {
    name: 'Every pair of acts',
    about: 'Look at all pairs, and then at only half of them',
    course: 'Algorithms 1',
    numbers: 'step over looks acts best',
  },
  alMissing: {
    name: 'Which card is missing?',
    about: 'Three ways to find a missing card, with looks and memory counted',
    course: 'Algorithms 1',
    numbers: 'step over looks keeps found cards',
  },
  alClock: {
    name: 'Three runs, three times',
    about: 'Time the same program again and again, on two laptops',
    course: 'Algorithms 1',
    numbers: 'runs times',
  },
  alStarts: {
    name: 'A slow start',
    about: 'Find the deck at which a slow start pays off',
    course: 'Algorithms 1',
    numbers: 'before cards wins',
  },
  alFar: {
    name: 'The new laptop',
    about: 'See how much a faster computer helps each kind of algorithm',
    course: 'Algorithms 1',
    numbers: 'more factor',
  },
  alDouble: {
    name: 'A closed box',
    about: 'Double the deck, and read the growth from the number of steps',
    course: 'Algorithms 1',
    numbers: 'ratio times box',
  },
  alLoops: {
    name: 'A loop in a loop',
    about: 'See the steps of nested loops as a square, a triangle or a strip',
    course: 'Algorithms 1',
    numbers: 'cards steps',
  },
  alHalves: {
    name: 'From a million to one',
    about: 'Get from a million cards down to a single one',
    course: 'Algorithms 1',
    numbers: 'moves left',
  },
  alLuck: {
    name: 'Lucky and unlucky evenings',
    about: 'Collect the best, the worst and the average search',
    course: 'Algorithms 1',
    numbers: 'evenings average best worst',
  },
  alCurtain: {
    name: 'Done before the curtain',
    about: 'Pick an algorithm for each of three jobs, with forty minutes to go',
    course: 'Algorithms 1',
    numbers: 'minutes memory',
  },
  alRequests: {
    name: 'The deck that learns',
    about: 'Let a deck put its favorites in front by itself',
    course: 'Algorithms 1',
    numbers: 'guests average',
  },
  alHalf: {
    name: 'Thirty-one cards, face down',
    about: 'Find a card among 31 with five looks',
    course: 'Algorithms 1',
    numbers: 'looks found left',
  },
  alOff: {
    name: 'One sign decides',
    about: 'Change one sign, and a search misses a card or never ends',
    course: 'Algorithms 1',
    numbers: 'step over rounds found stuck missed',
  },
  alFirst: {
    name: 'The first of many',
    about: 'Find the first seven, any seven, or the place after them',
    course: 'Algorithms 1',
    numbers: 'step over looks place',
  },
  alVan: {
    name: 'How large a van?',
    about: 'Find the smallest van with as few tries as possible',
    course: 'Algorithms 1',
    numbers: 'tries open',
  },
  alPeak: {
    name: 'A mountain in the fog',
    about: 'Find a peak while you only ever see two places',
    course: 'Algorithms 1',
    numbers: 'looks peak',
  },
  alStride: {
    name: 'Double your stride',
    about: 'Find a card by running too far and coming back',
    course: 'Algorithms 1',
    numbers: 'place looks worse',
  },
  alAsk: {
    name: 'Against somebody who stalls',
    about: 'Ask yes-or-no questions when every answer helps the least',
    course: 'Algorithms 1',
    numbers: 'questions left',
  },
  alOrder: {
    name: 'Who goes first?',
    about: 'Turn one comparison around, until no order exists',
    course: 'Algorithms 1',
    numbers: 'ring',
  },
  alSelect: {
    name: 'The smallest one, again and again',
    about: 'Sort by taking the smallest card each time',
    course: 'Algorithms 1',
    numbers: 'step over looks swaps',
  },
  alInsert: {
    name: 'The right gap',
    about: 'Slide each card into its gap with as few moves as possible',
    course: 'Algorithms 1',
    numbers: 'moves sorted',
  },
  alBubble: {
    name: 'Only neighbors may swap',
    about: 'Sort with swaps of neighbors, in one direction or in both',
    course: 'Algorithms 1',
    numbers: 'step over rounds swaps',
  },
  alMess: {
    name: 'Lines that cross',
    about: 'Measure how mixed up a deck is, one swap at a time',
    course: 'Algorithms 1',
    numbers: 'crossings',
  },
  alShell: {
    name: 'Jump first',
    about: 'Sort poles with wide jumps before the small ones',
    course: 'Algorithms 1',
    numbers: 'step over looks moves',
  },
  alStable: {
    name: 'Equal cards',
    about: 'Sort twice, and see whether the first sort survives',
    course: 'Algorithms 1',
    numbers: 'both sorts',
  },
  alCycles: {
    name: 'Eight heavy trunks',
    about: 'Sort trunks with as few swaps as possible',
    course: 'Algorithms 1',
    numbers: 'swaps sorted',
  },
  alMirror: {
    name: 'Does it ever stop?',
    about: 'Set the start, the step and the stop sign of a function that calls itself',
    course: 'Algorithms 1',
    numbers: 'lost sign',
  },
  alPile: {
    name: 'The pile of calls',
    about: 'See who waits for whom, and who gets to speak first',
    course: 'Algorithms 1',
    numbers: 'step over right',
  },
  alTrust: {
    name: 'One link, and the whole chain',
    about: 'Build a promise that’s true for every number of cards',
    course: 'Algorithms 1',
    numbers: 'right',
  },
  alRods: {
    name: 'Three rods',
    about: 'Move a tower of discs, one at a time',
    course: 'Algorithms 1',
    numbers: 'moves done discs',
  },
  alTwice: {
    name: 'Two mirrors',
    about: 'Find out how often the same question gets asked',
    course: 'Algorithms 1',
    numbers: 'calls same lit',
  },
  alMemo: {
    name: 'Write it down',
    about: 'Watch a tree of calls shrink to a single branch',
    course: 'Algorithms 1',
    numbers: 'calls month',
  },
  alOrders: {
    name: 'Every order',
    about: 'Lay out all orders of three cards without a wasted move',
    course: 'Algorithms 1',
    numbers: 'found put',
  },
  alNotes: {
    name: 'A pile of notes',
    about: 'Open boxes in boxes without any recursion',
    course: 'Algorithms 1',
    numbers: 'step over same',
  },
  alMerge: {
    name: 'Two piles into one',
    about: 'Merge two sorted piles by only looking at the front cards',
    course: 'Algorithms 1',
    numbers: 'done wrong',
  },
  alSplit: {
    name: 'Half, half, merge',
    about: 'Watch a deck fall apart and come back in order',
    course: 'Algorithms 1',
    numbers: 'step over looks',
  },
  alFloors: {
    name: 'Floor by floor',
    about: 'Cut a deck evenly or unevenly, and add up the work',
    course: 'Algorithms 1',
    numbers: 'work',
  },
  alRuns: {
    name: 'From the bottom',
    about: 'Merge small pieces, or use what’s already in order',
    course: 'Algorithms 1',
    numbers: 'step over rounds looks',
  },
  alTaste: {
    name: 'Whose taste is closest?',
    about: 'Count different opinions while two lists get merged',
    course: 'Algorithms 1',
    numbers: 'step over pairs',
  },
  alThree: {
    name: 'Three instead of four',
    about: 'Multiply long numbers with fewer small multiplications',
    course: 'Algorithms 1',
    numbers: 'digits small',
  },
  alMaster: {
    name: 'Which floor does the work?',
    about: 'Change the calls and the own work of a recursion',
    course: 'Algorithms 1',
    numbers: 'calls same',
  },
  alStars: {
    name: 'The two closest stars',
    about: 'Cut the sky in two, and don’t forget the strip in between',
    course: 'Algorithms 1',
    numbers: 'looks across',
  },
  alPart: {
    name: 'One card decides',
    about: 'Split a deck into smaller and larger cards',
    course: 'Algorithms 1',
    numbers: 'step over place',
  },
  alQuick: {
    name: 'Pile by pile',
    about: 'Choose who decides, and sort seven cards with as few looks as you can',
    course: 'Algorithms 1',
    numbers: 'done looks',
  },
  alUnlucky: {
    name: 'The unlucky deck',
    about: 'Find the deck on which a quick sort gets slow',
    course: 'Algorithms 1',
    numbers: 'looks',
  },
  alShuffle: {
    name: 'Is that a fair shuffle?',
    about: 'Shuffle three cards thousands of times and compare the results',
    course: 'Algorithms 1',
    numbers: 'shuffles uneven',
  },
  alDice: {
    name: 'A thousand evenings',
    about: 'Let the dice decide, and look at how the results spread',
    course: 'Algorithms 1',
    numbers: 'runs average',
  },
  alFlag: {
    name: 'Many equal cards',
    about: 'Make two piles or three when there are only three numbers',
    course: 'Algorithms 1',
    numbers: 'step over looks',
  },
  alPick: {
    name: 'The card in the middle',
    about: 'Find the middle card without sorting the others',
    course: 'Algorithms 1',
    numbers: 'found looks',
  },
  alGuard: {
    name: 'Somebody keeps an eye on it',
    about: 'Stop a bad day after eight floors',
    course: 'Algorithms 1',
    numbers: 'looks first bad',
  },
  alWall: {
    name: 'The least helpful dealer',
    about: 'Find out the order of four cards with as few questions as possible',
    course: 'Algorithms 1',
    numbers: 'done asked',
  },
  alCount: {
    name: 'Just count them',
    about: 'Sort by counting, and see when it pays',
    course: 'Algorithms 1',
    numbers: 'step over kinds steps',
  },
  alDigits: {
    name: 'Digit by digit',
    about: 'Sort numbers into ten piles, starting with the first digit or the last',
    course: 'Algorithms 1',
    numbers: 'step over order',
  },
  alLetters: {
    name: 'As few letters as possible',
    about: 'Sort words letter by letter, and see which letters nobody reads',
    course: 'Algorithms 1',
    numbers: 'step over letters',
  },
  alBoxes: {
    name: 'Into boxes',
    about: 'Choose the number of boxes, and watch how few comparisons are left',
    course: 'Algorithms 1',
    numbers: 'looks even',
  },
  alTable: {
    name: 'More than the table holds',
    about: 'Sort 64 cards with room for only a few of them',
    course: 'Algorithms 1',
    numbers: 'trips room',
  },
  alReal: {
    name: 'What sorted() does',
    about: 'Compare a plain merge sort with the one in Python',
    course: 'Algorithms 1',
    numbers: 'looks late',
  },
  alEnds: {
    name: 'One finger at each end',
    about: 'Find two numbers with the right sum, and watch whole rows of pairs disappear',
    course: 'Algorithms 1',
    numbers: 'found looks',
  },
  alNear: {
    name: 'Ask the neighbors',
    about: 'Find the closest two numbers, with and without an order',
    course: 'Algorithms 1',
    numbers: 'step over looks best',
  },
  alStage: {
    name: 'Who’s on stage?',
    about: 'Move through the evening and count who comes and who goes',
    course: 'Algorithms 1',
    numbers: 'on',
  },
  alMelt: {
    name: 'Melt what touches',
    about: 'Turn overlapping visits into a few busy pieces',
    course: 'Algorithms 1',
    numbers: 'step over pieces',
  },
  alWindow: {
    name: 'A window that slides',
    about: 'Stretch and shrink a window until it’s as short as possible',
    course: 'Algorithms 1',
    numbers: 'best moves',
  },
  alRubber: {
    name: 'A rubber band',
    about: 'Put a rope around lamps, and take off those that are inside',
    course: 'Algorithms 1',
    numbers: 'step over inside used',
  },
  alMiddle: {
    name: 'Where to put the table',
    about: 'Find the place where everybody together walks the least',
    course: 'Algorithms 1',
    numbers: 'walk far',
  },
  alRooms: {
    name: 'As few rooms as possible',
    about: 'Hand out rooms in three different orders',
    course: 'Algorithms 1',
    numbers: 'step over rooms',
  },
  alJugs: {
    name: 'Two jugs, four liters',
    about: 'Fill, pour and empty until there are exactly four liters',
    course: 'Algorithms 1',
    numbers: 'four moves',
  },
  alRipple: {
    name: 'Rings in the cellar',
    about: 'Choose a room and watch the rings spread through the maze',
    course: 'Algorithms 1',
    numbers: 'step over rings',
  },
  alCrumbs: {
    name: 'Crumbs for the way back',
    about: 'Tap any room and follow the arrows home',
    course: 'Algorithms 1',
    numbers: 'doors arrows',
  },
  alDeep: {
    name: 'Deep into the cellar',
    about: 'Look for the exit in rings, or by going as deep as possible',
    course: 'Algorithms 1',
    numbers: 'step over entered',
  },
  alTimes: {
    name: 'In and out',
    about: 'Write down two times for each room, and find a circle',
    course: 'Algorithms 1',
    numbers: 'step over cycle',
  },
  alTwo: {
    name: 'Two costumes',
    about: 'Change who stands next to whom until two costumes are enough',
    course: 'Algorithms 1',
    numbers: 'clash changes',
  },
  alDress: {
    name: 'What comes first?',
    about: 'Get dressed in the right order, in as few rounds as possible',
    course: 'Algorithms 1',
    numbers: 'done rounds',
  },
  alBoth: {
    name: 'From both ends',
    about: 'Search a yard alone or with a friend who comes from the other side',
    course: 'Algorithms 1',
    numbers: 'step over seen',
  },
  alPrice: {
    name: 'Doors with a price',
    about: 'Walk from the stage to the gate in as few minutes as possible',
    course: 'Algorithms 1',
    numbers: 'there minutes',
  },
  alNearest: {
    name: 'You are the algorithm',
    about: 'Settle one room after the other, always the nearest one',
    course: 'Algorithms 1',
    numbers: 'settled wrong',
  },
  alSettled: {
    name: 'Break the promise',
    about: 'Change the price of one door until the program is wrong',
    course: 'Algorithms 1',
    numbers: 'wrong price',
  },
  alRounds: {
    name: 'Round after round',
    about: 'Go through all arrows again and again until nothing gets better',
    course: 'Algorithms 1',
    numbers: 'step over circle',
  },
  alChange: {
    name: 'A place to change',
    about: 'Open rooms for changing and watch a whole table of ways get better',
    course: 'Algorithms 1',
    numbers: 'opened best',
  },
  alNose: {
    name: 'A nose for the direction',
    about: 'Search with and without a feeling for where the goal is',
    course: 'Algorithms 1',
    numbers: 'step over entered long',
  },
  alBack: {
    name: 'There and back',
    about: 'Open and close one-way streets until everybody can get back',
    course: 'Algorithms 1',
    numbers: 'groups changes',
  },
  alWide: {
    name: 'The piano has to get out',
    about: 'Make the piano as wide as the doors on the best way allow',
    course: 'Algorithms 1',
    numbers: 'out wide',
  },
  alCoins: {
    name: 'The largest coin first',
    about: 'Pay any amount in three countries, and compare with the fewest coins',
    course: 'Algorithms 1',
    numbers: 'more',
  },
  alActs: {
    name: 'As many acts as possible',
    about: 'Four rules for a full evening, and only one of them is always right',
    course: 'Algorithms 1',
    numbers: 'step over acts',
  },
  alSwap: {
    name: 'Swap and compare',
    about: 'Turn a perfect plan into the greedy one without ever breaking it',
    course: 'Algorithms 1',
    numbers: 'same clashes',
  },
  alLate: {
    name: 'One sewing machine',
    about: 'Find an order in which no costume is very late',
    course: 'Algorithms 1',
    numbers: 'late',
  },
  alRopes: {
    name: 'The cheapest ropes',
    about: 'Connect all lamps with as little rope as possible',
    course: 'Algorithms 1',
    numbers: 'groups meters',
  },
  alGrow: {
    name: 'Grow from one lamp',
    about: 'Connect one lamp after the other, always the closest to the net',
    course: 'Algorithms 1',
    numbers: 'lamps meters',
  },
  alNames: {
    name: 'Short codes for common calls',
    about: 'Join the rarest calls and build a code with as few signals as possible',
    course: 'Algorithms 1',
    numbers: 'left bits',
  },
  alBag: {
    name: 'What goes into the bag?',
    about: 'Pack ten kilos of props, whole or cut into pieces',
    course: 'Algorithms 1',
    numbers: 'worth cut',
  },
  alLock: {
    name: 'Three wheels of a lock',
    about: 'Go through a thousand numbers, and use clues to throw most of them out',
    course: 'Algorithms 1',
    numbers: 'left',
  },
  alQueens: {
    name: 'Queens on one board',
    about: 'Put down queens that don’t attack each other, and pick them up again',
    course: 'Algorithms 1',
    numbers: 'full size',
  },
  alStop: {
    name: 'Stop early',
    about: 'Cut branches off a tree of choices without losing a solution',
    course: 'Algorithms 1',
    numbers: 'places found',
  },
  alTight: {
    name: 'The hardest place first',
    about: 'Solve a small number puzzle without guessing once',
    course: 'Algorithms 1',
    numbers: 'empty guesses',
  },
  alDoors: {
    name: 'Nothing better behind this door',
    about: 'Open as few doors as possible and still know the best one',
    course: 'Algorithms 1',
    numbers: 'left opened',
  },
  alMeet: {
    name: 'Two halves that meet',
    about: 'Find weights that make exactly 100 by looking up the missing half',
    course: 'Algorithms 1',
    numbers: 'found',
  },
  alUntie: {
    name: 'Untie a tour',
    about: 'Tap the crossings of a tour until no roads cross anymore',
    course: 'Algorithms 1',
    numbers: 'crossings km',
  },
  alSeats: {
    name: 'The seating plan',
    about: 'Seat twelve guests around one table without any trouble',
    course: 'Algorithms 1',
    numbers: 'trouble',
  },
  alStairs: {
    name: 'Ways up the stairs',
    about: 'Break steps and watch how many ways are left',
    course: 'Algorithms 1',
    numbers: 'ways',
  },
  alCents: {
    name: 'The fewest coins, for real',
    about: 'Write down the fewest coins for each amount, one after the other',
    course: 'Algorithms 1',
    numbers: 'coins',
  },
  alStreets: {
    name: 'Through the grid',
    about: 'Find the cheapest way through a grid of streets',
    course: 'Algorithms 1',
    numbers: 'done paid',
  },
  alTrunk: {
    name: 'Pack the trunk',
    about: 'Fill a table, and watch how each number comes from two others',
    course: 'Algorithms 1',
    numbers: 'step over best',
  },
  alWords: {
    name: 'From one word to the other',
    about: 'Type a word, and see how many changes it’s away from “lantern”',
    course: 'Algorithms 1',
    numbers: 'changes',
  },
  alClimb: {
    name: 'The longest climb',
    about: 'Deal cards onto piles, and the number of piles tells you the longest climb',
    course: 'Algorithms 1',
    numbers: 'left piles',
  },
  alTrace: {
    name: 'Read the way back',
    about: 'Find out from a finished table what’s in the trunk',
    course: 'Algorithms 1',
    numbers: 'done things',
  },
  alWhich: {
    name: 'Which trick is it?',
    about: 'Three problems, three ways each, and the time they take',
    course: 'Algorithms 1',
    numbers: 'right quick bag n',
  },
  cyPromises: {
    name: 'Three promises',
    about: 'Copies, locks and seals: each one helps one promise and costs another',
    course: 'Cybersecurity and Privacy',
    numbers: 'worst',
  },
  cyVisitors: {
    name: 'Who comes to the hotel?',
    about: 'Five visitors, five defenses, and a few coins',
    course: 'Cybersecurity and Privacy',
    numbers: 'spent inside list',
  },
  cyWorth: {
    name: 'A thief’s calculation',
    about: 'A million letters, and what makes them a bad business',
    course: 'Cybersecurity and Privacy',
    numbers: 'profit',
  },
  cyPlan: {
    name: 'A secret plan or a secret key',
    about: 'Somebody always talks. How long are the doors open?',
    course: 'Cybersecurity and Privacy',
    numbers: 'plan key people',
  },
  cyTree: {
    name: 'A tree of ways in',
    about: 'Make the cheapest way more expensive, again and again',
    course: 'Cybersecurity and Privacy',
    numbers: 'price left',
  },
  cyAnnoy: {
    name: 'How much trouble people accept',
    about: 'Locks, passwords and patience in a team of 24',
    course: 'Cybersecurity and Privacy',
    numbers: 'safe lock',
  },
  cySummit: {
    name: 'Seven coins for one night',
    about: 'Choose measures that overlap, and see what danger is left',
    course: 'Cybersecurity and Privacy',
    numbers: 'left spent',
  },
  cyShift: {
    name: 'Turn the alphabet back',
    about: 'The letter counts give away how far a text was shifted',
    course: 'Cybersecurity and Privacy',
    numbers: 'right letter',
  },
  cyPad: {
    name: 'A key for every text',
    about: 'Any guess fits a one-time pad, so none of them proves anything',
    course: 'Cybersecurity and Privacy',
    numbers: 'fits',
  },
  cyTwice: {
    name: 'Two letters, one pad',
    about: 'Push a word along until the other letter starts to make sense',
    course: 'Cybersecurity and Privacy',
    numbers: 'known',
  },
  cyDice: {
    name: 'Codes from a clock',
    about: 'Two codes are enough to find the starting point of bad dice',
    course: 'Cybersecurity and Privacy',
    numbers: 'sure none',
  },
  cyStir: {
    name: 'Ten rounds of AES',
    about: 'Follow a single changed bit through the real cipher',
    course: 'Cybersecurity and Privacy',
    numbers: 'bits',
  },
  cyBird: {
    name: 'A bird that won’t go away',
    about: 'Encrypt a picture block by block, or with a counter',
    course: 'Cybersecurity and Privacy',
    numbers: 'repeats encrypted counter',
  },
  cyFlip: {
    name: 'Change what you can’t read',
    about: 'Flip bits in an encrypted order, with and without a seal',
    course: 'Cybersecurity and Privacy',
    numbers: 'amount stopped',
  },
  cyPrint: {
    name: 'Take a fingerprint',
    about: 'Change one letter, and half of 256 bits flip',
    course: 'Cybersecurity and Privacy',
    numbers: 'bits',
  },
  cyTwins: {
    name: 'Two with the same birthday',
    about: 'How many guests does it take until two are alike?',
    course: 'Cybersecurity and Privacy',
    numbers: 'twins days guests',
  },
  cyClock: {
    name: 'A secret on a clock',
    about: 'Two secret numbers, and everybody hears the rest',
    course: 'Cybersecurity and Privacy',
    numbers: 'tries',
  },
  cyBox: {
    name: 'A lock for the hallway',
    about: 'Multiply two primes, and let somebody try to split them',
    course: 'Cybersecurity and Privacy',
    numbers: 'tries',
  },
  cySign: {
    name: 'Forge a signature',
    about: 'If the fingerprint is too short, the signature fits another text',
    course: 'Cybersecurity and Privacy',
    numbers: 'forged size tries',
  },
  cyMiddle: {
    name: 'You in the middle',
    about: 'Swap the halves of a key, and read along',
    course: 'Cybersecurity and Privacy',
    numbers: 'read stopped',
  },
  cyYears: {
    name: 'Record now, read later',
    about: 'What a stolen key and a new computer do to old conversations',
    course: 'Cybersecurity and Privacy',
    numbers: 'bad out',
  },
  cyTabs: {
    name: 'May this tab read the bank?',
    about: 'Change one part of an address at a time',
    course: 'Cybersecurity and Privacy',
    numbers: 'other',
  },
  cyPlaces: {
    name: 'One text in four places',
    about: 'What’s harmless in a paragraph is a command in a link',
    course: 'Cybersecurity and Privacy',
    numbers: 'runs',
  },
  cyPolicy: {
    name: 'Write a policy',
    about: 'Let your own scripts speak, and nobody else’s',
    course: 'Cybersecurity and Privacy',
    numbers: 'broken open rules',
  },
  cyForge: {
    name: 'Kittens with your cookie',
    about: 'Which requests from other pages move your money?',
    course: 'Cybersecurity and Privacy',
    numbers: 'lost annoyed',
  },
  cyLayers: {
    name: 'A button under a button',
    about: 'Slide an invisible page under somebody’s mouse',
    course: 'Cybersecurity and Privacy',
    numbers: 'gone ban',
  },
  cyBand: {
    name: 'How long a wristband lasts',
    about: 'Two limits, and two strangers with an open account',
    course: 'Cybersecurity and Privacy',
    numbers: 'thief sits logins',
  },
  cyClean: {
    name: 'Clean the guest book',
    about: 'Keep bold text and links, and nothing that does something',
    course: 'Cybersecurity and Privacy',
    numbers: 'bad right',
  },
  cyOverflow: {
    name: 'Nine letters in a box for eight',
    about: 'See where the letters go that don’t fit',
    course: 'Cybersecurity and Privacy',
    numbers: 'staff check',
  },
  cyReturn: {
    name: 'The note with the way back',
    about: 'Overwrite the place where the program goes next',
    course: 'Cybersecurity and Privacy',
    numbers: 'safe caught guard',
  },
  cyShuffle: {
    name: 'Guess the address',
    about: 'Shuffled memory, and what a leak does to it',
    course: 'Cybersecurity and Privacy',
    numbers: 'stopped hit bits crashes',
  },
  cyFuzz: {
    name: 'Throw nonsense at a program',
    about: 'Pure chance against a fuzzer that learns',
    course: 'Cybersecurity and Privacy',
    numbers: 'learned found tried',
  },
  cyWorm: {
    name: 'It copies itself',
    about: '120 computers, updates and walls',
    course: 'Cybersecurity and Privacy',
    numbers: 'evening ill patched',
  },
  cyRooms: {
    name: 'Rooms in a browser',
    about: 'Keep strangers’ things away from your passwords',
    course: 'Cybersecurity and Privacy',
    numbers: 'rooms damage',
  },
  cySafe: {
    name: 'Three bad days',
    about: 'A broken disk, a fire, and somebody with all the keys',
    course: 'Cybersecurity and Privacy',
    numbers: 'worst usual',
  },
  cyRadio: {
    name: 'An evening through the wall',
    about: 'What encrypted pages still give away',
    course: 'Cybersecurity and Privacy',
    numbers: 'known https',
  },
  cyRace: {
    name: 'The quickest answer wins',
    about: 'False answers, secret numbers and signatures',
    course: 'Cybersecurity and Privacy',
    numbers: 'asked lied fakes signed',
  },
  cyDoorman: {
    name: 'Put the rules in order',
    about: 'The first rule that fits decides',
    course: 'Cybersecurity and Privacy',
    numbers: 'wrong moves',
  },
  cyTunnel: {
    name: 'Who knows both?',
    about: 'No tunnel, one tunnel or three helpers',
    course: 'Cybersecurity and Privacy',
    numbers: 'both',
  },
  cyMail: {
    name: 'Six letters, three of them real',
    about: 'Lists, seals and look-alike names',
    course: 'Cybersecurity and Privacy',
    numbers: 'real fooled',
  },
  cyPush: {
    name: 'Is that you?',
    about: 'Questions at night, until somebody says yes',
    course: 'Cybersecurity and Privacy',
    numbers: 'chance times',
  },
  cyFriday: {
    name: '48,000 euros, urgent',
    about: 'Stop four attacks in 40 minutes a week',
    course: 'Cybersecurity and Privacy',
    numbers: 'stopped minutes',
  },
  cyBook: {
    name: 'What belongs in the night book?',
    about: 'Enough to answer, and nothing that hurts',
    course: 'Cybersecurity and Privacy',
    numbers: 'good',
  },
  cyRate: {
    name: 'An alarm that’s right 99% of the time',
    about: 'Why most alarms are still false',
    course: 'Cybersecurity and Privacy',
    numbers: 'right caught thieves',
  },
  cyNormal: {
    name: 'Three people, two weeks',
    about: 'One limit for all, or each with their own past',
    course: 'Cybersecurity and Privacy',
    numbers: 'caught false own',
  },
  cyBait: {
    name: 'Doors with nothing behind them',
    about: 'Traps that only thieves walk into',
    course: 'Cybersecurity and Privacy',
    numbers: 'caught baits thieves',
  },
  cyWalls: {
    name: 'From the kitchen to the guest list',
    about: 'Close the ways that nobody needs',
    course: 'Cybersecurity and Privacy',
    numbers: 'open broken cuts',
  },
  cyClocks: {
    name: 'Four diaries, two wrong clocks',
    about: 'Line them up until the night makes sense',
    course: 'Cybersecurity and Privacy',
    numbers: 'off',
  },
  cyHour: {
    name: 'The first hour',
    about: 'Stop a break-in without losing the traces',
    course: 'Cybersecurity and Privacy',
    numbers: 'out proof lost minutes',
  },
  cyTrail: {
    name: 'A day, written down by others',
    about: 'Five companies and one secret',
    course: 'Cybersecurity and Privacy',
    numbers: 'secret phone lines',
  },
  cyEnvelope: {
    name: 'Who writes to whom',
    about: 'Find the one who holds it together, without opening a letter',
    course: 'Cybersecurity and Privacy',
    numbers: 'groups gone',
  },
  cyShops: {
    name: 'The same label on every page',
    about: 'One jar, many jars or none',
    course: 'Cybersecurity and Privacy',
    numbers: 'most sites visits jar',
  },
  cyFace: {
    name: 'How many people look like you?',
    about: 'Bits that add up to a name',
    course: 'Cybersecurity and Privacy',
    numbers: 'alike calm',
  },
  cyNames: {
    name: 'A list without names',
    about: 'Blur it until nobody’s alone',
    course: 'Cybersecurity and Privacy',
    numbers: 'small alone same',
  },
  cyAsk: {
    name: 'Two averages too many',
    about: 'Find a wage in answers that don’t contain it',
    course: 'Cybersecurity and Privacy',
    numbers: 'known asked',
  },
  cyDots: {
    name: 'Where the dots sleep',
    about: 'A week on a map, without a name',
    course: 'Cybersecurity and Privacy',
    numbers: 'homes night blur',
  },
  cyLess: {
    name: 'A shorter form',
    about: 'Three fields with a reason, and a date to forget them',
    course: 'Cybersecurity and Privacy',
    numbers: 'works fields loot',
  },
  cyCoin: {
    name: 'Ask a thousand people who may lie',
    about: 'The sum is right, and nobody confessed',
    course: 'Cybersecurity and Privacy',
    numbers: 'off sure asked',
  },
  cyNoise: {
    name: 'With Ben, without Ben',
    about: 'Blur a number until both look the same',
    course: 'Cybersecurity and Privacy',
    numbers: 'guess off asked',
  },
  cyPieces: {
    name: 'The code in pieces',
    about: 'Two stolen, two ill, and the safe still opens',
    course: 'Cybersecurity and Privacy',
    numbers: 'codes opens stolen ill',
  },
  cyCave: {
    name: 'The cave with two ways in',
    about: 'Convinced, without learning the code',
    course: 'Cybersecurity and Privacy',
    numbers: 'sure caught rounds',
  },
  cyRatchet: {
    name: 'The key that heals',
    about: 'How far a stolen key reaches',
    course: 'Cybersecurity and Privacy',
    numbers: 'read way at',
  },
  cyForget: {
    name: 'The hotel that forgets',
    about: 'Six wishes, and almost nothing to steal',
    course: 'Cybersecurity and Privacy',
    numbers: 'works loot',
  },
}
// One shape for all simulators: with a thousand of them, a type for each one was too much for the
// compiler. The sim() helper in src/read/model.ts still checks the settings against the name.
export type Sim = { touch: 'sim'; sim: SimName; set: object; task?: string; reach?: string }
