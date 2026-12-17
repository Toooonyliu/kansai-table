// Durations are suggestions for a visit, excluding travel and queues.
// A pin can identify a landmark or a garden entrance rather than a camera position.
window.scenery = [
  {
    id: 'umeda', name: '梅田蓝天大厦 · 空中庭园', ja: '梅田スカイビル 空中庭園展望台',
    city: '大阪', area: '梅田', cat: '高空', badge: '日落与夜景',
    coords: [34.7053, 135.49014], minutes: 75,
    why: '先穿过悬在两座塔楼之间的玻璃扶梯，再上露天环廊拍淀川与落日。',
    more: '想拍建筑线条，可以在楼下抬头拍圆形天井。想拍城市变色，建议日落前留出排队时间。屋顶有风，冷了可以退回室内看景。元旦清晨的初日出另售专票，普通票适合白天或晚间。',
    hours: '通常 09:30–22:30，22:00 停止入场。跨年夜延时未确认。',
    price: '成人普通票 ¥2,000', access: 'JR 大阪站步行约 7 分钟，跟随空中庭园专用入口指示。',
    sources: [
      ['展望台营业与票价', 'https://www.skybldg.co.jp/observatory/information/'],
      ['官方步行图', 'https://www.skybldg.co.jp/access/'],
      ['Expedia 看点', 'https://www.expedia.com/Umeda-Sky-Building-Kita.d502153.Vacation-Attraction'],
      ['地图位置', 'https://mapcarta.com/36303006']
    ]
  },
  {
    id: 'umekita', name: '梅北公园 · 南园', ja: 'グラングリーン大阪 うめきた公園 サウスパーク',
    city: '大阪', area: '梅田', cat: '公园', badge: '建筑摄影',
    coords: [34.70346, 135.49246], minutes: 25,
    why: '大阪站旁的草坡和水景把高楼倒映在脚边，SANAA 的弧形屋顶也很上镜。',
    more: '时间短就留在南园，沿大屋顶找一条干净的曲线，把朋友放在画面边缘。水面平静时可压低镜头取倒影。草坡可能轮休养护，沿铺装步道也能拍。',
    hours: '公园全天开放。草坪、商店及部分设施另有时段。',
    price: '免费', access: '从 JR 大阪站往 Grand Green Osaka 南馆方向，找南园大屋顶。',
    sources: [
      ['园区建筑与地图', 'https://umekita.com/midori/map/'],
      ['开放说明', 'https://umekita.com/faq/'],
      ['Tripadvisor 游客照片', 'https://www.tripadvisor.com/Attraction_Review-g298566-d28742503-Reviews-Umekita_Park-Osaka_Osaka_Prefecture_Kinki.html'],
      ['地图位置', 'https://mapcarta.com/ja/W1147393995']
    ]
  },
  {
    id: 'nakanoshima-park', name: '中之岛公园 · 河畔步道', ja: '中之島公園 バラ園',
    city: '大阪', area: '中之岛', cat: '公园', badge: '河畔散步',
    coords: [34.69201, 135.50898], minutes: 35,
    why: '两条河夹着一座细长公园，适合沿水散步，拍石桥、狮子像和北滨的楼影。',
    more: '地图标在玫瑰园一带。冬天的看点是河景和建筑，玫瑰主要在春秋盛开。可以从难波桥的狮子石像取景，等一艘游船从桥下穿过。河面风大时，缩短到桥头一段就好。',
    hours: '公共园区全天开放', price: '免费',
    access: '京阪なにわ橋站出站可达，淀屋桥站步行至公园约 5 分钟。',
    sources: [
      ['大阪观光局 · 散步', 'https://discover.osaka-info.jp/jp/spots/nakanoshima-park'],
      ['玫瑰园与难波桥', 'https://osaka-info.jp/experience/ja/osaka/spot/244'],
      ['地图位置', 'https://mapcarta.com/ja/N4825353606']
    ]
  },
  {
    id: 'central-hall', name: '大阪市中央公会堂', ja: '大阪市中央公会堂',
    city: '大阪', area: '中之岛', cat: '观光', badge: '假期看外观',
    coords: [34.69326, 135.50371], minutes: 15,
    why: '红砖、铜绿色穹顶和拱窗很适合拍复古街景，沿河几步就能换个角度。',
    more: '建议从正面广场拍对称构图，再从栴檀木桥一侧拍红砖外墙与现代办公楼。跨年期间室内休馆，把这里当成河边的短暂停留点。',
    hours: '外观可从公共道路拍摄。馆内 12/28–1/4 休馆。',
    price: '外观免费', access: '淀屋桥站步行约 5 分钟，或从京阪なにわ橋站步行。',
    sources: [
      ['大阪市年末年始公告', 'https://www.city.osaka.lg.jp/seisakukikakushitsu/page/0000689295.html'],
      ['大阪观光局 · 建筑', 'https://osaka-info.jp/special/universal/tourism/'],
      ['地图位置', 'https://mapcarta.com/ja/N5961167705']
    ]
  },
  {
    id: 'ebisubashi', name: '道顿堀 · 戎桥河岸', ja: '道頓堀グリコサイン・戎橋',
    city: '大阪', area: '难波', cat: '观光', badge: '霓虹街拍',
    coords: [34.66893, 135.50106], minutes: 20,
    why: '戎桥能拍到跑步人招牌，换到河岸低处，游船灯光和霓虹倒影会一起入镜。',
    more: '地图标在格力高招牌。桥面人多时可从桥东侧斜坡下到河岸步道，再找角度拍合影。跨年夜以现场人流管制为准，想轻松拍照可选其他晚间。',
    hours: '室外街区。招牌通常在日落约半小时后亮灯，节日以现场为准。',
    price: '免费', access: '地铁难波站往道顿堀、戎桥方向，步行到沿河步道。',
    sources: [
      ['大阪观光局 · 取景点', 'https://osaka-info.jp/special/universal/course03/'],
      ['格力高点灯说明', 'https://www.glico.com/jp/newscenter/pressrelease/8077/'],
      ['中文难波指南', 'https://osaka.letsgojp.com/archives/770570/'],
      ['地图位置', 'https://mapcarta.com/N3507545614']
    ]
  },
  {
    id: 'parks', name: '难波 Parks 屋顶花园', ja: 'なんばパークス パークスガーデン',
    city: '大阪', area: '难波', cat: '公园', badge: '冬季灯饰',
    coords: [34.66153, 135.50198], minutes: 35,
    days: ['12/30', '1/2', '1/3', '1/4', '1/5', '1/6'],
    why: '沿层层退台的屋顶花园看灯海，八楼草地有星光投影，适合拍夜间人像。',
    more: '冬季「なんば光旅」持续到 2027/2/14。想少爬楼，可先上八楼，再顺着弧形露台往下散步。12/31 和元旦两天花园随商场关闭，12/30 晚上或 1/4 回大阪后更合适。',
    hours: '花园 10:00–24:00，灯饰约 17:00 开始。12/31、1/1 休馆。',
    price: '免费', access: '南海难波站直通，跟随 Parks Garden 指示。',
    sources: [
      ['年末年始休馆公告', 'https://nambaparks.com/new/493'],
      ['花园开放说明', 'https://nambaparks.com/garden'],
      ['南海 · 冬季灯饰', 'https://www.nankai.co.jp/news/261030.html'],
      ['中文屋顶花园介绍', 'https://osaka.letsgojp.com/archives/746125/'],
      ['地图位置', 'https://mapcarta.com/ja/N5704362620']
    ]
  },
  {
    id: 'shinsekai', name: '新世界 · 通天阁本通', ja: '通天閣本通商店街・通天閣',
    city: '大阪', area: '新世界', cat: '观光', badge: '昭和街拍',
    coords: [34.65254, 135.50631], minutes: 35,
    why: '从惠美须町方向望过去，商店招牌一路延伸到通天阁，傍晚尤其有层次。',
    more: '地图标在塔下。从本通商店街朝塔拍，用两倍焦距让招牌和塔看起来更紧凑。夕阳刚落时天空还带蓝色，适合拍亮起的街灯。想换口味就往南找将将横丁的串炸店。',
    hours: '街道可自由散步，店铺各自营业。年末年始开店数待确认。',
    price: '街拍免费，登塔另购票', access: '大阪地铁惠美须町站 3 号出口即是本通商店街。',
    sources: [
      ['大阪观光局 · 通天阁本通', 'https://osaka-info.jp/experience/ja/osaka/spot/607'],
      ['将将横丁', 'https://osaka-info.jp/spot/janjan-yokocho-alley/'],
      ['地图位置', 'https://mapcarta.com/W254319878']
    ]
  },
  {
    id: 'harukas', name: '阿倍野 HARUKAS 300', ja: 'ハルカス300 展望台',
    city: '大阪', area: '天王寺', cat: '高空', badge: '室内观景',
    coords: [34.64598, 135.51352], minutes: 60,
    why: '六十楼的落地玻璃让整座大阪铺在脚下，冬天想看远景又怕冷时尤其合适。',
    more: '在室内回廊先找天王寺公园和通天阁，再换方向看远处的城市边缘。入夜后把手机靠近玻璃，用深色衣物挡住身后反光。元旦清晨另有初日出专场，普通票时段请复核。',
    hours: '通常 09:00–22:00，21:30 停止入场。元旦早场另售。',
    price: '成人当日 ¥2,200，官网预售 ¥1,980', access: '天王寺站或大阪阿部野桥站，先到 16 楼展望台入口。',
    sources: [
      ['官方营业与票价', 'https://www.abenoharukas-300.jp/observatory/information.html'],
      ['楼层与入口', 'https://www.abenoharukas-300.jp/observatory/guide.html'],
      ['元旦特别营业', 'https://www.abenoharukas-300.jp/observatory/index.html'],
      ['Tripadvisor 评价', 'https://www.tripadvisor.com/Attraction_Review-g298566-d9606157-Reviews-Harukas_300_Observation_Deck-Osaka_Osaka_Prefecture_Kinki.html'],
      ['地图位置', 'https://mapcarta.com/ja/N4807613474']
    ]
  },
  {
    id: 'tenshiba', name: '天王寺公园 · てんしば', ja: '天王寺公園 てんしば',
    city: '大阪', area: '天王寺', cat: '公园', badge: '短暂停留',
    coords: [34.64864, 135.51099], minutes: 25,
    why: '在天王寺站旁找块草地歇脚，回望阿倍野高楼，能拍到很有尺度感的人像。',
    more: '从站口向公园深处走一段再回头，用草地做前景，把同行朋友和整座高楼放进同一张照片。园内有咖啡店，节日请先确认营业。美术馆和动物园各有独立安排。',
    hours: '入口区通常 07:00–22:00，年末年始及店铺时段待核。',
    price: '入口区免费', access: 'JR 或地铁天王寺站，沿天王寺公园指示前往。',
    sources: [
      ['公园开放与交通', 'https://www.tennoji-park.jp/access'],
      ['大阪市公园介绍', 'https://parksgreenery.city.osaka.lg.jp/article/parks-tennnoji/'],
      ['地图位置', 'https://mapcarta.com/ja/W579430110']
    ]
  },
  {
    id: 'osaka-castle', name: '大阪城公园 · 护城河', ja: '大阪城公園・大阪城天守閣',
    city: '大阪', area: '大阪城', cat: '公园', badge: '城郭摄影',
    coords: [34.68729, 135.52581], minutes: 75,
    why: '隔着护城河拍石垣、树影和天守阁，想找开阔的户外景色时值得专程走一圈。',
    more: '地图标在天守阁前。想要有水面的构图，先停在护城河边再往里走。公园范围很大，来回车站也要留时间。12/28 至 1/1 天守阁及丰臣石垣馆休馆，这几天以户外散步为主。',
    hours: '公园全天开放。天守阁 12/28–1/1 休馆，通常 09:00–18:00，17:30 停止入场。',
    price: '公园免费，天守阁成人 ¥1,200', access: 'JR 大阪城公园站或森之宫站，入园后继续步行。',
    sources: [
      ['大阪市年末年始公告', 'https://www.city.osaka.lg.jp/seisakukikakushitsu/page/0000689295.html'],
      ['公园开放说明', 'https://www.osakacastlepark.jp/articles/detail.html?id=3'],
      ['天守阁票价', 'https://osakacastle.net/guide/'],
      ['地图位置', 'https://mapcarta.com/ja/N4074519701']
    ]
  },
  {
    id: 'meriken', name: '美利坚公园 · 神户港', ja: 'メリケンパーク',
    city: '神户', area: '神户港', cat: '公园', badge: '海港夜景',
    coords: [34.68324, 135.18833], minutes: 40,
    why: '一张照片收进红色港塔和白帆般的海洋博物馆，海边还有 BE KOBE 字样可合影。',
    more: '傍晚到海边能同时拍到天色变化和第一批灯光。字母装置若排队，沿岸找塔和水面的倒影也很好看。神户港周末花火按指定日期举办，目前公布的日程里没有 1/2–1/4。',
    hours: '室外散步。活动布置及临时管制以现场为准。',
    price: '免费', access: '地铁海岸线港元町站步行约 10 分钟，或搭环线巴士到メリケンパーク。',
    sources: [
      ['神户观光局 · 海港', 'https://www.feel-kobe.jp/facilities/0000000144/'],
      ['官方花火日程', 'https://www.kobe-meriken.or.jp/event/weekend-hanabi/'],
      ['Expedia 港口夜拍参考', 'https://www.expedia.com/things-to-do/kobe-private-twilight-harbor-night-photo-walk.a52957784.activity-details'],
      ['地图位置', 'https://mapcarta.com/W529083594']
    ]
  },
  {
    id: 'port-tower', name: '神户港塔', ja: '神戸ポートタワー',
    city: '神户', area: '神户港', cat: '高空', badge: '年初照常开放',
    coords: [34.68263, 135.18672], minutes: 50,
    why: '从港口高处望向六甲山，能看清神户街区如何沿着山与海之间的窄带延伸。',
    more: '想拍港塔本身就去旁边的美利坚公园，想看港湾全景再选登塔。门票按入场时段出售，现场只卖余票。展望楼层之间需要走楼梯，屋顶视天气开放。低层 Port Terrace 于 1/4–1/7 休业。',
    hours: '展望层年末年始正常营业，09:00–23:00，22:30 停止入场。',
    price: '成人展望层 ¥1,000，含屋顶 ¥1,200', access: '港元町站 2 号出口步行约 5 分钟，或元町站西口步行约 15 分钟。',
    sources: [
      ['港塔年末年始公告', 'https://www.kobe-port-tower.com/'],
      ['官方分时票', 'https://www.kobe-port-tower.com/ticket/'],
      ['地图位置', 'https://mapcarta.com/W99457921']
    ]
  },
  {
    id: 'kitano', name: '北野坂 · 风见鸡馆', ja: '神戸北野異人館 風見鶏の館',
    city: '神户', area: '北野', cat: '观光', badge: '洋馆街拍',
    coords: [34.70138, 135.1895], minutes: 50,
    why: '北野坡道尽头是红砖洋馆和屋顶风向鸡，适合慢慢走、拍建筑细节与街景人像。',
    more: '想少走上坡，可坐巴士到北野异人馆，再沿坡往三宫方向逛。只拍外观就能感受气氛，想看内部木作再买门票。馆内可手持拍摄，禁止脚架、自拍杆和长时间占位。',
    hours: '通常 09:00–17:00，16:45 停止入馆。1 月例休为 1/19，临时变更看官网。',
    price: '外观免费，成人入馆 ¥500', access: '三宫站向北步行约 15 分钟，或 City Loop 北野異人館站步行约 5 分钟。',
    sources: [
      ['风见鸡馆公告', 'https://kobe-kazamidori.com/'],
      ['门票与拍摄须知', 'https://kobe-kazamidori.com/guide/'],
      ['交通', 'https://kobe-kazamidori.com/access/'],
      ['地图位置', 'https://mapcarta.com/ja/W302852228']
    ]
  },
  {
    id: 'kokoen', name: '好古园', ja: '姫路城西御屋敷跡庭園 好古園',
    city: '姬路', area: '姬路城', cat: '公园', badge: '日式庭园',
    coords: [34.83706, 134.69041], minutes: 50,
    why: '姬路城西侧的九座小庭园里，木廊、锦鲤和池水构成安静的日式画面。',
    more: '地图标的是售票处。想拍人像就让木廊框住庭景，拍细节可以等锦鲤游过倒影。如果当天还想去书写山，先看缆车班次和回程时间，再决定要不要进园。',
    hours: '09:00–17:00，16:30 停止入园。年末休园日为 12/29、12/30。',
    price: '成人 ¥400，姬路城与好古园联票 ¥2,600', access: '姬路站步行约 15 分钟，或姬路城大手前門前站下车步行约 5 分钟。',
    sources: [
      ['好古园开放及票价', 'https://www.himeji-machishin.jp/ryokka/kokoen/guidance/index.html'],
      ['官方交通图', 'https://himeji-machishin.jp/ryokka/kokoen/traffic/index.html'],
      ['姬路观光局中文导览', 'https://visit-himeji.com/wp/wp-content/uploads/2023/01/77290c3ebdf3b58d6727882b1fc4f401.pdf#page=4'],
      ['Tripadvisor 游客照片', 'https://www.tripadvisor.com/Attraction_Review-g298191-d550724-Reviews-Koko_en-Himeji_Hyogo_Prefecture_Kinki.html'],
      ['地图位置', 'https://mapcarta.com/ja/N13347361351']
    ]
  }
];
