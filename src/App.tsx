import React, { useMemo, useState } from "react";

type Flight = {
  id: number;
  from: string;
  to: string;
  route: string;
  price: number;
  original: number;
  airline: string;
  type: "直飞" | "转机";
  duration: string;
  departDate: string;
  tag: string;
  trend: string;
  lowPriceScore: number;
  scarcityScore: number;
  comfortScore: number;
  recommendScore: number;
  whyCheap: string;
  tradeoff: string;
  bestFor: string;
  history: number[];
  alternatives: {
    title: string;
    price: number;
    desc: string;
  }[];
};

type TabKey = "discover" | "subscriptions" | "profile";

const mockFlights: Flight[] = [
  {
    id: 1,
    from: "北京",
    to: "东京",
    route: "北京 → 东京",
    price: 899,
    original: 2999,
    airline: "全日空",
    type: "直飞",
    duration: "3h 20m",
    departDate: "2026-05-02",
    tag: "🔥 限时",
    trend: "建议尽快购买，价格低于近 7 日均价 32%",
    lowPriceScore: 95,
    scarcityScore: 78,
    comfortScore: 88,
    recommendScore: 92,
    whyCheap:
      "该价格低于近 30 天均价，且出发日期位于节后回落窗口，因此出现明显捡漏机会。",
    tradeoff: "价格很强，但返程时间段较早，适合时间灵活用户。",
    bestFor: "预算优先、希望短途出境游的用户",
    history: [1499, 1399, 1299, 1199, 1099, 999, 899],
    alternatives: [
      { title: "前后一天更低价", price: 799, desc: "改到 5 月 3 日出发可再省 100 元" },
      { title: "邻近机场方案", price: 860, desc: "天津出发，通勤时间略高但票价更稳" },
      { title: "更舒适选择", price: 1199, desc: "晚间出发时段更友好" },
    ],
  },
  {
    id: 2,
    from: "上海",
    to: "巴黎",
    route: "上海 → 巴黎",
    price: 1999,
    original: 4599,
    airline: "法航",
    type: "转机",
    duration: "15h 10m",
    departDate: "2026-05-06",
    tag: "💎 超低价",
    trend: "未来 3 天上涨概率较高，适合尽快决策",
    lowPriceScore: 97,
    scarcityScore: 84,
    comfortScore: 55,
    recommendScore: 87,
    whyCheap: "淡季叠加转机组合带来异常低价，明显低于同航线市场价格带。",
    tradeoff: "转机时间较长，舒适度一般，但对价格敏感用户非常有吸引力。",
    bestFor: "长线低预算出行、可接受转机的用户",
    history: [3299, 3199, 2899, 2599, 2399, 2199, 1999],
    alternatives: [
      { title: "邻近城市出发", price: 1799, desc: "杭州出发更便宜，但增加陆路成本" },
      { title: "直飞升级版", price: 2799, desc: "贵 800 元但飞行体验显著更好" },
      { title: "前后一天方案", price: 1899, desc: "改到 5 月 7 日出发可略降" },
    ],
  },
  {
    id: 3,
    from: "广州",
    to: "曼谷",
    route: "广州 → 曼谷",
    price: 499,
    original: 1299,
    airline: "亚航",
    type: "直飞",
    duration: "2h 45m",
    departDate: "2026-05-01",
    tag: "⚡ 即将涨价",
    trend: "库存紧张，价格位于近期低位，建议立即购买",
    lowPriceScore: 94,
    scarcityScore: 91,
    comfortScore: 80,
    recommendScore: 93,
    whyCheap: "航司限时促销叠加非黄金时段，形成短期低价窗口。",
    tradeoff: "时间段略早，但整体仍是高性价比直飞票。",
    bestFor: "周末说走就走、东南亚休闲游用户",
    history: [899, 799, 759, 699, 650, 560, 499],
    alternatives: [
      { title: "更晚出发时段", price: 699, desc: "贵 200 元但更适合上班族" },
      { title: "相似路线推荐", price: 520, desc: "河内价格接近，预算友好" },
      { title: "酒店更省方案", price: 599, desc: "清迈综合总预算更低" },
    ],
  },
  {
    id: 4,
    from: "深圳",
    to: "首尔",
    route: "深圳 → 首尔",
    price: 799,
    original: 1899,
    airline: "韩亚航空",
    type: "直飞",
    duration: "4h 05m",
    departDate: "2026-05-03",
    tag: "🔥 热门",
    trend: "近期价格稳定，可短期观望，但爆发上涨风险存在",
    lowPriceScore: 86,
    scarcityScore: 70,
    comfortScore: 85,
    recommendScore: 84,
    whyCheap: "价格已低于大盘均价，但尚未到绝对底部。",
    tradeoff: "不是最低点，胜在直飞和时段平衡。",
    bestFor: "兼顾价格与舒适度的用户",
    history: [1199, 1099, 1050, 980, 950, 860, 799],
    alternatives: [
      { title: "大阪替代目的地", price: 780, desc: "同类短途出境，价格相近" },
      { title: "香港出发", price: 699, desc: "票价更低，但跨城出发成本增加" },
      { title: "更舒适返程", price: 999, desc: "午后返程体验更好" },
    ],
  },
  {
    id: 5,
    from: "杭州",
    to: "新加坡",
    route: "杭州 → 新加坡",
    price: 999,
    original: 2399,
    airline: "酷航",
    type: "直飞",
    duration: "5h 10m",
    departDate: "2026-05-04",
    tag: "💡 性价比高",
    trend: "价格稳定在低位区间，可买可订阅",
    lowPriceScore: 82,
    scarcityScore: 60,
    comfortScore: 83,
    recommendScore: 81,
    whyCheap: "非旺季直飞价格回落，且市场竞争激烈。",
    tradeoff: "价格不错，但没有明显限时稀缺性。",
    bestFor: "家庭旅行和休闲用户",
    history: [1399, 1350, 1299, 1199, 1150, 1099, 999],
    alternatives: [
      { title: "预算更低目的地", price: 599, desc: "吉隆坡总成本可能更低" },
      { title: "多住一晚更划算", price: 1049, desc: "酒店均价更低，适合拉长行程" },
      { title: "上海出发对比", price: 950, desc: "价格接近，班次更多" },
    ],
  },
  {
    id: 6,
    from: "成都",
    to: "大阪",
    route: "成都 → 大阪",
    price: 1180,
    original: 2680,
    airline: "春秋航空",
    type: "转机",
    duration: "6h 50m",
    departDate: "2026-05-08",
    tag: "🎯 捡漏价",
    trend: "短期价格波动较大，适合先设提醒",
    lowPriceScore: 88,
    scarcityScore: 73,
    comfortScore: 62,
    recommendScore: 79,
    whyCheap: "中转拼接航线带来价格优势，常见于临近出发期。",
    tradeoff: "中转影响体验，但折扣力度足够明显。",
    bestFor: "日韩游预算党",
    history: [1880, 1780, 1680, 1550, 1420, 1280, 1180],
    alternatives: [
      { title: "直飞升级版", price: 1699, desc: "贵一些，但节省中转等待时间" },
      { title: "首尔替代", price: 899, desc: "相似旅行感受，价格更友好" },
      { title: "次周出发", price: 1099, desc: "继续下探概率较高" },
    ],
  },
];

