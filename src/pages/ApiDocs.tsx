interface ApiDocsProps {
  onNavigate: (view: string) => void
}

export default function ApiDocs({ onNavigate }: ApiDocsProps) {
  const scrapers = [
    { name: 'RSS 订阅源', desc: '通过RSS源自动拉取文章，支持Atom/RSS 2.0', endpoint: 'POST /api/v1/ingest/rss', status: '已启用', statusColor: 'bg-green-100 text-green-700' },
    { name: '网页爬虫', desc: '提交URL，后端自动提取标题、正文、作者等元数据', endpoint: 'POST /api/v1/ingest/scrape', status: '已启用', statusColor: 'bg-green-100 text-green-700' },
    { name: '微信公众号', desc: '对接微信公众号API，自动同步发布的文章', endpoint: 'POST /api/v1/ingest/wechat', status: '未配置', statusColor: 'bg-amber-100 text-amber-700' },
    { name: '自定义 Webhook', desc: '第三方系统通过Webhook推送文章数据', endpoint: 'POST /api/v1/ingest/webhook', status: '已启用', statusColor: 'bg-green-100 text-green-700' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium">数据接口</h2>
          <p className="text-sm text-neutral-500 mt-1">配置外部数据源，自动导入文章到编辑部系统</p>
        </div>
        <button onClick={() => onNavigate('articles')} className="text-sm text-neutral-500 hover:text-neutral-700">← 返回稿件</button>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5 space-y-3">
        <div className="font-medium text-sm">认证密钥</div>
        <div className="flex gap-2">
          <code className="flex-1 min-w-0 bg-neutral-100 rounded px-3 py-2 text-sm font-mono truncate">pk_live_demo_a8f3e2d1c4b5••••••••</code>
          <button className="border border-neutral-300 rounded px-3 py-2 text-sm hover:bg-neutral-50 shrink-0">复制</button>
        </div>
        <p className="text-xs text-neutral-400">所有API请求需在Header中携带 <code className="bg-neutral-100 px-1 rounded">Authorization: Bearer {'<API_KEY>'}</code></p>
      </div>

      <div className="space-y-3">
        {scrapers.map((s, i) => (
          <div key={i} className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{s.name}</span>
                  <span className={`px-1.5 py-0.5 rounded text-xs ${s.statusColor}`}>{s.status}</span>
                </div>
                <p className="text-sm text-neutral-500 mt-1">{s.desc}</p>
              </div>
              <code className="text-xs bg-neutral-100 px-2 py-1 rounded font-mono whitespace-nowrap shrink-0">{s.endpoint}</code>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5 space-y-3">
        <div className="font-medium text-sm">请求格式示例</div>
        <pre className="bg-neutral-900 text-neutral-100 rounded-lg p-4 text-xs sm:text-sm overflow-x-auto">{`curl -X POST https://api.pressroom.demo/v1/ingest/scrape \\
  -H "Authorization: Bearer pk_live_demo_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com/article",
    "section": "时政组",
    "auto_assign": true
  }'`}</pre>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5 space-y-3">
        <div className="font-medium text-sm">返回格式</div>
        <pre className="bg-neutral-900 text-neutral-100 rounded-lg p-4 text-xs sm:text-sm overflow-x-auto">{`{
  "status": "ok",
  "article": {
    "id": "a13",
    "title": "提取到的标题",
    "authors": ["m07"],
    "section": "时政组",
    "topics": ["自动识别的标签"],
    "date": "2026-04-01",
    "url": "https://example.com/article"
  }
}`}</pre>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5 space-y-3">
        <div className="font-medium text-sm">Webhook 推送格式</div>
        <p className="text-sm text-neutral-500">第三方系统可直接推送结构化数据，无需爬取：</p>
        <pre className="bg-neutral-900 text-neutral-100 rounded-lg p-4 text-xs sm:text-sm overflow-x-auto">{`POST /api/v1/ingest/webhook
{
  "title": "文章标题",
  "author_name": "作者姓名",
  "section": "时政组",
  "topics": ["标签1", "标签2"],
  "content_url": "https://...",
  "published_at": "2026-04-01"
}`}</pre>
      </div>
    </div>
  )
}
