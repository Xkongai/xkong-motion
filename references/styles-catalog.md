# xkong-motion · 30 种风格代号与全量参数手册（01–30）

本文件由各风格源码中的 `Cine.cfg({...})` 与 `meta.json` 精确提取。所有风格的 `brand` 默认均为 `""`（**零水印出片**），仅当用户主动指定时填入用户自己的品牌名。

> **终端实时查询**：`node "$XM/make.js" info <代号>` ｜ **字数预检**：`node "$XM/make.js" preflight <代号> --set ...`

---

## 按赛道快速分组

- **高燃开场 / 破题反转（6s）**：`02` 波普网点分镜、`03` 弹跳万象穿梭、`17` 极速滚轮悬念、`18` 内侧敲屏破壁、`21` 包豪斯原色卡点
- **榜单 / 揭晓 / 开箱（6s）**：`19` 流光礼盒揭秘、`20` 机械翻牌巨幕、`24` 复古玻璃扭蛋机
- **物理拟物 / 思维隐喻（6s）**：`04` 光学快门定格、`05` 三阶魔方归位、`22` 黑胶唱机声浪、`23` 火漆金印封缄、`25` 镜面金钢牛顿摆、`26` 流金水晶沙漏、`27` 微缩水晶雪景球、`28` 皇家黄铜双盘天平、`29` 胡桃木机械节拍器、`30` 黄金箭羽三连贯靶
- **AI 编程 / 硬核科普 / 数据（6s–10s）**：`09` 三维点云扫描、`12` 三维地球全球飞线、`13` 正交等轴测动态筑城、`14` 多维财经报刊数据画报、`15` 渐进傅里叶谐波黑板、`16` 代码自绘跃迁
- **美学 / 国风 / 质感大片（10s）**：`01` 糖果彩玻多米诺、`06` 宣纸水墨山河长卷、`07` 高速摄影液态铬金、`08` 手作撕纸拼贴桌面、`10` 手捏彩泥定格剧场、`11` 瑞士国际排印

---

## 代号 01 · 糖果彩玻多米诺（`candy-3d`）

- **英文名**：Candy 3D Domino Caustics
- **适用赛道**：品牌电商 / 3C 美学
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=3` · 引擎 `WebGL2 + Canvas 2D` · 音效 `candy`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#cfa0ad` `#5ec2b0` `#f4897b` `#f0c257`
- **核心技术**：无缝抛物滑槽 + 24K金球耦合刚体倾倒 + 彩虹焦散
- **画面描述**：24K 金球顺流槽滚落撞击彩玻骨牌，六块连续物理耦合倾倒并敲响金砧，地面折射彩虹焦散。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `kicker` | 01 · DOMINO PHYSICS CAUSTICS |
| `title` | 看得见的通透感 |
| `sub` | 24K 金球滚动撞击彩玻多米诺 · 真实耦合倾倒与彩虹焦散 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 01 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 01 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 01 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 02 · 波普网点分镜（`pop-comic`）

- **英文名**：Pop-Art Halftone Multi-Panel Comic & Page Curl
- **适用赛道**：热点盘点 / 知识拆解 / 节奏混剪
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `comic`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#e8222c` `#ffd600` `#005cd2` `#faf4e4`
- **核心技术**：苯戴网点 + 斜切四格分镜 + 几何三维卷角翻页转场
- **画面描述**：红黄蓝三原色苯戴网点与速度线齐发，四格斜切分镜逐一拍入画面，黄金爆发页随后掀起三维卷角页转场收尾。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `boomText` | BOOM! |
| `splashBanner` | 高能盘点 · 四大叙事法则！ |
| `pA_tag` | ZAP! |
| `pA_num` | A |
| `pA_title` | 痛点切入 |
| `pA_bub` | 一句话戳中核心好奇 |
| `pB_tag` | POW! |
| `pB_num` | B |
| `pB_title` | 悬念留白 |
| `pB_bub` | 关键答案藏在下一秒 |
| `pC_tag` | BAM! |
| `pC_num` | C |
| `pC_title` | 反差对比 |
| `pC_bub` | 前后视效一目了然 |
| `pD_tag` | WHAM! |
| `pD_num` | D |
| `pD_title` | 卡点律动 |
| `pD_bub` | 鼓点画面严丝合缝 |
| `wowText` | WOW! |
| `goldKicker` | GOLDEN RULE |
| `goldHeadline` | 黄金三秒叙事法 |
| `goldBubble` | 让观众一眼记住重点！ |
| `title` | 灵感漫画社 |
| `sub` | 高饱和波普分镜 · 专治划走审美疲劳 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 02 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 02 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 02 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 03 · 弹跳万象穿梭（`world-hopper`）

