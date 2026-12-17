// Regular hours and the 2026–27 holiday exceptions are shown separately when known.
window.food = [
  {
    id: 'fukutaro', name: '福太郎本店', ja: '福太郎 本店', city: '大阪', area: '难波', cat: '餐饮',
    badge: '葱烧 · 大阪烧', coords: [34.665600438004, 135.50454671711], minutes: 65,
    why: '看铁板师傅把满满一把葱压进薄饼，再点一份猪肉大阪烧，正好分着比较两种口感。',
    more: '12 月 30 日按平日营业是晚餐选项。12 月 31 日若想吃同品牌，官网列出梅田店营业至 17:00、高岛屋店至 18:00，均提前一小时截单。看准分店与到店时间。',
    hours: '平日 17:00–23:30；12/31–1/2 休业；1/3–4 按假日 12:00–23:30',
    closed: ['12/31', '1/1', '1/2'], price: '晚餐约 ¥2,000–2,999／人',
    access: '近铁日本桥站 4 号出口步行约 3 分钟 · 千日前 2-3-17',
    sources: [
      ['福太郎门店及跨年营业公告', 'https://2951.jp/'],
      ['食べログ · 口碑和预算', 'https://tabelog.com/osaka/A2701/A270202/27002665/'],
      ['Japan Eat Guide · 葱烧点单参考', 'https://japaneatguide.com/en/restaurants/osaka/namba/fukutaro-namba-honten_en/'],
      ['Yahoo! 地图', 'https://map.yahoo.co.jp/v3/place/wVkwyo1IJQA']
    ]
  },
  {
    id: 'mimiu-honmachi', name: '美美卯本町店', ja: '美々卯 本町店', city: '大阪', area: '本町', cat: '餐饮',
    badge: '乌冬锅 · 和食', coords: [34.684975, 135.498901], minutes: 75,
    why: '北御堂背后一锅清亮高汤，配自家制乌冬、蔬菜和海鲜，适合天冷时围桌慢慢吃。',
    more: '认准本町店。肥后桥总店在 12 月 30、31 日只售伴手礼，这家可以堂食。想吃轻一些，可看天妇罗荞麦面或虾天丼。',
    hours: '12/30 11:30–15:00；12/31 12:00–19:00；1/1–3 休业；1/4 11:30–21:00',
    closed: ['1/1', '1/2', '1/3'], price: '乌冬锅 ¥4,840，天妇罗荞麦面 ¥2,035',
    access: '本町站 2 号或 25 号出口步行约 3 分钟 · 本町 4-6-4',
    sources: [
      ['本町店 · 菜单及交通', 'https://mimiu.co.jp/pages/hommachi'],
      ['美美卯 · 年末年始公告', 'https://mimiu.co.jp/pages/year-end-holiday-hours'],
      ['Yahoo! 地图', 'https://map.yahoo.co.jp/v3/place/MN7nR1IKIJk']
    ]
  },
  {
    id: 'hanshin-ikayaki', name: '阪神名物鱿鱼饼', ja: '阪神名物 いか焼き', city: '大阪', area: '梅田', cat: '餐饮',
    badge: '站食 · 大阪小吃', coords: [34.70090374798, 135.49910276747], minutes: 20,
    why: '夹着细切鱿鱼的薄饼压得扁扁的，外带边走边吃，也可以点加蛋版「デラバン」。',
    more: '从阪神梅田本店地下 1 楼找 Snack Park。这里以站食和外带为主，适合转车或逛百货时补一口。跨年夜不要按平常的晚间收档时间去。',
    hours: 'Snack Park 通常 10:00–22:00；12/31 10:00–18:00；1/1–2 全馆休业',
    closed: ['1/1', '1/2'], price: '单份几百日元，以柜台价为准',
    access: '大阪梅田站一带 · 梅田 1-13-13 阪神梅田本店 B1F',
    sources: [
      ['阪神百货 · 楼层及年末年始公告', 'https://www.hanshin-dept.jp/hshonten/map/index.html'],
      ['阪神百货商品目录', 'https://catalog.hankyu-hanshin-dept.co.jp/hankyu/brand/?bd=hsb_ikayaki'],
      ['食べログ', 'https://tabelog.com/osaka/A2701/A270101/27105269/'],
      ['Yahoo! 地图', 'https://map.yahoo.co.jp/v3/place/bjjXEmaJPx2']
    ]
  },
  {
    id: 'daruma-dotonbori', name: '串炸达摩 · 道顿堀店', ja: '串かつだるま 道頓堀店', city: '大阪', area: '道顿堀', cat: '餐饮',
    badge: '大阪串炸', coords: [34.6687925, 135.502643], minutes: 55,
    why: '点几串炸牛肉、洋葱和莲藕，吃完直接走到河边看招牌，是道顿堀方便的一顿。',
    more: '节日繁忙期不接受预订，可以现场排队。店方要求每位成人至少点一杯饮料。现店地址是道顿堀 1-6-8，地图或点评遇到 1-6-4 是旧店。',
    hours: '平日 11:00–22:30；周末及假日 10:30–22:30；官网标注全年无休，跨年特例待核实',
    price: '店方参考 ¥1,500–2,500／人',
    access: '近铁日本桥站 Namba Walk 出口步行约 3 分钟 · 道顿堀 1-6-8',
    sources: [
      ['道顿堀店 · 门店规则', 'https://www.kushikatu-daruma.com/location/doutonbori'],
      ['Tripadvisor · 游客体验', 'https://www.tripadvisor.com/Restaurant_Review-g14135010-d3460447-Reviews-Ganso_Kushikatsu_Daruma_Dotombori-Dotombori_Chuo_Osaka_Osaka_Prefecture_Kinki.html'],
      ['Yahoo! 地图 · 现址', 'https://map.yahoo.co.jp/v3/place/6ILF00AkWkY']
    ]
  },
  {
    id: 'citybakery-nakanoshima', name: 'THE CITY BAKERY 中之岛', ja: 'ザ シティ ベーカリー 中之島フェスティバルプラザ', city: '大阪', area: '中之岛', cat: '餐饮',
    badge: '烘焙 · 轻午餐', coords: [34.693730837983, 135.4954897574], minutes: 35,
    why: '咸香的椒盐可颂、鸡蛋三明治和咖啡都能打包，适合逛完河边吃一顿轻午餐。',
    more: '店在西塔一楼，室内和露台都有座位。想外带可以先看柜台的现做三明治。12 月 31 日餐食最后点单 16:30，别把关门时间当作最后点餐。',
    hours: '12/30 08:00–20:00；12/31 08:00–18:00；1/1–2 休店',
    closed: ['1/1', '1/2'], price: '面包、三明治和饮品单点',
    access: '从渡边桥站往 Festival Tower West · 中之岛 3-2-4 西塔 1F',
    sources: [
      ['门店官网 · 年末年始营业', 'https://thecitybakery.jp/shop/nakanoshima'],
      ['Festival Plaza · 菜品', 'https://festivalplaza.jp/shop/detail/51'],
      ['食べログ · 门店体验', 'https://tabelog.com/osaka/A2701/A270102/27141229/'],
      ['Yahoo! 地图', 'https://map.yahoo.co.jp/v3/place/OVxk6RCQFPY']
    ]
  },
  {
    id: 'sala-motomachi', name: 'SALA 亚洲食堂', ja: '神戸アジアン食堂バル SALA', city: '神户', area: '元町', cat: '餐饮',
    badge: '泰式鸡饭 · 台湾小菜', coords: [34.688134, 135.187533], minutes: 50,
    why: '南京町旁的小食堂，水煮或炸鸡都能配香米，几个人可再分一盘台湾风小菜。',
    more: '从元町商店街拐进南京町的小巷，找食堂馆一楼。座位不多，食材用完可能提前结束，晚到建议电话确认。店家在食べログ标注只收现金。',
    hours: '12/31–1/1 休店；1/2–7 只做午餐，常规午市 11:30–15:00（14:30 截单）',
    closed: ['12/31', '1/1'], price: '午餐常见 ¥1,000–1,999／人',
    access: '元町站西口步行约 3 分钟 · 元町通 2-3-16 食堂馆 1F',
    sources: [
      ['SALA 年末年始公告', 'https://kobe-sala.asia/publication/%E5%B9%B4%E6%9C%AB%E5%B9%B4%E5%A7%8B%E3%81%AE%E5%96%B6%E6%A5%AD%E3%81%AB%E3%81%A4%E3%81%84%E3%81%A62026%E2%86%922027%E5%B9%B4/'],
      ['SALA 菜单', 'https://kobe-sala.asia/restaurant/'],
      ['食べログ', 'https://tabelog.com/hyogo/A2801/A280102/28046657/'],
      ['Yahoo! 地图', 'https://map.yahoo.co.jp/v3/place/JwYZy4OGDUk']
    ]
  },
  {
    id: 'grill-ippei-shinkaichi', name: 'Grill 一平新开地本店', ja: 'グリル一平 新開地本店', city: '神户', area: '新开地', cat: '餐饮',
    badge: '神户洋食 · 炸牛排', coords: [34.67777948789, 135.17023456747], minutes: 65,
    why: '到新开地老铺坐下来吃炸牛排或浓郁的哈亚西牛肉烩饭，感受神户日式洋食的底子。',
    more: '新开地本店比元町、三宫分店早开。午餐不接受预约，尽量避开正午排队。食べログ标注本店只收现金。',
    hours: '12/30–1/2 休店，1/3 恢复营业；常规午市 11:00–15:00（14:30 截单）',
    closed: ['12/30', '12/31', '1/1', '1/2'], price: '午餐参考 ¥2,000–2,999／人',
    access: '新开地站 3 号出口步行约 1–3 分钟 · 新开地 2-5-5 Rio Kobe 2F',
    sources: [
      ['新开地本店 · 地址及营业', 'https://grill-ippei.co.jp/shop/shinkaichi/'],
      ['2026–27 品牌休业公告', 'https://grill-ippei.co.jp/%E3%80%90%E5%B9%B4%E6%9C%AB%E5%B9%B4%E5%A7%8B%E3%81%AE%E5%96%B6%E6%A5%AD%E3%81%AE%E3%81%8A%E7%9F%A5%E3%82%89%E3%81%9B%F0%9F%8E%8D%E3%80%91/'],
      ['食べログ', 'https://tabelog.com/hyogo/A2801/A280109/28000390/'],
      ['Yahoo! 地图', 'https://map.yahoo.co.jp/v3/place/cRsY2MaDytk']
    ]
  },
  {
    id: 'maneki-ekisoba-piole', name: 'まねき 姬路站面', ja: 'まねきのえきそば ピオレ姫路おみやげ館店', city: '姬路', area: '姬路站', cat: '餐饮',
    badge: '站外快餐 · 和风汤面', coords: [34.8262735, 134.690672], minutes: 25,
    why: '用中式细面配日式高汤，再盖一块软天妇罗。等车或去姬路城前都能吃上一热碗。',
    more: '认准 Piole 的伴手礼馆美食区，这家在闸机外，不必买站台票。想正经吃一顿也能配迷你饭丼。节日按馆区截点走，别照搬站台店的营业时间。',
    hours: '通常 11:00–20:00；1/1 馆休；1/3 该美食区公布 11:00–19:00', closed: ['1/1'],
    price: '简餐约 ¥1,000 以内', access: 'JR 姬路站出闸即到 · 駅前町 188-1 Piole おみやげ館',
    sources: [
      ['Piole 门店页', 'https://www.jrw-urban.co.jp/piole-himeji/shopguide/515'],
      ['Piole 年末年始公告', 'https://www.jrw-urban.co.jp/storage/piole-himeji/notice/pdf/22616c4a5ea406bfb11a2190e74878cf.pdf'],
      ['姬路旅游局 · 姬路站美食', 'https://visit-himeji.com/wp/wp-content/uploads/2022/12/dnWXqI-1.pdf#page=21'],
      ['Yahoo! 地图', 'https://map.yahoo.co.jp/v3/place/nlGteW-Est2']
    ]
  },
  {
    id: 'tacopy-himeji', name: '姬路 TACOPY', ja: '姫路 タコピィ', city: '姬路', area: '姬路站', cat: '餐饮',
    badge: '姬路流章鱼烧', coords: [34.827691986966, 134.69132061851], minutes: 30,
    why: '松软章鱼烧先刷酱、再蘸鲣鱼高汤，是姬路自己的吃法，适合几人先分一份。',
    more: '站北侧地下街，第 5 番街。先买食券再取餐，座位是美食区形式。可搭配蛋包饭或炒面当午餐。2026–27 节日时段暂未取得分店公告，1 月 3 日出发前可打电话确认。',
    hours: '通常 10:00–20:00，年初时段待核实', price: '食べログ预算约 ¥1,000 以内',
    access: 'JR 姬路站北口步行约 1 分钟 · 駅前町 188-1 Grand Festa B1F',
    sources: [
      ['Grand Festa · 门店与招牌', 'https://himeji-festa.com/shop/detail/39'],
      ['食べログ', 'https://tabelog.com/hyogo/A2805/A280501/28028954/'],
      ['Tripadvisor · 游客体验', 'https://www.tripadvisor.jp/Restaurant_Review-g298191-d5461042-Reviews-Taccopy-Himeji_Hyogo_Prefecture_Kinki.html'],
      ['Yahoo! 地图', 'https://map.yahoo.co.jp/v3/place/lg_Sr512n0M']
    ]
  }
];
