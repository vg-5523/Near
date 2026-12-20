/**
 * The room page's measures, in density-independent pixels, and how long its
 * movements take. It holds numbers only: its colours and type are in
 * `theme/tokens.ts`.
 */

/** The smallest space, between two bricks of one run, two bands and two tiles. */
export const JOINT = 3;

/** The page's side margin, and the space between two runs. */
export const BRICK_PAGE = {
  side: 12,
  wideSide: 18,
  runTop: 9,
  eventTop: 11,
  listPad: 12,
} as const;

/** A person's tile beside their messages, in the message box, in a row of voters and beside an event. */
export const TILE = { message: 44, box: 50, voter: 42, small: 22 } as const;

/** How much of a tile its figure fills. */
export const FIGURE_SHARE = 0.66;

/** A brick holding words. */
export const BRICK = {
  padX: 12,
  padY: 7,
  minHeight: 38,
  widest: 312,
  ownShare: "79%",
} as const;

/** A raised key: how far it stands up and goes down when pressed, and its least height. */
export const RAISED = {
  edge: 4,
  edgeLarge: 6,
  minHeight: 46,
  minHeightSmall: 38,
  minHeightLarge: 56,
  padX: 15,
  /** Overpass stands high in its line; this puts a word in the middle of its key. */
  wordTop: 3,
} as const;

/** The room's wall: bricks high, their size and gap, by the most members it is drawn so for. */
export const WALLS = [
  { most: 24, high: 3, brick: 12, gap: 2 },
  { most: 60, high: 5, brick: 6, gap: 2 },
  { most: Infinity, high: 10, brick: 3, gap: 1 },
] as const;

/** A voice note: its play key, and a wave of blocks, `high` of them at its loudest. */
export const VOICE = {
  playKey: 58,
  block: 4,
  blockGap: 1,
  high: 9,
  recordBlock: 8,
  recordBars: 34,
} as const;

/** The rows of voters on a poll: a figure's height, the space between two, and the most drawn. */
export const VOTERS = { size: 24, gap: 5, most: 11, mostInChat: 9 } as const;

/** One answer of a poll on the polls page. */
export const BAND = { minHeight: 88, padX: 18, padTop: 13 } as const;

/** The members page: the most members drawn as tall bricks, how many stand across, tall and low, and the text scale from which one fewer does, so that a name keeps its words whole. */
export const MEMBERS_WALL = {
  most: 30,
  across: 3,
  acrossMany: 2,
  largeText: 1.4,
} as const;

/** The grid of empty places on the page with no room, which is the reader's, and the widest page it fills. */
export const PLACES = {
  across: 5,
  rows: 4,
  rowsShort: 3,
  reader: 7,
  widest: 480,
} as const;

/** A page narrower than this, or shorter, takes the smaller form of its headline and grid. */
export const SMALL_PAGE = { width: 350, height: 700 } as const;

/** A headline longer than this many characters is an explanation, and is set smaller. */
export const LONG_HEADLINE = 60;

/** The most lines a message being written shows before it scrolls. */
export const DRAFT_LINES = 5;

/** The measures of `AskFields`, each named for what it is on. */
export const ASK_FIELDS = {
  questionPadTop: 22,
  questionPadBottom: 16,
  questionBorder: 2,
  answerPadRight: 6,
  answerMinHeight: 66,
  answerFieldPadTop: 6,
  moreGap: 12,
  moreMinHeight: 58,
  moreBorder: 2,
  moreWordPadTop: 3,
} as const;

/** The measures of `BlockWave`, each named for what it is on. */
export const BLOCK_WAVE = {
  faintOpacity: 0.28,
} as const;

/** The measures of `BrickKey`, each named for what it is on. */
export const RAISED_KEY = {
  faceGap: 9,
  countPadX: 7,
  countPadTop: 4,
} as const;

/** The measures of `BrickRoomPage`, each named for what it is on. */
export const ROOM_PAGE = {
  cornerWidth: 80,
} as const;

/** The measures of `Conversation`, each named for what it is on. */
export const CONVERSATION = {
  wavePadTop: 12,
  emptyPadTop: 14,
  emptyMaxWidth: 300,
} as const;

/** The measures of `EventRow`, each named for what it is on. */
export const EVENT_ROW = {
  rowGap: 9,
  rowPadBottom: 2,
  tilesGap: 2,
  wordsPadTop: 2,
  dotsGap: 4,
  dotWidth: 6,
  dotHeight: 6,
  bricksWidth: 26,
  bricksGap: 2,
  brickWidth: 12,
  brickHeight: 12,
} as const;

/** The measures of `FullPage`, each named for what it is on. */
export const FULL_PAGE = {
  headGap: 8,
  headPadY: 4,
  headPadRight: 6,
  titlePadTop: 5,
} as const;

/** The space round the one word shown while the app starts. */
export const STARTING = { pad: 22 } as const;