- **英文名**：Newtonian Sphere Radial 4-World Hopper
- **适用赛道**：综合盘点 / 创意混剪 / 频道总片头
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `hopper`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#10b981` `#ea580c` `#06b6d4` `#f59e0b`
- **核心技术**：重力抛物弹跳 + 触地径向冲击波换界 + 四重轨道环
- **画面描述**：流光棱镜球沿地面连续四次重力弹跳，每次触地激起圆形冲击波瞬间切换翡翠生态、赤陶拱廊、赛博隧道与鎏金殿堂四重世界。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `hudL` | DIMENSION HOPPER // 4 WORLDS |
| `w1Idx` | WORLD 01 |
| `w1Title` | 自然生长力 |
| `w1Sub` | 顺应直觉的丝滑叙事节奏 |
| `w2Idx` | WORLD 02 |
| `w2Title` | 空间纵深感 |
| `w2Sub` | 建筑光影构筑立体电影感 |
| `w3Idx` | WORLD 03 |
| `w3Title` | 高频冲击力 |
| `w3Sub` | 声画共振瞬间锁住注意力 |
| `w4Idx` | WORLD 04 |
| `w4Title` | 殿堂级收束 |
| `w4Sub` | 层层递进在最高潮定格记忆 |
| `kicker` | FOUR DIMENSIONS · 万象宇宙 |
| `title` | 万象穿梭志 |
| `sub` | 一球踏遍四重光影 · 节奏层层递进 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 03 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 03 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 03 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 04 · 光学快门定格（`camera-shutter`）

- **英文名**：8-Blade Mechanical Iris & 35mm Film Lightbox
- **适用赛道**：视觉摄影 / 电影解说 / 纪实美学
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `shuttercam`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#10b981` `#f59e0b` `#2563eb` `#f7f4ec`
- **核心技术**：八叶片机械光圈旋开 + 取景器自动合焦三连拍 + 35mm透光观片台
- **画面描述**：银铬电影镜头八叶片机械光圈旋开，光学取景器自动合焦连拍三幕高饱和光影瞬间，拉远定格于35毫米胶片透光观片台。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `lensSpec` | CINE-OPTICS 1:1.4 / 35MM PRIME |
| `s1Focal` | 35MM · f/2.0 |
| `s1Title` | 极简几何构图 |
| `s2Focal` | 50MM · f/1.4 |
| `s2Title` | 冷暖戏剧光影 |
| `s3Focal` | 85MM · f/1.2 |
| `s3Title` | 决定性高光瞬间 |
| `filmEdge` | STUDIO 400D  ✦  01A          02A          03A |
| `lightboxTag` | 5600K DAYLIGHT LOUPE TABLE |
| `kicker` | OPTICAL STORYTELLING · 镜头美学 |
| `title` | 光影定格志 |
| `sub` | 三声快门锁定焦点 · 讲好每一帧故事 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 04 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 04 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 04 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 05 · 三阶魔方归位（`rubiks-solve`）

- **英文名**：3D Speedcube 3-Slice Twist & Six-Face Solve
- **适用赛道**：破局思维 / 商业复盘 / 高效方法论
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `jackpot`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#1e293b` `#ef4444` `#2563eb` `#facc15`
- **核心技术**：二十七块黑底三维魔方 + 三次90度切片旋拧 + 六面归位金芯辉光
- **画面描述**：打乱的二十七块黑底三阶立体魔方悬浮旋转，顶层、右翼、正面连续三次九十度清脆旋切咬合，瞬间六面同色归位定格。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `hudTop` | CUBIC SOLVER // 3-STEP STRUCTURAL ALIGNMENT |
| `m1` | MOVE 01 · 顶层旋切 · 剥离次要矛盾 |
| `m2` | MOVE 02 · 右翼翻转 · 打通核心链路 |
| `m3` | MOVE 03 · 正面咬合 · 全局六面归位！ |
| `kicker` | PROBLEM SOLVING · 破局思维 |
| `title` | 破局方法论 |
| `sub` | 找准关键切面 · 三步拧顺复杂难题 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 05 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 05 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 05 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 06 · 宣纸水墨山河长卷（`ink-scroll`）

