# Pet Muscle Arms · Codex 开发任务书

## 给 Codex 的第一条指令

读取项目现有说明和代码，保留已有改动。直接完成本文件的第一阶段，运行测试并修复发现的问题。不要停在计划或页面设计稿。默认使用本地模式，不调用付费 API，不收款，不部署。最后给出启动命令、实际测试结果、尚未验证的设备和第二阶段需要的配置。后续收到“执行第二阶段”或“执行第三阶段”时，沿用已有实现逐步接入。

## 产品约定

为英语用户做一个手机优先的宠物搞笑短视频工具。主人只做两个创意选择，上传自己的猫狗照片、选一款配件。系统负责剧情、时长、动作、字幕和模型。让宠物保持无辜，让配件和情境制造反差。用户静音播放也能看懂。

- 静态 HTML、CSS、原生 JS ES Modules，允许有明确用途的小型依赖。无需 Next.js、React、登录、订阅或编辑时间轴。
- 免费本地试戴、下载图片。AI 成片按次购买，$1.90 一条，$4.90 三条，可分次用。另设实物导购页。
- 竖屏 9:16，目标 720×1280。建议 4–8 秒，硬上限 10 秒。只有复杂剧情才用 9–10 秒。无需用户输入 Prompt，不提供剧情选择、时长滑块或模型下拉框。
- 域名、支付渠道与模型供应商均可配置。品牌暂用 Pet Muscle Arms。界面用自然的美式英语，README 用中文。

## 第一阶段 · 跑通真实的本地体验

### 1. 首页就是工具

顶部放站名和 Shop Real Costumes 链接。主标题用 “Give Your Pet Muscle Arms”，副标题用 “Pick a look. We’ll surprise you with the punchline.”。手机首屏应能看到预览和上传入口。桌面左侧预览、右侧操作。配件用可辨识的缩略图按钮，选中态清晰。避免大段介绍、空卡片和虚构用户数据。

上传前有可操作的示例。用项目内有授权的素材，缺少时画原创 SVG 示意宠物和配件，标注 Illustration preview。不要拿社交平台截图或商家图片冒充真实生成结果。

### 2. 试戴与导出

- 用 input 和拖放接收 JPG、PNG、WebP，默认限制 10 MB。处理旋转方向、透明背景、解码失败和过大尺寸。换图时释放对象 URL。
- 用 Canvas 绘制照片、接触阴影、背带和两条分层手臂。按正面胸口估算初始位置，自动居中。支持可选拖动、缩放和重置，触摸屏也可调整。无需强制用户标记肩膀。引导使用胸口可见的正面照片。
- 提供 Middle Finger Arms、Boxing Gloves、Big Boss 三套原创示意配件。配件素材、左右肩锚点、缩放范围、剧情条目放在数据文件里。切换配件时保留照片与调整状态。
- Download Photo 免费导出无字幕合成图。Preview Surprise 本地生成并播放一段真实可下载的短动画，使用同一个绘制函数预览和编码。可用 Canvas + Mediabunny 或浏览器支持的原生编码方案。只给支持的格式标正确扩展名，MP4 不可用时明确提示 WebM 或图片降级。
- 本地预览标记 “Local animation preview”。用分层配件和简单入场道具实现动作，保持原照片自然。不要将静态图片或固定样片当作用户的 AI 成片。缺少真实服务时仅显示价格预告，禁用实际支付。
- 预览和导出必须共用同一份剧情对象。重新播放、调整窗口、重新下载、重试同一任务均不重新抽取。

### 3. 随机喜剧与字幕

第一个版本使用可组合的情境、动作和反应库。按配件筛选兼容剧情，用打乱后逐个取出的方式避免重复，抽完再打乱并避免连续同一条。只保存已用剧情 ID，不把照片写进 localStorage。每种配件至少两个可用剧情。示例条目可直接作为种子数据。

```json
[
  {"id":"paw","prop":"middle-finger","seconds":6,"caption":["I asked for a paw.","He had other plans. 💀"],"beats":["Open palm enters from below","Reveal both fixed costume hands","Palm retreats, hold the innocent face"]},
  {"id":"bath","prop":"middle-finger","seconds":5,"caption":["I said bath time.","He disagreed. 😂"],"beats":["Shampoo bottle appears","Arms bounce toward the bottle","Bottle backs out slowly"]},
  {"id":"vacuum","prop":"boxing","seconds":6,"caption":["The vacuum came back.","He was ready."],"beats":["Vacuum nozzle enters","Gloves rise into guard","Nozzle quietly retreats"]},
  {"id":"bell","prop":"boxing","seconds":4,"caption":["I rang the dinner bell.","He heard round two."],"beats":["Little dinner bell shakes","Gloves pop up","One tiny glove tap, then stillness"]},
  {"id":"rent","prop":"boss","seconds":7,"caption":["Rent was due.","My dog covered it. 😂"],"beats":["An envelope slides in","A fake hand offers a wad of cash","Envelope and cash slide away"]},
  {"id":"tip","prop":"boss","seconds":5,"caption":["I gave him a treat.","He tipped me."],"beats":["A biscuit enters the frame","One bill drops from the costume hand","Hold for a beat"]}
]
```

