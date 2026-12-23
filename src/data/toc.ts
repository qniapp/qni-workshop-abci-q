export interface WorkshopPage {
  slug: string
  sidebarTitle: string
  title: string
  sectionLabel: string
  timeRange: string
  duration: string
  lede: string
}

export interface WorkshopGroup {
  title: string
  pages: WorkshopPage[]
}

export const WORKSHOP_GROUPS: WorkshopGroup[] = [
  {
    title: 'はじめに',
    pages: [
      {
        slug: '',
        sidebarTitle: 'チュートリアルの進め方',
        title: '触って理解する NISQ（QAOA）と FTQC（誤り訂正）の 32 量子ビット実践',
        sectionLabel: 'はじめに',
        timeRange: '0:00 - 0:10',
        duration: '10分',
        lede: 'コードを書かずに量子回路の振る舞いを目で追い、4 量子ビットの直感を 32 量子ビットの ABCI-Q 計算へつなぐ 3 時間のチュートリアルです。',
      },
      {
        slug: 'ch1-debug',
        sidebarTitle: '第 1 章: 表示ブロックでデバッグする',
        title: '第 1 章: 表示ブロックでデバッグする',
        sectionLabel: 'はじめに',
        timeRange: '0:10 - 0:25',
        duration: '15分',
        lede: 'Python で状態ベクトルを print する代わりに、回路の途中にブロッホ球表示ブロックや振幅表示ブロックを置いて動きを観察します。',
      },
    ],
  },
  {
    title: '第 1 部: NISQ（QAOA）',
    pages: [
      {
        slug: 'ch2-maxcut',
        sidebarTitle: '第 2 章 2.1: Max-Cut 問題とは？',
        title: '第 2 章 2.1: Max-Cut 問題とは？',
        sectionLabel: '第 1 部: NISQ（QAOA）',
        timeRange: '0:25 - 0:40',
        duration: '15分',
        lede: '量子回路を組む前に、QAOA が解く代表問題「Max-Cut（最大カット）」のルール、難しさ、スコアの計算方法を視覚的に押さえます。',
      },
      {
        slug: 'ch2-qaoa-overview',
        sidebarTitle: '第 2 章 2.2: QAOA とは何か（概要と直感）',
        title: '第 2 章 2.2: QAOA とは何か（概要と直感）',
        sectionLabel: '第 1 部: NISQ（QAOA）',
        timeRange: '0:40 - 0:55',
        duration: '15分',
        lede: '具体的なゲート列に入る前に、QAOA が「位相への刻印」と「波の干渉」で良い答えの確率を押し上げる全体像を掴みます。',
      },
      {
        slug: 'ch2-qaoa',
        sidebarTitle: '第 2 章 2.3: 4 qubit QAOA を回路で動かす',
        title: '第 2 章 2.3: 4 qubit QAOA を回路で動かす',
        sectionLabel: '第 1 部: NISQ（QAOA）',
        timeRange: '0:55 - 1:10',
        duration: '15分',
        lede: '頂点 2 個の最も単純なグラフから 1 ゲートずつ組み立て、本物の Qni WebGPU 回路で 4 頂点リングの Max-Cut の近似解を求めます。',
      },
      {
        slug: 'ch3-qaoa-32',
        sidebarTitle: '第 3 章: 32 qubit へのパラメータ転移',
        title: '第 3 章: 32 qubit へのパラメータ転移',
        sectionLabel: '第 1 部: NISQ（QAOA）',
        timeRange: '1:10 - 1:30',
        duration: '20分',
        lede: '4 量子ビットで見つけた最適角度を 16 量子ビット・32 量子ビット回路へそのまま持ち込み、ABCI-Q の GPU モードで確かめます。',
      },
    ],
  },
  {
    title: '第 2 部: FTQC（誤り訂正）',
    pages: [
      {
        slug: 'ch4-bitflip',
        sidebarTitle: '第 4 章 4.1: ビット反転誤り訂正の基礎',
        title: '第 4 章 4.1: ビット反転誤り訂正の基礎',
        sectionLabel: '第 2 部: FTQC（誤り訂正）',
        timeRange: '1:45 - 2:00',
        duration: '15分',
        lede: 'クローン禁止定理を破らずに 1 量子ビットを 3 本へ符号化し、次の節の非破壊シンドローム測定へつなぎます。',
      },
      {
        slug: 'ch4-qec',
        sidebarTitle: '第 4 章 4.2: 非破壊シンドローム測定と訂正',
        title: '第 4 章 4.2: 非破壊シンドローム測定と訂正',
        sectionLabel: '第 2 部: FTQC（誤り訂正）',
        timeRange: '2:00 - 2:25',
        duration: '25分',
        lede: 'データを復号せず補助ビット 2 本へパリティだけを写し取り、高々 1 ビットの反転エラーを自動で元の状態へ戻す回路を動かします。',
      },
      {
        slug: 'ch5-ghz-32',
        sidebarTitle: '第 5 章: 大規模もつれとノイズ伝播',
        title: '第 5 章: 大規模もつれとノイズ伝播',
        sectionLabel: '第 2 部: FTQC（誤り訂正）',
        timeRange: '2:25 - 3:00',
        duration: '35分',
        lede: '8〜32 量子ビットの GHZ 状態を作り、1 ビットの位相エラーが逆回路の適用後に離れた q0 へ集約する現象を観察します。',
      },
    ],
  },
]

export const ALL_PAGES: WorkshopPage[] = WORKSHOP_GROUPS.flatMap(g => g.pages)

export function pageHref(slug: string, base: string): string {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  return slug ? `${normalizedBase}${slug}/` : normalizedBase
}

export function getPageBySlug(slug: string): WorkshopPage {
  const found = ALL_PAGES.find(p => p.slug === slug)
  if (!found) throw new Error(`Unknown workshop slug: ${slug}`)
  return found
}

export function getPrevNext(slug: string): { prev?: WorkshopPage; next?: WorkshopPage } {
  const idx = ALL_PAGES.findIndex(p => p.slug === slug)
  if (idx < 0) return {}
  return {
    prev: idx > 0 ? ALL_PAGES[idx - 1] : undefined,
    next: idx < ALL_PAGES.length - 1 ? ALL_PAGES[idx + 1] : undefined,
  }
}