- **英文名**：Xuan Paper Ink Wash Scroll
- **适用赛道**：国学 / 历史 / 人文长片
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=4` · 引擎 `WebGL2 + Canvas 2D` · 音效 `ink`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#f4efe4` `#1b1917` `#6b7075` `#c5372b`
- **核心技术**：程序宣纸肌理 + 传统皴法
- **画面描述**：熟宣毛细洇墨扩散出五重远近山峦，带披麻皴、斧劈皴、孤松、渔舟与朱砂篆印。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `title` | 一滴玄墨入山河 |
| `sub` | 宣纸洇染 · 披麻皴法 · 纯代码国风水墨长卷 |
| `seal` | 影码 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 06 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 06 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 06 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 07 · 高速摄影液态铬金（`liquid-chrome`）

- **英文名**：Bullet-Time Liquid Chrome
- **适用赛道**：商业财经 / 科技发布会
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=6` · 引擎 `WebGL2 + Canvas 2D` · 音效 `chrome`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#05050a` `#e5e7eb` `#fbbf24` `#7c3aed`
- **核心技术**：Float16 HDR 光追反射 + 景深
- **画面描述**：1000fps 子弹时间皇冠水花定格，黑旗负补光对比下液态铬金与 24K 黄金熔聚成核。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `code` | PHANTOM 1000FPS · 07 |
| `title` | 破界 · 重塑未来质感 |
| `sub` | 高速流体皇冠水花 · 实时二次光线追踪反射 |
| `tag` | HDR FLOAT16 RAYMARCHING |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 07 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 07 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 07 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 08 · 手作撕纸拼贴桌面（`collage-desk`）

- **英文名**：Tactile Collage Desk
- **适用赛道**：热点观点 / 创意混剪
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=2` · 引擎 `WebGL2 + Canvas 2D` · 音效 `collage`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#a88258` `#f3ede0` `#d93829` `#1e3a5f`
- **核心技术**：2.5D 高度场投影 + 夕阳窗影
- **画面描述**：12fps 定格牛皮纸桌面拼贴：撕纸白边纤维、半调网点卡片、反光胶带与夕阳树影摇曳。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `kicker` | HANDCRAFTED ZINE · 08 |
| `title` | 好故事自己会发光 |
| `sub` | 撕纸纤维 · 半调网点 · 12帧定格拼贴剧场 |
| `stamp` | 一镜到底 |
| `tapeText` | MOTION · VOL.01 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 08 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 08 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 08 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 09 · 三维点云扫描（`neural-lidar`）

- **英文名**：LiDAR Optical Point Cloud
- **适用赛道**：科技前沿 / 论文可视化
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=3` · 引擎 `WebGL2 + Canvas 2D` · 音效 `lidar`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#040812` `#00f5d4` `#fbbf24` `#38bdf8`
- **核心技术**：WebGL2 Float16 HDR + 光圈 CoC 散景
- **画面描述**：千颗微光粒子随扫频脉冲跃迁汇聚，在暗场浅景深下筑起立体的全息拓扑结构。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `kicker` | 09 · LIDAR POINT CLOUD |
| `title` | 万物皆可建模 |
| `sub` | 一束激光扫过 · 万千光点凝成秩序 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 09 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 09 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 09 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 10 · 手捏彩泥定格剧场（`clay-theater`）

- **英文名**：12fps Claymation Diorama
- **适用赛道**：趣味科普 / 寓言故事
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=1` · 引擎 `WebGL2 + Canvas 2D` · 音效 `clay`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#e6d5bf` `#c2452d` `#3d7359` `#f5b229`
- **核心技术**：12fps 逐格定格 + 木台三丘黏土剧场
- **画面描述**：十二格定格微缩木台：软泥三丘、麻绳悬云月、暖窗小屋与提灯小人夜行。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `kicker` | 10 · 12FPS CLAYMATION |
| `title` | 指尖捏出的小世界 |
| `sub` | 微缩木台与手作指纹 · 每秒十二格的童话温度 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 10 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 10 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 10 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 11 · 瑞士国际排印（`swiss-kinetic`）

- **英文名**：Swiss International Kinetic
- **适用赛道**：平面设计 / 观点输出
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=3` · 引擎 `Canvas 2D` · 音效 `swiss`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#f2efe9` `#e53935` `#121212` `#d97706`
- **核心技术**：120 BPM 四幕反色律动 + 包豪斯网格
- **画面描述**：米白棉纸、信号红圆靶与纯黑构成主义斜线四幕切换，百二十拍极简卡点出词。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `kicker` | 11 · SWISS KINETIC POSTER |
| `gridMeta` | 120 BPM / GRID 12×6 |
| `word1` | 克制 |
| `word2` | 精准 |
| `word3` | 有力 |
| `title` | 少即是多 |
| `sub` | 百二十拍整屏反转 · 红黑撞色卡点视觉海报 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 11 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 11 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 11 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 12 · 三维地球全球飞线（`globe-network`）

