export type Member = {
  id: string
  name: string
  role: '管理员' | '编辑' | '记者'
  section: string
  joinDate: string
  archived: boolean
}

export type Article = {
  id: string
  title: string
  authors: string[]
  section: string
  topics: string[]
  date: string
  rating: number | null
  url: string
}

export type Task = {
  id: string
  title: string
  assigneeId: string
  section: string
  status: 'todo' | 'inProgress' | 'done' | 'archived'
  dueDate: string
  completedDate: string | null
}

export type ActivityEvent = {
  id: string
  type: string
  description: string
  rating: number | null
  timestamp: string
}

export type FakeExtraction = {
  title: string
  author: string
  section: string
  topics: string[]
}

export const sections: string[] = ['时政组', '财经组', '生活组', '亚洲组', '科技组'];

function daysAgo(n: number): string { return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10); }
function futureDays(n: number): string { return new Date(Date.now() + n * 86400000).toISOString().slice(0, 10); }
function hoursAgo(h: number): string {
  const d = new Date(Date.now() - h * 3600000);
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') + ' ' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
}

export const initialMembers: Member[] = [
  // 管理员 (1)
  { id: 'm01', name: '陈志强', role: '管理员', section: '时政组', joinDate: '2015-03-10', archived: false },
  // 编辑 (5, one per section)
  { id: 'm02', name: '林国华', role: '编辑', section: '时政组', joinDate: '2017-06-01', archived: false },
  { id: 'm03', name: '黄伟杰', role: '编辑', section: '财经组', joinDate: '2017-09-15', archived: false },
  { id: 'm04', name: '刘慧敏', role: '编辑', section: '生活组', joinDate: '2018-05-10', archived: false },
  { id: 'm05', name: '杨秀英', role: '编辑', section: '亚洲组', joinDate: '2017-11-20', archived: false },
  { id: 'm06', name: '李文龙', role: '编辑', section: '科技组', joinDate: '2018-08-01', archived: false },
  // 时政组 记者 (5)
  { id: 'm07', name: '陈嘉慧', role: '记者', section: '时政组', joinDate: '2019-03-15', archived: false },
  { id: 'm08', name: '林伟豪', role: '记者', section: '时政组', joinDate: '2020-01-10', archived: false },
  { id: 'm09', name: '黄丽萍', role: '记者', section: '时政组', joinDate: '2020-06-20', archived: false },
  { id: 'm10', name: '张凯文', role: '记者', section: '时政组', joinDate: '2021-02-15', archived: false },
  { id: 'm11', name: '王志伟', role: '记者', section: '时政组', joinDate: '2022-04-20', archived: false },
  // 财经组 记者 (5)
  { id: 'm12', name: '陈美华', role: '记者', section: '财经组', joinDate: '2019-05-10', archived: false },
  { id: 'm13', name: '林志豪', role: '记者', section: '财经组', joinDate: '2020-02-15', archived: false },
  { id: 'm14', name: '黄嘉琳', role: '记者', section: '财经组', joinDate: '2021-04-10', archived: false },
  { id: 'm15', name: '张伟杰', role: '记者', section: '财经组', joinDate: '2022-01-05', archived: false },
  { id: 'm16', name: '王淑娟', role: '记者', section: '财经组', joinDate: '2023-06-01', archived: false },
  // 生活组 记者 (5)
  { id: 'm17', name: '郭慧敏', role: '记者', section: '生活组', joinDate: '2019-04-01', archived: false },
  { id: 'm18', name: '杨丽华', role: '记者', section: '生活组', joinDate: '2020-03-20', archived: false },
  { id: 'm19', name: '吴俊杰', role: '记者', section: '生活组', joinDate: '2021-06-20', archived: false },
  { id: 'm20', name: '李嘉琳', role: '记者', section: '生活组', joinDate: '2022-08-20', archived: false },
  { id: 'm21', name: '陈志明', role: '记者', section: '生活组', joinDate: '2023-03-10', archived: false },
  // 亚洲组 记者 (5)
  { id: 'm22', name: '吴志强', role: '记者', section: '亚洲组', joinDate: '2019-06-10', archived: false },
  { id: 'm23', name: '李淑娟', role: '记者', section: '亚洲组', joinDate: '2020-04-15', archived: false },
  { id: 'm24', name: '林嘉欣', role: '记者', section: '亚洲组', joinDate: '2021-05-20', archived: false },
  { id: 'm25', name: '黄俊杰', role: '记者', section: '亚洲组', joinDate: '2022-03-10', archived: false },
  { id: 'm26', name: '张丽萍', role: '记者', section: '亚洲组', joinDate: '2023-02-15', archived: false },
  // 科技组 记者 (5)
  { id: 'm27', name: '吴美华', role: '记者', section: '科技组', joinDate: '2019-07-15', archived: false },
  { id: 'm28', name: '李志豪', role: '记者', section: '科技组', joinDate: '2020-06-10', archived: false },
  { id: 'm29', name: '陈淑华', role: '记者', section: '科技组', joinDate: '2021-07-20', archived: false },
  { id: 'm30', name: '林俊贤', role: '记者', section: '科技组', joinDate: '2022-09-20', archived: false },
  { id: 'm31', name: '黄嘉慧', role: '记者', section: '科技组', joinDate: '2023-10-10', archived: false },
];

