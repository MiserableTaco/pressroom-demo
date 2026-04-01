export default function Admin() {
  return (
    <div className="space-y-6 max-w-lg">
      <h2 className="text-lg font-medium">账户设置</h2>

      <div className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-neutral-200 rounded-full flex items-center justify-center text-2xl text-neutral-600">陈</div>
          <div>
            <div className="font-medium text-lg">陈明华</div>
            <div className="text-sm text-neutral-500">管理员</div>
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-neutral-500">邮箱</label>
            <input defaultValue="chen.minghua@pressroom.demo" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full mt-1" />
          </div>
          <div>
            <label className="text-xs text-neutral-500">手机</label>
            <input defaultValue="+65 9123 4567" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full mt-1" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5 space-y-4">
        <div className="font-medium text-sm">修改密码</div>
        <div className="space-y-3">
          <input type="password" placeholder="当前密码" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
          <input type="password" placeholder="新密码" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
          <input type="password" placeholder="确认新密码" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
        </div>
        <button className="bg-neutral-800 text-white rounded px-4 py-2 text-sm hover:bg-neutral-700">更新密码</button>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5 space-y-3">
        <div className="font-medium text-sm">登录设备</div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center py-2 border-b border-neutral-50">
            <div>
              <div className="text-neutral-700">Chrome · macOS</div>
              <div className="text-xs text-neutral-400">新加坡 · 当前设备</div>
            </div>
            <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">在线</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-neutral-50">
            <div>
              <div className="text-neutral-700">Safari · iPhone</div>
              <div className="text-xs text-neutral-400">新加坡 · 2小时前</div>
            </div>
            <button className="text-xs text-red-500 hover:text-red-700">登出</button>
          </div>
        </div>
      </div>

      <button className="w-full py-2.5 text-sm text-red-600 hover:text-red-700 bg-white rounded-lg border border-neutral-200 hover:border-red-200">退出登录</button>
    </div>
  )
}