- **英文名**：3D Global Network Arcs
- **适用赛道**：跨境出海 / 宏观商业叙事
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=3` · 引擎 `WebGL2 + Canvas 2D` · 音效 `globe`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#020614` `#38bdf8` `#fbbf24` `#0ea5e9`
- **核心技术**：1:1 透视锁定球体 + 地平线遮挡 + 大圆航线飞线
- **画面描述**：严格透视对齐的三维点阵地球，跨洲大圆航线飞越地平线与金色枢纽雷达波，呈现全球协同网络。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `kicker` | 12 · 3D GLOBAL NETWORK |
| `title` | 连接全球每一处节点 |
| `sub` | 三维点阵地球与跨洲大圆飞线 · 全球网络协同可视化 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 12 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 12 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 12 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 13 · 正交等轴测动态筑城（`isometric-city`）

- **英文名**：Isometric Dynamic City Builder
- **适用赛道**：商业模式 / 城市与供应链科普
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=2` · 引擎 `Canvas 2D` · 音效 `isometric`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#e6eef8` `#0284c7` `#f59e0b` `#10b981`
- **核心技术**：钢架立柱 + 逐层砌墙封顶 + 塔吊与高架轻轨
- **画面描述**：晴空沙盘上钢柱拔起、逐层砌墙封顶、塔吊旋转吊装，随即高架轻轨与智慧车流穿行全城。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `kicker` | 13 · ISOMETRIC CITY BUILDER |
| `title` | 一眼看懂商业全局 |
| `sub` | 正交等轴测动态筑城 · 立柱砌墙封顶到轻轨通车 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 13 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 13 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 13 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 14 · 多维财经报刊数据画报（`editorial-data`）

- **英文名**：Editorial Financial Broadsheet
- **适用赛道**：宏观经济 / 行业研报深度解析
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=2` · 引擎 `Canvas 2D` · 音效 `editorial`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#efe8da` `#0f766e` `#18181b` `#eab308`
- **核心技术**：三镜头报刊运镜 + 1.75x 光学放大镜 + 动态排位竞速
- **画面描述**：多镜头金融报刊分栏联动，K线生长配合光学放大镜局部追踪、堆叠对比柱图、圆环与动态条形竞速。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `kicker` | 14 · EDITORIAL DATA JOURNAL |
| `title` | 让枯燥数据自己说话 |
| `sub` | 多维财经画报 · 趋势拆解、份额竞速与放大镜追踪 |
| `paperHead` | THE MARKET CHRONICLE  ·  GLOBAL INSIGHT |
| `paperVol` | VOL. XIV  //  INDEX SAMPLE · Q4 VISUAL |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 14 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 14 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 14 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 15 · 渐进傅里叶谐波黑板（`fourier-chalkboard`）

- **英文名**：Fourier Epicycle Chalkboard
- **适用赛道**：硬核科普 / 数学与算法可视化
- **默认规格**：`1920×1080` · `30fps` · **10s** · 运动模糊 `mb=3` · 引擎 `Canvas 2D` · 音效 `fourier`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#071712` `#facc15` `#38bdf8` `#f472b6`
- **核心技术**：1→15阶渐进本轮合成 + 水平投影 + 四通道分频示波
- **画面描述**：从一阶圆环逐步解锁到十五阶精密几何轨迹，矢端粉尘粒子带动右侧总波与四条分频示波器同步推演。
- **推荐抽帧秒数**：2.2s / 5.5s / 7.8s / 8.8s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `kicker` | 15 · FOURIER EPICYCLES |
| `title` | 把复杂原理讲透彻 |
| `sub` | 渐进式傅里叶本轮叠加 · 从圆环合成精密几何与分频波形 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 15 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 15 8.8 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 15 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 16 · 代码自绘跃迁（`live-code`）

- **英文名**：Split-Studio Live Code & Portal Dive
- **适用赛道**：AI 编程 / 开发工具 / 技术科普
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=3` · 引擎 `Canvas 2D` · 音效 `livecode`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#153470` `#f59e0b` `#38bdf8` `#f6f2e8`
- **核心技术**：双栏工程台实时自绘 + 深钴蓝冲击波 + 穿球转场
- **画面描述**：双栏工程台左侧流式写码、右侧实时渲染星环金球，深钴蓝冲击波反转全局后金球跨窗弹跳压弯代码，直穿球心跃入工程海报。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `fileName` | stage_core |
| `commentLine` | // 三秒，用代码点燃视觉引力 |
| `stageBadge` | LIVE VIEWPORT · 60FPS |
| `hit1` | HIT #01 |
| `hit2` | HIT #02 |
| `hit3` | HIT #03 |
| `kicker` | MOTION LAB · 视觉工程 |
| `title` | 万象代码造物 |
| `sub` | 让每一次开场 · 都自带引力场 |
| `statusDone` | ✓ BUILD READY · 60FPS |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 16 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 16 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 16 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 17 · 极速滚轮悬念（`odometer-hook`）