export const initialArticles: Article[] = [
  { id: 'a01', title: '2026财政预算案重点解读', authors: ['m07', 'm10'], section: '时政组', topics: ['预算', '政策'], date: daysAgo(1), rating: 4, url: 'https://example.com/budget-2026' },
  { id: 'a02', title: '李显龙接受专访谈区域合作', authors: ['m08'], section: '时政组', topics: ['政治', '外交'], date: daysAgo(3), rating: 5, url: 'https://example.com/pm-interview' },
  { id: 'a03', title: '国会通过组屋政策修正案', authors: ['m09'], section: '时政组', topics: ['住房'], date: daysAgo(5), rating: 3, url: 'https://example.com/hdb-amendment' },
  { id: 'a04', title: '新元兑美元走势分析', authors: ['m12'], section: '财经组', topics: ['汇率', '金融'], date: daysAgo(1), rating: 4, url: 'https://example.com/sgd-usd' },
  { id: 'a05', title: '本地银行首季业绩超预期', authors: ['m13', 'm14'], section: '财经组', topics: ['银行', '业绩'], date: daysAgo(2), rating: 5, url: 'https://example.com/bank-q1' },
  { id: 'a06', title: '小贩文化申遗周年回顾', authors: ['m17'], section: '生活组', topics: ['文化', '美食'], date: daysAgo(1), rating: 5, url: 'https://example.com/hawker' },
  { id: 'a07', title: '本地咖啡文化新趋势', authors: ['m18', 'm19'], section: '生活组', topics: ['美食'], date: daysAgo(3), rating: 4, url: 'https://example.com/coffee' },
  { id: 'a08', title: '东盟峰会成果与展望', authors: ['m22'], section: '亚洲组', topics: ['东盟', '外交'], date: daysAgo(2), rating: 4, url: 'https://example.com/asean' },
  { id: 'a09', title: '中国两会重点政策解读', authors: ['m23', 'm24'], section: '亚洲组', topics: ['中国', '政策'], date: daysAgo(4), rating: 3, url: 'https://example.com/china-npc' },
  { id: 'a10', title: '新加坡智慧国2.0最新进展', authors: ['m27'], section: '科技组', topics: ['智慧国'], date: daysAgo(1), rating: 4, url: 'https://example.com/smart-nation' },
  { id: 'a11', title: '本地AI初创融资热潮', authors: ['m28', 'm29'], section: '科技组', topics: ['AI', '创投'], date: daysAgo(3), rating: 5, url: 'https://example.com/ai-startups' },
  { id: 'a12', title: '网络安全威胁年度报告', authors: ['m30'], section: '科技组', topics: ['网络安全'], date: daysAgo(9), rating: 3, url: 'https://example.com/cybersecurity' },
];