/** The measures of `LandingPage`, each named for what it is on. */
export const LANDING = {
  contentPadTop: 14,
  contentPadBottom: 14,
  markWidth: 42,
  markHeight: 42,
  markMarginLeft: 22,
  markMarginBottom: 18,
  markBrickWidth: 12,
  markBrickHeight: 12,
  headlinePadLeft: 22,
  headlinePadRight: 18,
  headlinePadBottom: 18,
  bandPadX: 22,
  bandPadTop: 14,
  bandPadBottom: 10,
  keyMarginTop: 24,
  keyMarginX: 14,
  keyWordPadLeft: 20,
  keyWordPadTop: 23,
  keyWordPadBottom: 15,
  keySignWidth: 70,
  keySignMargin: 6,
  nextPadX: 22,
  nextPadTop: 18,
} as const;

/** The measures of `MembersPage`, each named for what it is on. */
export const MEMBERS_PAGE = {
  contentPadBottom: 14,
  notePadBottom: 12,
  lowMinHeight: 46,
  awayBorder: 2,
  namePadLeft: 10,
  namePadRight: 8,
  namePadTop: 10,
  namePadBottom: 7,
  lowNamePadLeft: 9,
  lowNamePadRight: 6,
  lowNamePadTop: 5,
  lowNamePadBottom: 5,
  pickedBorder: 4,
  noteGap: 4,
} as const;

/** The measures of `MessageBox`, each named for what it is on. */
export const MESSAGE_BOX = {
  barGap: 8,
  barPadX: 12,
  barPadTop: 10,
  barPadBottom: 8,
  edgeBorder: 2,
  focusedBorder: 3,
} as const;

/** The measures of `MessageBrick`, each named for what it is on. */
export const MESSAGE_BRICK = {
  onItsWayOpacity: 0.62,
  failedBorder: 2,
  whyGap: 8,
  whyMaxWidth: 280,
  whyPadTop: 6,
  whyPadRight: 4,
  whyPadBottom: 7,
} as const;

/** The measures of `NamePage`, each named for what it is on. */
export const NAME_PAGE = {
  /** The squares of the name changes left, and the most drawn: past it the words stand alone. */
  change: 14,
  changeBorder: 2,
  changesMost: 8,
  changesGap: 5,
  changesPadBottom: 18,
  changesWordsPadLeft: 6,
  changesWordsPadTop: 3,
  contentPadTop: 8,
  wordsPadX: 16,
  wordsPadTop: 14,
  wordsPadBottom: 8,
  notePadTop: 18,
  keyPadX: 14,
  keyPadTop: 20,
  keyPadBottom: 18,
  requestPadBottom: 18,
  filterGap: 14,
  filterPadY: 16,
  filterWordsGap: 3,
  trackWidth: 60,
  trackHeight: 34,
  trackPad: 4,
  blockWidth: 26,
  blockHeight: 26,
  blockTravel: 26,
} as const;

/** The measures of `NearbyBand`: its little wall, the bricks of each band in it, and the space round its words. */
export const NEARBY_BAND = {
  gap: 14,
  padX: 22,
  padY: 14,
  wordsGap: 2,
  high: 4,
  brick: 11,
  brickGap: 3,
  brickBorder: 2,
  bricks: { few: 4, some: 12, lots: 24 },
} as const;

/** The measures of `PausedPage`, each named for what it is on. */
export const PAUSED = { keyPadX: 14, keyPadTop: 20 } as const;

/** The measures of `PauseBand`, each named for what it is on. */
export const PAUSE_BAND = {
  gap: 14,
  padY: 16,
  marginBottom: 3,
  wordsGap: 3,
  keysGap: 10,
} as const;

/** The measures of `PickedMemberBand`, each named for what it is on. */
export const PICKED_BAND = {
  padTop: 14,
  padBottom: 14,
  gap: 12,
  whoGap: 12,
  wordsGap: 2,
  wordsPadTop: 3,
} as const;

/** The measures of `ShoutBrick`, each named for what it is on. */
export const SHOUT_BRICK = {
  padX: 13,
  padTop: 8,
  padBottom: 9,
  gap: 2,
  labelGap: 7,
} as const;

/** The measures of `ShoutPage`, each named for what it is on. */
export const SHOUT_PAGE = {
  contentPadTop: 8,
  brickPadX: 8,
  brickPadTop: 8,
  fieldPad: 8,
  brickPadBottom: 12,
  brickGap: 10,
  fieldMinHeight: 140,
  /** The most characters written large; a longer shout is written as it will stand in the room. */
  fieldLargeMost: 56,
  wordsPadTop: 18,
  wordsGap: 10,
  keyPadX: 14,
  keyPadTop: 20,
  keyPadBottom: 18,
} as const;

/** The measures of `NoRoomPage`, each named for what it is on. */
export const NO_ROOM = {
  contentPadTop: 26,
  contentPadBottom: 16,
  wordsGap: 14,
  spaceMinHeight: 20,
  placeBorder: 2,
  keyPadX: 14,
  keyPadTop: 20,
} as const;