- **英文名**：Chronometer Odometer & Crimson Suspense Card
- **适用赛道**：深度复盘 / 知识科普 / 数据实证
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=3` · 引擎 `Canvas 2D` · 音效 `odometer`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#dc2626` `#f5f0e4` `#fbbf24` `#14151a`
- **核心技术**：巨幅运动模糊滚轮 + 红底悬念卡片 + 问号化球
- **画面描述**：象牙白与信号红工业计数器高速飞转定格九千八百四十次，色散变焦切入高反差红底悬念卡片，问号圆点化作金球跃入实证画报。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `pillTop` | 深度实证档案 · 样本计数器 |
| `leadText` | 连续打磨 · 累计实测迭代 |
| `targetNum` | 9840 |
| `stampText` | 样本锁定 · 9,840 次！ |
| `noteText` | PRECISION CHRONOMETER // ARCHIVE NO.17 |
| `qTag` | KEY QUESTION · 关键追问 |
| `question` | 背后藏着哪条规律？ |
| `kicker` | DATA ARCHIVE · 实证拆解 |
| `title` | 认知显微镜 |
| `sub` | 用真实样本 · 拆解底层逻辑 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 17 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 17 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 17 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 18 · 内侧敲屏破壁（`shatter-glass`）

- **英文名**：Frosted Barrier Knock & 3D Sunburst Shatter
- **适用赛道**：高燃破题 / 视觉冲击 / 观点反转
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `shatter`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#ffd600` `#ef233c` `#111c3a` `#faf5e8`
- **核心技术**：磨砂封印熔金裂纹 + 80块三维透视碎屏 + 骄阳海报
- **画面描述**：深蓝磨砂封印屏后透出炽金极光，重锤三次撞击迸发熔金裂纹，八十块真实三维碎片迎面炸飞，揭晓高饱和骄阳主视觉。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `sealBadge` | SEALED BARRIER // 视觉破壁中 |
| `hit1` | IMPACT 01 |
| `hit2` | IMPACT 02 |
| `hit3` | CRITICAL! |
| `line1` | 打破同质化叙事 |
| `line2` | 三秒破壁而出 |
| `kicker` | VISUAL BREAKTHROUGH · 破界视效 |
| `title` | 破界视效工坊 |
| `sub` | 高反差破屏冲击 · 留住黄金前三秒 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 18 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 18 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 18 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 19 · 流光礼盒揭秘（`foil-reveal`）

- **英文名**：Royal Violet Foil Pack & Triptych Holo Reveal
- **适用赛道**：热点盘点 / 课程发布 / 高光揭晓
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=3` · 引擎 `Canvas 2D` · 音效 `foil`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#3b0764` `#fbbf24` `#f72585` `#00bbf9`
- **核心技术**：红金礼盒激光裁封 + 三联全息阵列 + 180度彩虹翻卡
- **画面描述**：皇家紫丝绒舞台上红金礼盒激光裁封，青紫双卡分列左右组成三联阵列，居中金卡一百八十度全息翻转跃入典藏纹章。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `packEn` | COLLECTOR EDITION · ISSUE 08 |
| `packTitle` | 典藏视觉礼盒 |
| `packSub` | 三大高光章节 · 拆封即映 |
| `callout1` | 激光启封！ |
| `callout2` | 全息揭晓！ |
| `c3Num` | 03 |
| `c3Title` | 极简工作流 |
| `c3Sub` | 化繁为简 · 效率进阶 |
| `c3Stat` | 89.5 ★ |
| `c2Num` | 02 |
| `c2Title` | 审美坐标系 |
| `c2Sub` | 构图光影 · 质感跃升 |
| `c2Stat` | 94.2 ★ |
| `c1Num` | 01 |
| `c1Title` | 黄金三秒结构 |
| `c1Sub` | 叙事张力 · 留住注意力 |
| `c1Stat` | 98.6 ★ |
| `kicker` | COLLECTOR ARCHIVE · 精选典藏 |
| `title` | 灵感典藏志 |
| `sub` | 每期拆解一个值得收藏的好创意 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 19 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 19 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 19 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 20 · 机械翻牌巨幕（`split-flap`）

