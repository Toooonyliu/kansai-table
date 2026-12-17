// Opening and event times are JST. "minutes" is an optional visit-length
// estimate for browsing, never a booking or an arrival time.
window.culture = [
  {
    id: 'midosuji', name: '御堂筋灯饰', ja: '御堂筋イルミネーション',
    city: '大阪', area: '本町', cat: '限定', coords: [34.6838466, 135.5006823],
    days: ['12/30', '12/31'], badge: '想去 · 日期待定', minutes: 40,
    why: '约四公里的银杏大道披上灯光。挑一段散步，拍车流、树影和街角橱窗。',
    more: '两晚都能看，31 日是最后一晚。范围从阪神前路口延伸到难波西口，图钉标在中段的御堂筋线本町站。想拍街景可从路口侧面取景，顺着亮灯的树往心斋桥方向走一段，累了随时进地铁。',
    hours: '12/30、31 约 17:00–次日 01:00', price: '户外免费',
    access: '御堂筋线本町站，心斋桥、难波站也可中途加入',
    sources: [
      ['大阪光之飨宴 2026', 'https://hikari-kyoen.com/core/midosuji/'],
      ['樂吃購！日本', 'https://osaka.letsgojp.com/archives/701314/'],
      ['本町站位置', 'https://mapfan.com/spots/SCH%2CJ%2CGBT']
    ]
  },
  {
    id: 'sunrise', name: '梅田蓝天大厦 · 初日出', ja: '梅田スカイビル 空中庭園展望台',
    city: '大阪', area: '梅田', cat: '限定', coords: [34.7053, 135.49014],
    days: ['1/1'], badge: '需专票 · 余票待查', minutes: 120,
    why: '在 173 米高的空中庭园看太阳越过生驹山脉，喝一碗热红豆汤迎新年。',
    more: '限定 250 人，官方预告 12/15 中午起在 Asoview 先到先得。先查四张同场余票，再决定要不要早起。含限定御朱印纸和蕨饼。屋顶风大，云层也可能挡住日出；活动照常举行时，天气原因不退款。',
    hours: '1/1 特别场 06:00–08:00', price: '¥6,600／人 · 仅限网络专票',
    access: 'JR 大阪站步行约 7 分钟，走空中庭园专用入口',
    sources: [
      ['Asoview 查票', 'https://www.asoview.com/item/ticket/ticket0000060681/'],
      ['2027 初日出公告', 'https://www.skybldg.co.jp/new/2494.html'],
      ['展望台入口', 'https://www.skybldg.co.jp/observatory/information/'],
      ['Expedia', 'https://www.expedia.com/Umeda-Sky-Building-Kita.d502153.Vacation-Attraction']
    ]
  },
  {
    id: 'tenmangu', name: '大阪天满宫', ja: '大阪天満宮',
    city: '大阪', area: '南森町', cat: '寺社', coords: [34.69605, 135.51312],
    minutes: 45,
    why: '想感受大阪街坊过年的热闹，来学问之神的庭院求签，再逛天神桥筋商店街。',
    more: '京阪 2027 指南列出元旦零点开门，1/1–3 有巫女奉纳初神乐，受理时段为 00:00–03:00、09:00–18:00。元旦上午适合看仪式，想避开人潮拍建筑可选年前白天。若只选一处市中心初诣，这里交通方便；想听除夜钟则选天王寺区的四天王寺。',
    hours: '平日约 06:00–18:00 · 元旦 00:00 开门，闭门待社方公告',
    price: '境内免费 · 初神乐奉纳 ¥2,000', access: 'JR 大阪天满宫站或地铁南森町站步行约 5 分钟',
    sources: [
      ['京阪初诣 2027', 'https://www.keihan.co.jp/hatsumoude/spot/osakatenmangu.html'],
      ['大阪天满宫公告', 'https://osakatemmangu.or.jp/'],
      ['平日参拜', 'https://www.keihan.co.jp/visiting/spot/detail/091.html'],
      ['交通地图', 'https://osakatemmangu.or.jp/access']
    ]
  },
  {
    id: 'shitennoji', name: '四天王寺', ja: '和宗総本山 四天王寺',
    city: '大阪', area: '天王寺', cat: '寺社', coords: [34.6539, 135.51645],
    minutes: 65,
    why: '白天从回廊取景拍五重塔，除夕可静听钟声，零点后还有机会亲手撞钟。',
    more: '想拍对称的中轴建筑，留出白天看中心伽蓝。寺方列出 12/31 晚 23:00 发除夜钟整理券，23:30 开始，名额有限。没领到也可约零点至 03:00 在北钟堂、鼓楼依次撞开运钟或招福钟。请保持安静。元旦起宝物馆还有「祈祷之美」新春展。',
    hours: '殿外全天 · 冬季殿内 08:30–16:00，元旦 08:30 开堂',
    price: '境内免费 · 中心伽蓝 ¥500，宝物馆另付 ¥500', access: '谷町线四天王寺前夕阳丘站步行约 5 分钟',
    sources: [
      ['寺方除夜钟指南', 'https://www.shitennoji.or.jp/除夜の鐘-招福の鐘-開運の鐘/'],
      ['参拜与新春展', 'https://www.shitennoji.or.jp/admission.html'],
      ['大阪旅游局', 'https://www.e-pass.osaka-info.jp/jp/facility/detail?id=15']
    ]
  },
  {
    id: 'hozenji', art: 7, name: '法善寺与法善寺横丁', ja: '水掛不動尊 法善寺',
    city: '大阪', area: '难波', cat: '寺社', coords: [34.66802, 135.50242],
    minutes: 25,
    why: '从难波霓虹拐进灯笼小巷，看看覆满青苔的水挂不动尊，适合晚饭前后顺路走走。',
    more: '想短暂停留选这里。参拜者向青苔石像浇水许愿，街拍可把镜头转向横丁的灯笼和石板路，避开参拜者的正脸。夜里能参拜，想求御朱印或买御守则要在白天来。横丁各店跨年营业另查。',
    hours: '境内全天 · 授与所通常 10:00–18:00', price: '参拜免费',
    access: '难波地下街 Namba Walk B16 出口向北约 1 分钟',
    sources: [
      ['Tripadvisor 夜景体验', 'https://www.tripadvisor.com/Attraction_Review-g14134988-d2710498-Reviews-Hozenji_Yokocho-Namba_Chuo_Osaka_Osaka_Prefecture_Kinki.html'],
      ['Expedia 街区介绍', 'https://www.expedia.com/things-to-do/explore-osaka-highlights-4hrs-guide-born-raised-in-osaka.a48640990.activity-details'],
      ['じゃらん', 'https://www.jalan.net/kankou/spt_27128aj2202022916/'],
      ['法善寺官网', 'https://www.houzenji.jp/'],
      ['大阪观光局', 'https://osaka-info.jp/spot/gastronomy-hozenjiyokocho/'],
      ['Tripadvisor 街巷点评', 'https://www.tripadvisor.com/Attraction_Review-g14134988-d2710498-Reviews-Hozenji_Yokocho-Namba_Chuo_Osaka_Osaka_Prefecture_Kinki.html'],
      ['Expedia', 'https://www.expedia.com/Hozenji-Yokocho-Alley-Minami.d6246605.Vacation-Attraction']
    ]
  },
  {
    id: 'sumiyoshi', name: '住吉大社', ja: '住吉大社',
    city: '大阪', area: '住吉', cat: '寺社', coords: [34.61247, 135.49308],
    minutes: 75,
    why: '朱红反桥和四栋国宝本殿值得专程去拍。想体验大规模初诣，就多留些排队时间。',
    more: '喜欢建筑和倒影，建议年前白天去，从桥侧拍弧线与水面。元旦人潮集中，适合愿意专门留半天感受新年气氛的人。社方初诣页面目前仍标注 2026 年，出发前请复核 2027 年开门、摊位和交通管制。',
    hours: '冬季通常 06:30–17:00 · 新年特例待核', price: '参拜免费',
    access: '南海本线住吉大社站向东约 3 分钟，或阪堺线住吉鸟居前站',
    sources: [
      ['社方初诣页 · 请核年份', 'https://sumiyoshitaisha.net/newyear/'],
      ['平日参拜', 'https://sumiyoshitaisha.net/faq/'],
      ['交通', 'https://www.sumiyoshitaisha.net/access/index.html'],
      ['建筑与国宝', 'https://japanheritage.jp/ja/osaka/heritage/sumiyoshi-taisha/main-hall']
    ]
  },
  {
    id: 'usj', name: '环球影城跨年花火', ja: 'ユニバーサル・スタジオ・ジャパン',
    city: '大阪', area: '大阪湾', cat: '限定', coords: [34.665469, 135.433112],
    days: ['12/31'], badge: '低优先 · 需专票', minutes: 180,
    why: '约五千发花火点亮跨年夜。适合愿意专程去乐园、把整晚留给倒数的人。',
    more: '园内倒数须持 Party Pass，12/31 19:00 起可入园。仅为看烟花也要考虑进出园排队、深夜返程与额外票价，临时起意可优先看市中心的御堂筋灯饰。图钉标示乐园，具体观赏区请看园方活动地图。',
    hours: '跨年倒数 12/31 23:50–1/1 00:05', price: '专用 Party Pass ¥16,900／人 · 余票待查',
    access: 'JR 梦咲线 Universal City 站，回程请核当晚班次',
    sources: [
      ['USJ 倒数活动', 'https://www.usj.co.jp/web/ja/jp/events/countdown-2027/no-limit-countdown-2027'],
      ['园方时刻与地图', 'https://www.usj.co.jp/web/ja/jp/events/countdown-2027/no-limit-countdown-2027/schedule'],
      ['Party Pass', 'https://www.usj.co.jp/web/ja/jp/events/countdown-2027/no-limit-countdown-2027/tickets/26OCT0401']
    ]
  },
  {
    id: 'minatogawa', name: '湊川神社初诣', ja: '湊川神社',
    city: '神户', area: '神户站', cat: '寺社', coords: [34.68155, 135.17548],
    days: ['1/2', '1/3', '1/4'], badge: '新春限定 · 待选', minutes: 50,
    why: '1 月 2 日能亲临新年首次供祭。晚点到也有金印御朱印和参道小吃摊。',
    more: '1/2 的初日供祭对公众开放，想看献米、酒等供品的仪式，须在 09:00 前到社务所大厅集合。中午前后可能限流，想悠闲逛摊位可下午再来。新年摊位预计到 1/5 左右，1 月御朱印会加盖金印。1/4 上午也是备选。',
    hours: '1/2 06:30–20:00 · 1/3 至 19:00 · 1/4 至 18:00，均 06:30 开门',
    price: '参拜免费 · 御朱印、祈祷另计', access: 'JR 神户站向北步行约 3 分钟',
    sources: [
      ['神社初诣公告 2027', 'https://www.minatogawajinja.or.jp/event/8055/'],
      ['神社交通', 'https://www.minatogawajinja.or.jp/access/']
    ]
  },
  {
    id: 'castle', name: '姬路城', ja: '姫路城',
    city: '姬路', area: '姬路城', cat: '观光', coords: [34.83944, 134.69389],
    minutes: 120,
    why: '沿大手前通看白鹭城渐渐靠近，进城后能拍到白墙、瓦顶和层层交错的屋脊。',
    more: '想登大天守尽量早到，1/3 可能视排队情况提前开门。门前有一对新年巨型门松，三之丸广场适合拍全景。登楼需脱鞋，木阶陡，冬天穿厚袜会舒服些。如果还想上书写山，先对照下山末班缆车再决定是否入城。',
    hours: '1/3 09:00–17:00 · 16:00 最后入城', price: '一般成人 ¥2,500 · 未满 18 岁免费',
    access: 'JR 姬路站北口沿大手前通步行约 20 分钟',
    sources: [
      ['姬路市年末年始公告', 'https://www.city.himeji.lg.jp/shisei/0000034820.html'],
      ['姬路城票价', 'https://www.city.himeji.lg.jp/castle/0000007671.html'],
      ['Tripadvisor 参观体验', 'https://www.tripadvisor.com/Attraction_Review-g298191-d320231-Reviews-Himeji_Castle-Himeji_Hyogo_Prefecture_Kinki.html']
    ]
  },
  {
    id: 'engyoji', name: '书写山圆教寺', ja: '書寫山圓教寺',
    city: '姬路', area: '书写山', cat: '寺社', coords: [34.891139, 134.658139],
    minutes: 150,
    why: '缆车上山后穿过杉林，沿木造摩尼殿和三座大堂找电影般的取景角度。',
    more: '寺院和山林足够单独留半天。山上站到摩尼殿约 1 公里，步行约 15–20 分钟，另有往返接驳车 ¥500。要拍三座大堂还需继续走，记得给下山留时间。地图标在山上寺院，打车应输入「書写山ロープウェイ 山麓駅」。',
    hours: '1/3 缆车 08:30–17:00 · 各堂时间另核', price: '入山 ¥800 · 成人缆车往返 ¥1,200',
    access: '姬路站搭神姬巴士约 30 分钟至书写缆车站，缆车约 4 分钟',
    sources: [
      ['寺方新年缆车公告', 'https://shosha.or.jp/news/news-detail.php?id=3'],
      ['寺方交通与费用', 'https://www.shosha.or.jp/access/'],
      ['缆车时刻票价', 'https://www.mt-shosha.info/category/charge/index.html']
    ]
  }
];