/** The measures of `Notices`, each named for what it is on. */
export const NOTICES = {
  waveKeyTop: 9,
  stripGap: 10,
  stripPadX: 14,
  stripPadTop: 10,
  stripPadBottom: 7,
  wordsGap: 3,
  aroundPadX: 12,
  aroundPadBottom: 10,
  cardGap: 12,
  cardPad: 12,
  cardPadRight: 4,
  cardWordsGap: 7,
  cardWordsPadRight: 8,
  closeHeight: 30,
} as const;

/** The measures of `PollBrick`, each named for what it is on. */
export const POLL_BRICK = {
  wordsPadTop: 8,
  wordsPadBottom: 6,
  votersPadTop: 6,
  footGap: 10,
  footPadRight: 12,
  footPadY: 9,
  footMinHeight: 46,
} as const;

/** The measures of `PollView`, each named for what it is on. */
export const POLL_VIEW = {
  questionPadTop: 10,
  questionPadBottom: 8,
  byGap: 9,
  byPadBottom: 14,
  byWordsPadTop: 2,
  bandGap: 6,
  answerGap: 12,
  votersMinHeight: 40,
  pastPadTop: 18,
  pastPadBottom: 4,
  pastQuestionPadBottom: 6,
  pastAnswerGap: 12,
  pastAnswerPadTop: 12,
  pastAnswerPadBottom: 8,
} as const;

/** The measures of `PollsPage`, each named for what it is on. */
export const POLLS_PAGE = {
  readyPadBottom: 10,
  readyGap: 10,
  readyKeysGap: 8,
  pollGap: 12,
  contentGap: 24,
  contentPadBottom: 4,
  askingPadTop: 8,
  notePadY: 16,
  noticePadTop: 10,
  noticePadBottom: 8,
  ownPadX: 14,
  footPadX: 14,
  footPadY: 12,
} as const;

/** The measures of `RecordBand`, each named for what it is on. */
export const RECORD_BAND = {
  bandGap: 12,
  bandPadX: 16,
  bandPadTop: 16,
  bandPadBottom: 12,
  timeGap: 10,
  /** Puts the words' baseline on the time's. */
  notePadBottom: 4,
  keysGap: 10,
} as const;

/** The measures of `RoomBar`, each named for what it is on. */
export const ROOM_BAR = {
  barGap: 10,
  barPadTop: 4,
  barPadBottom: 12,
  barPadX: 14,
  roomGap: 12,
  roomMinHeight: 50,
  awayBorder: 1.5,
  /** What the longest call sign and each key take across, at the usual text size. */
  nameWidth: 106,
  pollsWidth: 102,
  shoutWidth: 48,
} as const;

/** The measures of `VoiceBrick`, each named for what it is on. */
export const VOICE_BRICK = {
  brickMinHeight: 82,
  brickPadY: 11,
  brickPadX: 12,
  brickGap: 5,
  lineGap: 12,
  timeMinWidth: 40,
  timePadTop: 3,
} as const;

/** The measures of `Voters`, each named for what it is on. */
export const VOTERS_ROW = {
  readerGap: 6,
} as const;

/** The measures of `ReactionChips`, each named for what it is on. */
export const REACTION_CHIPS = {
  height: 28,
  padX: 8,
  gap: 5,
  emojiSize: 14,
  countPadTop: 2,
  /** How much past a chip a press on it still counts, above and below. */
  slop: 8,
} as const;

/** The measures of `ReactPage`, each named for what it is on. */
export const REACT_PAGE = {
  quoteMaxHeight: 118,
  quoteGap: 2,
  quoteGapBelow: 14,
  quickHeight: 56,
  quickSize: 28,
  searchPadX: 14,
  searchHeight: 50,
  searchPadTop: 3,
  searchGapBelow: 4,
  cell: 46,
  cellSize: 27,
  groupPadTop: 14,
  groupPadBottom: 4,
  side: 8,
  contentPadBottom: 24,
} as const;

/** The measures of `ReactionsPage`, each named for what it is on. */
export const REACTIONS_PAGE = {
  groupPadTop: 18,
  groupPadBottom: 8,
  groupGap: 10,
  groupSize: 30,
  personPadLeft: 12,
  personPadRight: 10,
  personPadY: 4,
  keyPadRight: 10,
  contentPadBottom: 24,
} as const;

/** The measures of `WaveRow`, each named for what it is on. */
export const WAVE_ROW = { gap: 10, sign: 25 } as const;

/** The measures of `LightBrick`, each named for what it is on. */
export const LIGHT_BRICK = {
  sign: 25,
  padX: 13,
  padTop: 8,
  padBottom: 7,
  gap: 2,
  underPadTop: 10,
  underPadBottom: 12,
  underGap: 11,
  keysGap: 8,
} as const;

/** The most characters of a name that is written in the largest face on the lit page. */
export const BRICK_LONG_NAME = 14;

/** The measures of `LitPage`, each named for what it is on. */
export const LIT_PAGE = {
  /** How wide a letter of the room's name is, as a share of its size, at most. */
  letterShare: 0.66,
  padX: 20,
  padTop: 24,
  padBottom: 18,
  nameGap: 12,
  footGap: 8,
  keysGap: 10,
  keysPadTop: 14,
} as const;