- **英文名**：Vintage Brass & Ivory Solari Departure Board
- **适用赛道**：榜单发布 / 商业周刊 / 趋势启航
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=3` · 引擎 `Canvas 2D` · 音效 `splitflap`
- **背景亮度**：深底（叠加自定义水印建议用浅色 Logo）
- **主题色板**：`#ffb703` `#e63946` `#f4efe4` `#1b1e26`
- **核心技术**：多色机械翻页字符格 + 黄铜航站框 + 对角波浪转场
- **画面描述**：香槟黄铜航站楼框架内红蓝绿金四色航线牌与米白字符格清脆跳动，对角翻页波浪一次翻出焦糖金航站楼海报。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `topBarL` | TERMINAL 01 // DEPARTURES |
| `topBarR` | BOARDING · 准点发车 |
| `header` | SOLARI EXPRESS · 思想航站楼 |
| `r4` | DEEP WORK 深度专注 |
| `s4` | 94.2 |
| `r3` | AESTHETIC 审美复利 |
| `s3` | 96.5 |
| `r2` | SYSTEMS   系统思维 |
| `s2` | 98.1 |
| `r1` | CREATOR   独立创造 |
| `s1` | 99.8★ |
| `footer` | GATE 01 · ON TIME ★ |
| `kicker` | TERMINAL DISPATCH · 趋势航站楼 |
| `title` | 思想航站楼 |
| `sub` | 每周准点启航 · 带你看清趋势坐标 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 20 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 20 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 20 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 21 · 包豪斯原色卡点（`bauhaus-countdown`）

- **英文名**：Bauhaus Primary-Color Geometric Wipe Countdown
- **适用赛道**：平面设计 / 节奏盘点 / 知识科普
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `bauhaus`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#ffd400` `#e62429` `#0052cc` `#fbf6e8`
- **核心技术**：红黄蓝原色构成 + 四重几何快门转场 + 骄阳皇冠
- **画面描述**：红黄蓝三原色与米白棉纸粗黑描边碰撞，圆虹膜、百叶窗、斜切面与双开快门四重几何转场极速倒数，定格先锋构成海报。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `b4Title` | 视觉锚点 |
| `b4Sub` | 开屏一秒抓住注意力 |
| `b3Title` | 节奏递进 |
| `b3Sub` | 鼓点与画面严丝合缝 |
| `b2Title` | 色彩反差 |
| `b2Sub` | 原色碰撞拒绝审美疲劳 |
| `b1Kicker` | CORE POINT 01 |
| `b1Title` | 黄金破题法则 |
| `b1Sub` | 结构清晰 · 重点一眼入魂！ |
| `title` | 先锋构成志 |
| `sub` | 红黄蓝原色几何 · 四重卡点转场 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 21 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 21 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 21 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 22 · 黑胶唱机声浪（`vinyl-turntable`）

- **英文名**：Hi-Fi Turntable Needle-Drop & Groove Spectrum
- **适用赛道**：音乐播客 / 情感电台 / 深度长谈
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `vinyl`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#ff4d00` `#e5dfd3` `#fbbf24` `#18181b`
- **核心技术**：拉丝铝唱盘起转 + S型金属唱臂落针 + 64道环形频谱与VU表
- **画面描述**：拉丝香槟铝与胡桃木黑胶唱机高速起转，S型金属唱臂精准落针激起六十四道环形频谱声浪与暖黄VU表摆动，定格声学展台。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `deckModel` | STUDIO HI-FI // DIRECT DRIVE DD-24 |
| `rpmTag` | 33⅓ RPM · QUARTZ LOCK |
| `labelTop` | SIDE A · 128 BPM |
| `labelSub` | ANALOG SOUND |
| `dropBadge` | STYLUS ON · 落针起奏 |
| `hookLine1` | 前奏一响 · 瞬间入戏 |
| `hookLine2` | 声画共振 · 情绪满格 |
| `kicker` | ACOUSTIC STUDIO · 声音美学 |
| `title` | 声浪研究所 |
| `sub` | 用高辨识度听觉锚点 · 留住每一次停留 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 22 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 22 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 22 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 23 · 火漆金印封缄（`wax-seal`）