字幕用第一人称或短口语，建议 4–12 个英文单词，最多两行，最多一个 emoji。画面顶部约 20% 处居中，白色粗体、黑色描边，左右各留至少 8%。测量实际字宽，自动换行缩小，避开眼睛与手势。字幕要烧录进下载的视频，不能只浮在网页播放器上。模型输出画面不含文字，后期统一加字幕。

节奏建议取时长百分比。前 25% 给出铺垫，25%–45% 留一点尴尬停顿，45%–75% 揭晓动作，最后 25% 留给反应。手势配件的指型固定，动作来自整个手臂摆动。开头可以用近景构图藏住笑点，揭晓时拉回全景。

### 4. 第一阶段验收

- 给出一条本地启动命令。实测 390px 手机视口和桌面视口，上传、替换、调整、切换、重置、图片与视频导出可用。无法实测的浏览器明确列出。
- 自动测试覆盖 6 个剧情的字段、兼容性、不连续重复、时长上限、重播一致性和两行字幕。检查至少一个真实导出文件的时长、画幅、动作和字幕。不能仅检查文件名。
- 浏览器无密钥，用户图片不离开本机。错误文件和不支持的编码器均有可见反馈。区分本地演示、真实生成和不可用状态。

## 第二阶段 · 接一条真实 AI 生成链路

保留静态前端。暂定用 Cloudflare Worker 代理任务，密钥和模型选择留在后端。先实现一个可替换的 provider，提供 create、status、result 三个动作，另保留本地测试替身。接入前核对供应商当前参数、计价、商用条款和内容限制。

- 固定背景用合成首帧，优先测试 [Veo 3.1 Lite](https://fal.ai/models/fal-ai/veo3.1/lite/image-to-video/api) 或 [LongCat](https://fal.ai/models/fal-ai/longcat-video/distilled/image-to-video/720p/api)。需换装换景时另测 [HappyWan](https://www.alibabacloud.com/help/en/model-studio/happywan-video-generation-api-reference)。首版只实现选定的一家。
- 后端从配件对应的剧情库随机生成场景，后续可接文本模型扩充。按模型支持的离散时长选最合适的值。秒数必须明确设置，不允许自动超长。对返回文件再次检查时长，超过 10 秒不得直接交付。
- 用模板将三个动作写成英文提示词。要求保留宠物毛色、脸和真实四肢，配件是固定在胸带上的道具，动作简洁，单镜头，无文字。禁止供应商不允许的内容，拦截时恢复额度并提示可更换配件。
- 上传前说明照片发往何处及保留时间。使用私有临时存储和短期授权链接。结果下载支持刷新恢复，处理跨域、超时和失败。客户端轮询超时不等于任务失败，先查原任务再决定是否重试，避免重复扣费。
- 测试时固定同一照片和剧情做对比。记录任务成本、时延、宠物相似度、配件稳定性、静音能否看懂、笑点是否成立。分开统计 API 返回成功率和成片可交付率。

### 首个真实视频测试 Prompt

使用已合成手势配件的首帧。字幕用上面 paw 条目，后期添加。需要延迟揭晓时在导出阶段做近景到全景的裁切。

> One continuous six-second vertical phone video. Keep the exact pet, fur markings, real paws, chest harness and two rigid novelty arms from the source image. An open palm enters from below asking for a paw. The pet glances down, then looks up. Pause for half a second. The pet sits a little taller, making both costume arms bounce forward together. Keep the molded fingers in exactly the same pose throughout. The owner’s hand freezes, then slowly withdraws. The pet tilts its head, utterly innocent. Hold the final look. Natural light, steady camera, no written text or music.

## 第三阶段 · 支付、导购与搜索流量

- 支付先用测试模式。服务端维护 190 和 490 美分两档及对应 1 和 3 次权益。支付回调验签、幂等记账，每个任务仅预占一次，成功交付扣一次，确认失败退回一次。刷新、重复回调、并发请求和重试不得导致双扣。用订单恢复链接支持免注册分次使用。
- 独立 /shop/ 页面展示实物选购建议，提供明确的 Check on Amazon 链接。只用站主自己的联盟链接，未配置就隐藏购买按钮。链接附近披露佣金关系，使用 rel="sponsored noopener"。不复制商家图评、不写死实物售价。上线前按联盟最新要求检查披露、隐私和站点适宜性。
- 静态落地页按意图组织。/dog-middle-finger-arms/ 覆盖 dog middle finger arms 与 dog muscle arms middle finger，提供梗图和试戴。/muscle-arms-for-dogs/ 和 /muscle-arms-for-cats/ 分别放犬猫示例与选购内容。/dog-muscle-arms-costume/ 提供真实穿戴与尺寸指南。素材不足先合并，避免重复页。只在实际制作工具页使用 generator。真实域名确定后生成 canonical、sitemap 和 robots。
- 按来源分开记录选配件、完成试戴、下载、点击价格、支付成功、生成成功和实物外链点击。不要记录照片、姓名、邮箱、签名地址或密钥。按每百名访客的数字产品净收入和已确认联盟佣金比较两条路径。