export const initialTasks: Task[] = [
  // 待办 (3)
  { id: 't01', title: '采访交通部长谈地铁扩建', assigneeId: 'm07', section: '时政组', status: 'todo', dueDate: futureDays(3), completedDate: null },
  { id: 't02', title: '撰写预算案后续影响分析', assigneeId: 'm12', section: '财经组', status: 'todo', dueDate: futureDays(1), completedDate: null },
  { id: 't03', title: '拍摄小贩中心专题视频', assigneeId: 'm17', section: '生活组', status: 'todo', dueDate: futureDays(5), completedDate: null },
  // 进行中 (3)
  { id: 't04', title: '翻译中国两会政策文件', assigneeId: 'm23', section: '亚洲组', status: 'inProgress', dueDate: futureDays(2), completedDate: null },
  { id: 't05', title: '整理网络安全报告数据', assigneeId: 'm30', section: '科技组', status: 'inProgress', dueDate: futureDays(1), completedDate: null },
  { id: 't06', title: '采访组屋政策受影响居民', assigneeId: 'm09', section: '时政组', status: 'inProgress', dueDate: daysAgo(1), completedDate: null },
  // 最近完成 (2)
  { id: 't07', title: '完成银行业绩报道', assigneeId: 'm14', section: '财经组', status: 'done', dueDate: daysAgo(1), completedDate: daysAgo(0) },
  { id: 't08', title: '提交电影节评论稿', assigneeId: 'm20', section: '生活组', status: 'done', dueDate: daysAgo(2), completedDate: daysAgo(1) },
  // 归档 (3)
  { id: 't09', title: '撰写预算案速报', assigneeId: 'm08', section: '时政组', status: 'archived', dueDate: daysAgo(10), completedDate: daysAgo(8) },
  { id: 't10', title: '编辑房产市场专题', assigneeId: 'm15', section: '财经组', status: 'archived', dueDate: daysAgo(12), completedDate: daysAgo(10) },
  { id: 't11', title: '整理印尼新首都资料', assigneeId: 'm25', section: '亚洲组', status: 'archived', dueDate: daysAgo(9), completedDate: daysAgo(8) },
];

export const activityFeed: ActivityEvent[] = [
  { id: 'ev01', type: '发布', description: '陈嘉慧发布了《2026财政预算案重点解读》', rating: 4, timestamp: hoursAgo(2) },
  { id: 'ev02', type: '发布', description: '陈美华发布了《新元兑美元走势分析》', rating: 4, timestamp: hoursAgo(4) },
  { id: 'ev03', type: '发布', description: '郭慧敏发布了《小贩文化申遗周年回顾》', rating: 5, timestamp: hoursAgo(5) },
  { id: 'ev04', type: '分配', description: '林国华分配「采访交通部长」给陈嘉慧', rating: null, timestamp: hoursAgo(6) },
  { id: 'ev05', type: '完成', description: '黄嘉琳完成了「完成银行业绩报道」', rating: null, timestamp: hoursAgo(8) },
  { id: 'ev06', type: '发布', description: '吴志强发布了《东盟峰会成果与展望》', rating: 4, timestamp: hoursAgo(10) },
  { id: 'ev07', type: '新增', description: '黄嘉慧加入了科技组', rating: null, timestamp: hoursAgo(18) },
  { id: 'ev08', type: '逾期', description: '「采访组屋政策受影响居民」已逾期', rating: null, timestamp: hoursAgo(24) },
];

export const fakeExtractions: FakeExtraction[] = [
  { title: '东南亚经济展望：2026年增长预测', author: 'm15', section: '财经组', topics: ['经济', '东南亚'] },
  { title: '新加坡公共交通满意度调查', author: 'm07', section: '时政组', topics: ['交通', '民调'] },
  { title: '本地素食餐饮市场快速扩张', author: 'm19', section: '生活组', topics: ['美食', '健康'] },
  { title: '菲律宾南海争端最新动态', author: 'm24', section: '亚洲组', topics: ['南海', '外交'] },
  { title: '半导体产业链布局分析', author: 'm29', section: '科技组', topics: ['半导体', '产业'] },
];