- **英文名**：Molten Crimson Wax Seal & Royal Vellum Letter
- **适用赛道**：深度书评 / 人文商业 / 严选专栏
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `waxseal`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#b91c1c` `#f6f0e2` `#fbbf24` `#1c1917`
- **核心技术**：四折羊皮纸信封 + 熔融火漆倾倒 + 24K黄铜印章浮雕钤印
- **画面描述**：米白羊皮纸信封折合丝带，炽红火漆熔液倾倒摊开，24K黄铜印章重压钤出立体浮雕金边火漆印，随后拆封展开烫金信笺。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `envCorner` | ROYAL CURATION // SPECIAL DISPATCH |
| `waxMotif` | 严选 |
| `stampCallout` | 火漆亲封 · 严选出品 |
| `kicker` | CURATED ARCHIVE · 深度手札 |
| `title` | 严选档案馆 |
| `sub` | 只交付经得起时间推敲的好内容 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 23 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 23 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 23 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 24 · 复古玻璃扭蛋机（`gashapon-pop`）

- **英文名**：Retro Coral-Chrome Gashapon Dome & 3D Capsule Pop
- **适用赛道**：创意盲盒 / 好物开箱 / 新鲜干货
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `gashapon`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#ef4444` `#fbbf24` `#38bdf8` `#fff7ed`
- **核心技术**：玻璃球罩14颗双色扭蛋 + 镀铬旋钮拧动 + 纯金扭蛋三维破壳
- **画面描述**：珊瑚红镀铬扭蛋机玻璃球罩内十四颗双色扭蛋翻滚，金属旋钮两度卡顿拧动吐出纯金水晶扭蛋，弹跳破壳迸发皇冠金光。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `plateText` | CAPSULE ATELIER // TURN FOR SPARK |
| `badgeWord` | 灵光 |
| `popTag` | 黄金扭蛋开启 · 核心干货揭晓 |
| `kicker` | FRESH DISCOVERY · 创意拆解 |
| `title` | 扭出好灵感 |
| `sub` | 每次拆开 · 都是让人眼前一亮的新鲜干货 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 24 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 24 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 24 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 25 · 镜面金钢牛顿摆（`newtons-cradle`）

- **英文名**：5-Sphere Mirror Chrome & 24K Gold Newton's Cradle
- **适用赛道**：商业推演 / 蝴蝶效应 / 逻辑分析
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `cradle`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#1e3a8a` `#fbbf24` `#94a3b8` `#f8f5ee`
- **核心技术**：五球双线悬挂精准相切摆动 + 镜面天际反射 + 碰撞金光脉冲传导
- **画面描述**：胡桃木底座双拱钢架悬挂四颗镜面铬球与一颗纯金球，左球下摆精准相切撞击，金光脉冲瞬间贯穿中轴弹射金球高高扬起。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `labTag` | MOMENTUM CONSERVATION // KINETIC CHAIN |
| `hit1` | 01 · 初始变量触发 |
| `hit2` | 02 · 穿透中枢传导 |
| `hit3` | 03 · 终端高能引爆！ |
| `kicker` | CAUSAL DEDUCTION · 深度逻辑推演 |
| `title` | 因果推演局 |
| `sub` | 环环相扣 · 看清每一次关键蝴蝶效应 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 25 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 25 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 25 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 26 · 流金水晶沙漏（`hourglass-flip`）

- **英文名**：24K Brass Gimbal Crystal Hourglass Flip & Gold Sand
- **适用赛道**：高效认知 / 读书精讲 / 时间复利
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `hourglass`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#d97706` `#fde047` `#38bdf8` `#fbf8f1`
- **核心技术**：黄铜云台180度翻转 + 吹制双球水晶折射 + 纯金流沙堆积
- **画面描述**：胡桃木黄铜支架悬挂双球吹制水晶沙漏，百八十度清脆翻转倒置后，细密纯金流沙穿过细颈倾泻堆积成闪耀金丘。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `plinthTag` | CHRONO ATELIER // GOLDEN DISTILLATION |
| `flipTag` | 180° 翻转倒置 · 开启黄金淬炼 |
| `pourTag` | 百倍信息流沙 · 凝结核心结晶 |
| `kicker` | TIME DISTILLATION · 高密度干货 |
| `title` | 时间淬炼局 |
| `sub` | 浓缩百小时阅读 · 留住黄金三分钟 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 26 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 26 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 26 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 27 · 微缩水晶雪景球（`snow-globe`）

- **英文名**：3D Crystal Lighthouse Snow Globe Shake & Gold Vortex
- **适用赛道**：认知领航 / 深度人文 / 情感洞察
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `snowglobe`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#1e3a8a` `#ef4444` `#fde047` `#faf6ee`
- **核心技术**：球体摇晃惯性 + 130颗流金雪珠三维螺旋景深 + 微缩灯塔扫光
- **画面描述**：红木铜座吹制水晶球内矗立红白微缩灯塔，球体摇晃激起百余颗流金雪珠三维螺旋飞舞，灯塔亮起金色光束穿透风雪。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `plaque` | BEACON IN THE STORM |
| `shakeTag` | 01 · 摇动水晶球 · 漫天信息风雪 |
| `beamTag` | 02 · 灯塔点亮 · 金色光束穿透迷雾！ |
| `kicker` | GUIDING LIGHTHOUSE · 认知领航 |
| `title` | 灵感灯塔社 |
| `sub` | 在喧嚣的信息风雪里 · 为你照亮清晰方向 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 27 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 27 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 27 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 28 · 皇家黄铜双盘天平（`balance-scale`）