const cheapDestinations = [
  { city: "曼谷", price: 499, desc: "东南亚热门城市，机酒总预算低" },
  { city: "河内", price: 520, desc: "适合 3 天周末出境游" },
  { city: "吉隆坡", price: 599, desc: "签证便利，消费友好" },
  { city: "首尔", price: 799, desc: "适合购物与城市休闲" },
  { city: "东京", price: 899, desc: "热门目的地里较低价位" },
];

const insights = [
  "过去 24 小时日韩短途航线价格回落明显",
  "东南亚方向本周新增 12 条低于历史均价 25% 的航班",
  "五一后第一周是低价窗口，适合错峰出行用户",
];

function ScoreBar({ label, score }: { label: string; score: number }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={styles.scoreHead}>
        <span>{label}</span>
        <span>{score}</span>
      </div>
      <div style={styles.scoreTrack}>
        <div style={{ ...styles.scoreFill, width: `${score}%` }} />
      </div>
    </div>
  );
}

function TrendBars({ values }: { values: number[] }) {
  const max = Math.max(...values);
  return (
    <div style={styles.trendBars}>
      {values.map((value, index) => (
        <div key={index} style={styles.trendBarWrap}>
          <div
            style={{
              ...styles.trendBar,
              height: `${(value / max) * 100}%`,
            }}
          />
          <div style={styles.trendBarLabel}>D{index + 1}</div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("discover");
  const [query, setQuery] = useState("");
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(
    mockFlights[0]
  );
  const [showCheapList, setShowCheapList] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [subscriptions, setSubscriptions] = useState<string[]>([]);
  const [profilePriority, setProfilePriority] = useState("价格优先");

  const filteredFlights = useMemo(() => {
    const keyword = query.trim();
    if (!keyword) return mockFlights;
    return mockFlights.filter((flight) =>
      [
        flight.route,
        flight.from,
        flight.to,
        flight.airline,
        flight.tag,
        flight.bestFor,
      ]
        .join(" ")
        .includes(keyword)
    );
  }, [query]);

  const handleAiRecommend = () => {
    setAiResult(
      "AI 推荐：如果你希望兼顾便宜和成行效率，优先关注广州→曼谷、北京→东京和深圳→首尔。这三条航线都处于近期价格低位，其中曼谷路线具备最强即时购买价值。"
    );
  };

  const toggleSubscription = (route: string) => {
    setSubscriptions((prev) =>
      prev.includes(route)
        ? prev.filter((item) => item !== route)
        : [...prev, route]
    );
  };

  const renderDiscover = () => (
    <>
      <header style={styles.hero}>
        <div>
          <div style={styles.badge}>AI Flight Deals Platform</div>
          <h1 style={styles.title}>特价机票发现平台</h1>
          <p style={styles.subtitle}>
            不只是找航班，而是帮用户发现低价机会、理解便宜原因、快速做出购买决策。
          </p>
        </div>
        <div style={styles.heroPanel}>
          <div style={styles.heroStat}>
            <span style={styles.heroStatNum}>256+</span>
            <span>今日可追踪特价</span>
          </div>
          <div style={styles.heroStat}>
            <span style={styles.heroStatNum}>32%</span>
            <span>平均低于常规价格</span>
          </div>
          <div style={styles.heroStat}>
            <span style={styles.heroStatNum}>18m</span>
            <span>平均决策时间缩短</span>
          </div>
        </div>
      </header>

      <section style={styles.searchCard}>
        <div style={styles.searchRow}>
          <input
            style={styles.input}
            placeholder="输入出发地、目的地、预算诉求，例如：上海 / 东京 / 周末便宜"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button style={styles.primaryButton}>搜索特价</button>
        </div>

        <div style={styles.actionRow}>
          <button style={styles.secondaryButton} onClick={handleAiRecommend}>
            🤖 AI 生成推荐
          </button>
          <button
            style={styles.secondaryButton}
            onClick={() => setShowCheapList(!showCheapList)}
          >
            💸 去哪最便宜
          </button>
        </div>

        {aiResult ? <div style={styles.aiBox}>{aiResult}</div> : null}

        <div style={styles.insightGrid}>
          {insights.map((item) => (
            <div key={item} style={styles.insightCard}>
              {item}
            </div>
          ))}
        </div>

        {showCheapList ? (
          <div style={styles.cheapBox}>
            <div style={styles.sectionTitle}>预算导向目的地推荐</div>
            <div style={styles.cheapGrid}>
              {cheapDestinations.map((item) => (
                <div key={item.city} style={styles.cheapCard}>
                  <div style={styles.cheapCity}>{item.city}</div>
                  <div style={styles.cheapPrice}>¥{item.price} 起</div>
                  <div style={styles.cheapDesc}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section style={styles.mainGrid}>
        <div>
          <div style={styles.sectionTitle}>今日精选特价机票</div>
          <div style={styles.flightList}>
            {filteredFlights.map((flight) => {
              const subscribed = subscriptions.includes(flight.route);
              return (
                <div key={flight.id} style={styles.card}>
                  <div style={styles.cardTop}>
                    <div style={styles.tag}>{flight.tag}</div>
                    <div style={styles.typePill}>{flight.type}</div>
                  </div>

                  <h2 style={styles.route}>{flight.route}</h2>

                  <div style={styles.meta}>
                    <span>{flight.airline}</span>
                    <span>·</span>
                    <span>{flight.duration}</span>
                    <span>·</span>
                    <span>{flight.departDate}</span>
                  </div>

                  <div style={styles.priceRow}>
                    <span style={styles.price}>¥{flight.price}</span>
                    <span style={styles.original}>¥{flight.original}</span>
                  </div>

                  <div style={styles.recommendBadge}>
                    综合推荐 {flight.recommendScore} 分
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <ScoreBar label="低价指数" score={flight.lowPriceScore} />
                    <ScoreBar label="稀缺指数" score={flight.scarcityScore} />
                    <ScoreBar label="舒适指数" score={flight.comfortScore} />
                  </div>

                  <div style={styles.miniAi}>{flight.trend}</div>

                  <div style={styles.buttonRow}>
                    <button
                      style={styles.primarySmallButton}
                      onClick={() => setSelectedFlight(flight)}
                    >
                      查看详情
                    </button>
                    <button
                      style={
                        subscribed
                          ? styles.subscribedButton
                          : styles.outlineSmallButton
                      }
                      onClick={() => toggleSubscription(flight.route)}
                    >
                      {subscribed ? "已订阅" : "订阅提醒"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div style={styles.sectionTitle}>决策辅助面板</div>
          {selectedFlight ? (
            <section style={styles.detailCard}>
              <div style={styles.detailTitle}>{selectedFlight.route}</div>
              <div style={styles.detailSub}>
                AI 正在帮你解释这张票为什么值得关注
              </div>

              <div style={styles.detailGrid}>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>当前价格</div>
                  <div style={styles.detailValue}>¥{selectedFlight.price}</div>
                </div>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>市场原价</div>
                  <div style={styles.detailValue}>¥{selectedFlight.original}</div>
                </div>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>综合推荐</div>
                  <div style={styles.detailValue}>
                    {selectedFlight.recommendScore} 分
                  </div>
                </div>
                <div style={styles.detailItem}>
                  <div style={styles.detailLabel}>最适合人群</div>
                  <div style={styles.detailValueSmall}>
                    {selectedFlight.bestFor}
                  </div>
                </div>
              </div>

              <div style={styles.panelBox}>
                <div style={styles.panelTitle}>AI 解读</div>
                <div style={styles.panelText}>
                  <strong>为什么便宜：</strong>
                  {selectedFlight.whyCheap}
                </div>
                <div style={styles.panelText}>
                  <strong>代价是什么：</strong>
                  {selectedFlight.tradeoff}
                </div>
                <div style={styles.panelText}>
                  <strong>决策建议：</strong>
                  {selectedFlight.trend}
                </div>
              </div>

              <div style={styles.panelBox}>
                <div style={styles.panelTitle}>价格趋势</div>
                <TrendBars values={selectedFlight.history} />
                <div style={styles.panelText}>
                  当前价格处于最近 7 个观察点的最低位附近。
                </div>
              </div>

              <div style={styles.panelBox}>
                <div style={styles.panelTitle}>更划算的替代选择</div>
                <div style={styles.altList}>
                  {selectedFlight.alternatives.map((item) => (
                    <div key={item.title} style={styles.altCard}>
                      <div style={styles.altTitle}>{item.title}</div>
                      <div style={styles.altPrice}>¥{item.price}</div>
                      <div style={styles.altDesc}>{item.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : (
            <div style={styles.emptyBox}>点击左侧航班查看详情。</div>
          )}
        </div>
      </section>
    </>
  );

  const renderSubscriptions = () => (
    <div>
      <div style={styles.sectionTitle}>我的价格提醒</div>
      <div style={styles.subPageGrid}>
        <section style={styles.detailCard}>
          <div style={styles.panelTitle}>已订阅航线</div>
          {subscriptions.length ? (
            subscriptions.map((item) => (
              <div key={item} style={styles.subscriptionItem}>
                <div>
                  <div style={styles.altTitle}>{item}</div>
                  <div style={styles.altDesc}>
                    触发条件：降价 / 即将上涨 / 相似路线提醒
                  </div>
                </div>
                <button
                  style={styles.outlineSmallButton}
                  onClick={() => toggleSubscription(item)}
                >
                  取消
                </button>
              </div>
            ))
          ) : (
            <div style={styles.emptyBox}>
              你还没有订阅任何航线，可在发现页点击“订阅提醒”。
            </div>
          )}
        </section>

        <section style={styles.detailCard}>
          <div style={styles.panelTitle}>最近提醒动态</div>
          <div style={styles.timelineItem}>
            北京 → 东京：过去 24 小时降价 120 元
          </div>
          <div style={styles.timelineItem}>
            广州 → 曼谷：库存紧张，上涨风险较高
          </div>
          <div style={styles.timelineItem}>
            上海 → 巴黎：相似路线杭州出发出现更低替代方案
          </div>
        </section>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div>
      <div style={styles.sectionTitle}>我的出行偏好</div>
      <div style={styles.subPageGrid}>
        <section style={styles.detailCard}>
          <div style={styles.panelTitle}>偏好设置</div>
          <div style={styles.prefRow}>
            <span>决策优先级</span>
            <select
              value={profilePriority}
              onChange={(e) => setProfilePriority(e.target.value)}
              style={styles.select}
            >
              <option>价格优先</option>
              <option>舒适度优先</option>
              <option>时间优先</option>
              <option>综合平衡</option>
            </select>
          </div>
          <div style={styles.prefTagRow}>
            <span style={styles.prefTag}>直飞优先</span>
            <span style={styles.prefTag}>红眼可接受</span>
            <span style={styles.prefTag}>周末短途偏好</span>
            <span style={styles.prefTag}>日韩东南亚优先</span>
          </div>
        </section>

        <section style={styles.detailCard}>
          <div style={styles.panelTitle}>个性化推荐说明</div>
          <div style={styles.panelText}>
            当前画像：<strong>{profilePriority}</strong>
            。系统会优先展示与你偏好匹配的低价机会，并在提醒中强化替代方案和时机建议。
          </div>
          <div style={styles.panelText}>
            示例：若你设置“舒适度优先”，同样低价时系统会提高直飞航班权重。
          </div>
        </section>
      </div>
    </div>
  );

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <nav style={styles.navbar}>
          <div style={styles.navBrand}>✈️ Flight Deals Finder</div>
          <div style={styles.navTabs}>
            <button
              style={activeTab === "discover" ? styles.activeTab : styles.tab}
              onClick={() => setActiveTab("discover")}
            >
              发现
            </button>
            <button
              style={
                activeTab === "subscriptions" ? styles.activeTab : styles.tab
              }
              onClick={() => setActiveTab("subscriptions")}
            >
              订阅中心
            </button>
            <button
              style={activeTab === "profile" ? styles.activeTab : styles.tab}
              onClick={() => setActiveTab("profile")}
            >
              我的偏好
            </button>
          </div>
        </nav>

        {activeTab === "discover" && renderDiscover()}
        {activeTab === "subscriptions" && renderSubscriptions()}
        {activeTab === "profile" && renderProfile()}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(180deg, #eef4ff 0%, #f7f9fc 35%, #f5f7fb 100%)",
    padding: "24px 16px 48px",
    boxSizing: "border-box",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif',
    color: "#111827",
  },
  container: {
    maxWidth: "1240px",
    margin: "0 auto",
  },
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 24,
  },
  navBrand: {
    fontSize: 22,
    fontWeight: 800,
  },
  navTabs: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },
  tab: {
    height: 40,
    padding: "0 16px",
    borderRadius: 999,
    border: "1px solid #dbe3f0",
    background: "#fff",
    cursor: "pointer",
    fontWeight: 600,
  },
  activeTab: {
    height: 40,
    padding: "0 16px",
    borderRadius: 999,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 700,
  },
  hero: {
    display: "flex",
    justifyContent: "space-between",
    gap: 24,
    alignItems: "stretch",
    flexWrap: "wrap",
    marginBottom: 24,
  },
  badge: {
    display: "inline-block",
    background: "#dbeafe",
    color: "#1d4ed8",
    padding: "6px 12px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 12,
  },
  title: {
    fontSize: 42,
    lineHeight: 1.15,
    margin: "0 0 10px 0",
    fontWeight: 800,
  },
  subtitle: {
    margin: 0,
    color: "#4b5563",
    fontSize: 16,
    maxWidth: 720,
    lineHeight: 1.7,
  },
  heroPanel: {
    minWidth: 320,
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 12,
    flex: 1,
  },
  heroStat: {
    background: "#ffffff",
    borderRadius: 20,
    padding: 18,
    boxShadow: "0 10px 30px rgba(30, 41, 59, 0.08)",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    color: "#4b5563",
    fontSize: 14,
  },
  heroStatNum: {
    fontSize: 28,
    color: "#111827",
    fontWeight: 800,
  },
  searchCard: {
    background: "#ffffff",
    borderRadius: 24,
    padding: 20,
    boxShadow: "0 10px 30px rgba(30, 41, 59, 0.08)",
    marginBottom: 24,
  },
  searchRow: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 14,
  },
  actionRow: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 16,
  },
  input: {
    flex: 1,
    minWidth: 260,
    height: 48,
    borderRadius: 14,
    border: "1px solid #d1d5db",
    padding: "0 14px",
    fontSize: 15,
    outline: "none",
    boxSizing: "border-box",
  },
  primaryButton: {
    height: 48,
    padding: "0 18px",
    borderRadius: 14,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryButton: {
    height: 42,
    padding: "0 16px",
    borderRadius: 12,
    border: "1px solid #dbe3f0",
    background: "#f8fafc",
    color: "#111827",
    fontSize: 14,
    cursor: "pointer",
    fontWeight: 600,
  },
  aiBox: {
    marginTop: 8,
    padding: "14px 16px",
    borderRadius: 16,
    background: "#eff6ff",
    color: "#1e3a8a",
    lineHeight: 1.7,
    fontSize: 14,
  },
  insightGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 12,
    marginTop: 16,
  },
  insightCard: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 14,
    fontSize: 14,
    lineHeight: 1.6,
  },
  cheapBox: {
    marginTop: 18,
    paddingTop: 6,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 800,
    marginBottom: 14,
  },
  cheapGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 14,
  },
  cheapCard: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    padding: 16,
  },
  cheapCity: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 8,
  },
  cheapPrice: {
    fontSize: 24,
    fontWeight: 800,
    color: "#dc2626",
    marginBottom: 6,
  },
  cheapDesc: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.6,
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "1.15fr 0.85fr",
    gap: 20,
    alignItems: "start",
  },
  flightList: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
  },
  card: {
    background: "#ffffff",
    borderRadius: 22,
    padding: 18,
    boxShadow: "0 10px 30px rgba(30, 41, 59, 0.08)",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  tag: {
    background: "#fff7ed",
    color: "#c2410c",
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    fontWeight: 700,
  },
  typePill: {
    background: "#eef2ff",
    color: "#4338ca",
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    fontWeight: 700,
  },
  route: {
    margin: "0 0 10px 0",
    fontSize: 24,
    fontWeight: 800,
  },
  meta: {
    display: "flex",
    gap: 8,
    color: "#6b7280",
    fontSize: 14,
    marginBottom: 14,
    flexWrap: "wrap",
  },
  priceRow: {
    display: "flex",
    alignItems: "baseline",
    gap: 10,
    marginBottom: 10,
  },
  price: {
    fontSize: 32,
    fontWeight: 800,
    color: "#dc2626",
  },
  original: {
    fontSize: 15,
    color: "#9ca3af",
    textDecoration: "line-through",
  },
  recommendBadge: {
    display: "inline-block",
    background: "#ecfeff",
    color: "#0f766e",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 12,
  },
  scoreHead: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 13,
    color: "#374151",
    marginBottom: 6,
  },
  scoreTrack: {
    height: 8,
    background: "#e5e7eb",
    borderRadius: 999,
    overflow: "hidden",
  },
  scoreFill: {
    height: "100%",
    background: "linear-gradient(90deg, #60a5fa, #2563eb)",
    borderRadius: 999,
  },
  miniAi: {
    background: "#f8fafc",
    borderRadius: 14,
    padding: 12,
    fontSize: 13,
    color: "#334155",
    lineHeight: 1.6,
    marginBottom: 14,
  },
  buttonRow: {
    display: "flex",
    gap: 10,
  },
  primarySmallButton: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
  outlineSmallButton: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    border: "1px solid #cbd5e1",
    background: "#fff",
    color: "#111827",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
  subscribedButton: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    border: "none",
    background: "#dcfce7",
    color: "#166534",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
  detailCard: {
    background: "#ffffff",
    borderRadius: 24,
    padding: 22,
    boxShadow: "0 10px 30px rgba(30, 41, 59, 0.08)",
  },
  detailTitle: {
    fontSize: 28,
    fontWeight: 800,
    marginBottom: 8,
  },
  detailSub: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 16,
    lineHeight: 1.6,
  },
  detailGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 14,
    marginBottom: 18,
  },
  detailItem: {
    background: "#f8fafc",
    borderRadius: 18,
    padding: 16,
  },
  detailLabel: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 8,
  },
  detailValue: {
    fontSize: 22,
    fontWeight: 800,
    color: "#111827",
  },
  detailValueSmall: {
    fontSize: 16,
    fontWeight: 700,
    color: "#111827",
    lineHeight: 1.5,
  },
  panelBox: {
    background: "#f8fafc",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: 800,
    marginBottom: 12,
  },
  panelText: {
    fontSize: 14,
    color: "#334155",
    lineHeight: 1.8,
    marginBottom: 8,
  },
  trendBars: {
    display: "flex",
    gap: 10,
    alignItems: "end",
    height: 140,
    marginBottom: 10,
    paddingTop: 8,
  },
  trendBarWrap: {
    flex: 1,
    textAlign: "center",
  },
  trendBar: {
    width: "100%",
    borderRadius: "10px 10px 0 0",
    background: "linear-gradient(180deg, #93c5fd, #2563eb)",
    minHeight: 18,
  },
  trendBarLabel: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 6,
  },
  altList: {
    display: "grid",
    gap: 10,
  },
  altCard: {
    background: "#fff",
    borderRadius: 14,
    padding: 14,
    border: "1px solid #e5e7eb",
  },
  altTitle: {
    fontSize: 15,
    fontWeight: 700,
    marginBottom: 6,
  },
  altPrice: {
    fontSize: 20,
    fontWeight: 800,
    color: "#2563eb",
    marginBottom: 4,
  },
  altDesc: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.6,
  },
  subPageGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 20,
  },
  subscriptionItem: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
    padding: "14px 0",
    borderBottom: "1px solid #e5e7eb",
  },
  timelineItem: {
    background: "#f8fafc",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    fontSize: 14,
    lineHeight: 1.7,
  },
  prefRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    marginBottom: 18,
    flexWrap: "wrap",
  },
  select: {
    height: 42,
    borderRadius: 12,
    border: "1px solid #d1d5db",
    padding: "0 12px",
    fontSize: 14,
    minWidth: 180,
  },
  prefTagRow: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },
  prefTag: {
    background: "#eef2ff",
    color: "#3730a3",
    padding: "8px 12px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 700,
  },
  emptyBox: {
    background: "#fff",
    borderRadius: 18,
    padding: 16,
    color: "#6b7280",
  },
};