- **英文名**：24K Brass Apothecary Beam Scale & 3D Diamond Equilibrium
- **适用赛道**：价值判断 / 商业决策 / 深度对比
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `scale`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#d97706` `#06b6d4` `#047857` `#f6f8f5`
- **核心技术**：铅垂悬挂双铜盘 + 黑铁砝码压低横梁 + 切面钻石逆转归零
- **画面描述**：红木底座24K黄铜双盘天平左盘落入三块沉重黑铁砝码压低横梁，右盘降下一颗璀璨切面蓝金钻石逆转翘起并稳稳归零。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `basePlate` | EQUILIBRIUM // VALUE WEIGHING |
| `heavyTag` | 01 · 繁杂噪音堆积 · 陷入低效负重 |
| `gemTag` | 02 · 一颗核心真洞察 · 瞬间逆转全局！ |
| `kicker` | DECISION LEVERAGE · 关键支点 |
| `title` | 价值天平社 |
| `sub` | 一克真知洞察 · 胜过千斤无效内耗 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 28 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 28 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 28 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 29 · 胡桃木机械节拍器（`wood-metronome`）

- **英文名**：3D Pyramid Walnut & Brass Metronome 120BPM Acoustic Pulse
- **适用赛道**：剪辑节奏 / 叙事卡点 / 视听美学
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `metronome`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#92400e` `#f59e0b` `#ef4444` `#fbf7ef`
- **核心技术**：三维锥形胡桃木琴箱 + 24K金游码滑锁 + 120BPM往复声波光弧
- **画面描述**：立体锥形胡桃木机械节拍器金质游码滑锁至120拍，镀铬摆杆左右清脆往复摆动，每次到顶激起彩色声波光弧。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `brandPlate` | MAELZEL // 120 BPM ALLEGRO |
| `setTag` | 01 · 游码滑锁 120 BPM · 定准叙事脉搏 |
| `beatTag` | 02 · 拍拍精准卡点 · 牢牢锁住注意力！ |
| `kicker` | RHYTHMIC MASTERY · 叙事控场力 |
| `title` | 黄金节奏感 |
| `sub` | 卡准每一拍情绪点 · 让观众看到最后一秒 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 29 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 29 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 29 --verify --set title="你的主标题" sub="你的副标题"
```

## 代号 30 · 黄金箭羽三连贯靶（`archery-target`）

- **英文名**：3D Straw-Gold Tripod Target & 3-Arrow Bullseye Split
- **适用赛道**：精准定位 / 目标拆解 / 实战干货
- **默认规格**：`1920×1080` · `30fps` · **6s** · 运动模糊 `mb=4` · 引擎 `Canvas 2D` · 音效 `archery`
- **背景亮度**：浅底（叠加自定义水印建议用深色 Logo）
- **主题色板**：`#ef4444` `#2563eb` `#fbbf24` `#f9f7f0`
- **核心技术**：三维草编五环立靶 + 三支羽箭破空钉入与杆身阻尼震颤 + 十环金波
- **画面描述**：橡木三脚架托起厚实草编五环立体箭靶，红蓝两支羽箭破空试射校准后，纯金尾羽主箭正中十环金心并震起光环。
- **推荐抽帧秒数**：1.2s / 3.0s / 4.8s / 5.5s

| 参数键 (`--set`) | 默认值 |
| :--- | :--- |
| `shot1` | SHOT 01 · 快速试射 · 校准偏差 |
| `shot2` | SHOT 02 · 收窄范围 · 逼近靶心 |
| `shot3` | SHOT 03 · 黄金十环 · 一箭命中核心！ |
| `kicker` | PRECISION TARGETING · 精准破题 |
| `title` | 靶心方法论 |
| `sub` | 告别盲目试错 · 箭箭命中真正的核心问题 |
| `brand` | *(空 · 默认零水印)* |

```bash
node "$XM/make.js" preflight 30 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" still 30 5.2 --set title="你的主标题" sub="你的副标题"
node "$XM/make.js" style 30 --verify --set title="你的主标题" sub="你的副标题"
```
