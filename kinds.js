// Classify saved places on this device. No imported names are stored here.
window.PlaceKind = (() => {
  'use strict';

  const artById = {
    'atago-tokyo':'p5', 'toranomon-cafe':'p2', 'azabudai-hills':'h3', 'tokyo-tower':'h2', 'tokyo-garden':'p8',
    shibaken:'s3', tables:'d9', 'tottotto-namba':'d10', setsugetsuka:'s5', ishida:'s6',
    fukutaro:'d0', 'mimiu-honmachi':'d1', 'hanshin-ikayaki':'d2', 'daruma-dotonbori':'d3',
    'citybakery-nakanoshima':'d4', 'sala-motomachi':'d5', 'grill-ippei-shinkaichi':'d6',
    'maneki-ekisoba-piole':'d7', 'tacopy-himeji':'d8',
    lv:'o0', 'lv-namba':'o1', hankyu:'o2', issey:'o3', beams:'o4', jam:'o5',
    jazzontop:'o6', nayuta:'o7', goodman:'o8', sone:'o9',
    lilo:'d11', wad:'d12', kitahama:'d13', nishimura:'d14', ritz:'d15',
    umeda:'o14', umekita:'l0', 'nakanoshima-park':'l1', 'central-hall':'l2',
    ebisubashi:'l3', parks:'l4', shinsekai:'l5', harukas:'o15', tenshiba:'l6',
    'osaka-castle':'l7', meriken:'s1', 'port-tower':'l8', kitano:'l9', kokoen:'l10',
    midosuji:'o12', sunrise:'o13', tenmangu:'s7', shitennoji:'l11', hozenji:'l12',
    sumiyoshi:'l13', usj:'o11', minatogawa:'l14', castle:'s2', engyoji:'s8'
  };
  const kindByCategory = {
    寺社:'神社寺院', 高空:'高空观景', 逛店:'购物', 茶咖:'咖啡甜点',
    餐饮:'餐厅', 公园:'公园庭园', 限定:'节庆活动', 观光:'景点'
  };

  const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().trim();
  const compact = value => normalize(value).replace(/[^\p{L}\p{N}]/gu,'');

  function guideMatch(name) {
    const key = compact(name);
    if (key.length < 2) return undefined;
    const guides = [window.tokyoGuide,window.scenery,window.dining,window.food,window.lifestyle,window.culture].flatMap(rows => rows || []);
    return guides.find(place => [place.name,place.ja].some(label => compact(label) === key));
  }

  // Recognizable aliases for places already in the public guide. More specific events come first.
  const guideAliases = [
    [/^(?:shibaken|シバケン)$/i, '炸猪排', 's3'],
    [/\bishidaya\b.*\bkitanozaka\b/i, '涮锅寿喜烧', 's6'],
    [/^(?:himeji )?tacopy$/i, '章鱼烧', 'd8'],
    [/梅田.*初日出|umeda sky.*sunrise/i, '节庆活动', 'o13'],
    [/御堂筋.*(?:灯饰|点灯|イルミ)|midosuji.*illumination/i, '节庆活动', 'o12'],
    [/姫路城|姬路城|himeji castle/i, '景点', 's2'],
    [/大阪城|osaka castle/i, '景点', 'l7'],
    [/書寫山|书写山|書写山|圓教寺|圆教寺|円教寺|engy[oō]ji/i, '神社寺院', 's8'],
    [/大阪天満宮|大阪天滿宮|大阪天满宫|osaka tenmang[uū]/i, '神社寺院', 's7'],
    [/四天王寺|shitenn[oō]ji/i, '神社寺院', 'l11'],
    [/法善寺|h[oō]zenji/i, '神社寺院', 'l12'],
    [/住吉大社|sumiyoshi taisha/i, '神社寺院', 'l13'],
    [/湊川神社|凑川神社|minatogawa shrine/i, '神社寺院', 'l14'],
    [/梅田スカイビル|梅田蓝天大厦|umeda sky building|kuch[uū] teien/i, '高空观景', 'o14'],
    [/ハルカス|harukas/i, '高空观景', 'o15'],
    [/通天閣|通天阁|ts[uū]tenkaku/i, '高空观景', 'l5'],
    [/神戸ポートタワー|神户港塔|kobe port tower/i, '高空观景', 'l8'],
    [/メリケンパーク|美利坚公园|meriken park/i, '公园庭园', 's1'],
    [/うめきた公園|梅北公园|umekita park/i, '公园庭园', 'l0'],
    [/中之島公園|中之岛公园|nakanoshima park/i, '公园庭园', 'l1'],
    [/中央公会堂|osaka central public hall/i, '景点', 'l2'],
    [/戎橋|戎桥|ebisubashi|glico sign/i, '景点', 'l3'],
    [/パークスガーデン|难波.*屋顶花园|parks garden/i, '公园庭园', 'l4'],
    [/てんしば|tenshiba/i, '公园庭园', 'l6'],
    [/風見鶏の館|风见鸡馆|weathercock house/i, '景点', 'l9'],
    [/好古園|好古园|k[oō]ko[- ]?en/i, '公园庭园', 'l10']
  ];

  const specificTypes = [
    [/福太郎本店|fukutaro honten|お好み焼|大阪烧|大阪燒|ねぎ焼|葱烧|okonomiyaki|negiyaki/i, '大阪烧', 'd0'],
    [/うどんすき|乌冬锅|烏冬鍋|udon hot.?pot/i, '乌冬锅', 'd1'],
    [/いか焼|鱿鱼饼|ikayaki/i, '鱿鱼饼', 'd2'],
    [/串揚|串かつ|串カツ|串炸|kushikatsu|kushiage/i, '串炸', 'd3'],
    [/クロワッサン|可颂|可頌|croissant|boulangerie|bakery|ベーカリー|面包店|麵包店/i, '烘焙', 'd4'],
    [/カオマンガイ|泰式鸡饭|chicken rice|khao man gai/i, '鸡饭', 'd5'],
    [/牛カツ|牛かつ|牛勝|牛カツレツ|ビフカツ|炸牛排|gy[uū]katsu|beef cutlet/i, '炸牛排', 'd6'],
    [/えきそば|天ぷらそば|天妇罗荞麦|温荞麦|tempura soba|ekisoba/i, '荞麦面', 'd7'],
    [/たこ焼|タコ焼|明石焼|章鱼烧|章魚燒|takoyaki|akashiyaki/i, '章鱼烧', 'd8'],
    [/パンケーキ|ホットケーキ|松饼|鬆餅|pancakes?\b|hotcakes?\b/i, '松饼', 'd9'],
    [/炭火.*(?:魚|鱼|海鮮|海鲜)|焼き魚|焼魚|烤鱼|grilled fish/i, '炭火海鲜', 'd10'],
    [/自家焙煎|coffee roaster|pour.?over|手冲咖啡|手沖咖啡/i, '咖啡甜点', 'd11'],
    [/抹茶|matcha|日本茶|茶寮/i, '日式茶饮', 'd12'],
    [/afternoon tea|アフタヌーンティー|下午茶/i, '下午茶', 'd13'],
    [/カスタードプリン|布丁|purin\b|pudding\b|flan\b/i, '布丁', 'd14'],
    [/いちごタルト|苺タルト|草莓塔|berry tart/i, '甜点', 'd15'],
    [/とんかつ|トンカツ|豚カツ|炸猪排|炸豬排|tonkatsu|pork cutlet|pork katsu/i, '炸猪排', 's3'],
    [/かつ丼|カツ丼|カツドン|猪排盖饭|katsu[ -]?don/i, '猪排盖饭', 's3'],
    [/しゃぶしゃぶ|すき焼|スキヤキ|涮锅|寿喜烧|壽喜燒|shabu.?shabu|sukiyaki/i, '涮锅寿喜烧', 's6'],
    [/鉄板焼|铁板烧|鐵板燒|teppanyaki/i, '铁板烧', 's5'],
    [/焼肉|燒肉|烤肉|牛排|ステーキ|yakiniku|steak|wagy[uū]/i, '牛肉料理', 'p3'],
    [/焼き鳥|焼鳥|串焼|串巻|串燒|串烧|yakitori|kushiyaki/i, '炭火串烧', 'p4'],
    [/鮨|鮓|寿司|壽司|すし|スシ|sushi/i, '寿司', 'p0'],
    [/花火|烟花|煙花|fireworks/i, '节庆活动', 'o11'],
    [/ジャズ|爵士|jazz/i, '爵士', 'o6'],
    [/カクテル|鸡尾酒|雞尾酒|cocktail/i, '酒吧', 'o7'],
    [/古着|古著|vintage clothing|second.?hand clothing|thrift shop/i, '古着', 'o5']
  ];

  const broadTypes = [
    [/結婚式場|婚礼场地|wedding venue/i, '活动场地', 'pin'],
    [/旅館|ホテル|酒店|旅店|宿泊|民宿|hotel\b|ryokan\b|inn\b/i, '住宿', 'p7'],
    [/神社|神宮|神宫|天満|天满|大社|稲荷|稻荷|shrine\b/i, '神社寺院', 'p5'],
    [/寺院|佛寺|仏閣|大仏|仏教|(?:寺|禅院|禪院|庵)$|temple\b|monastery/i, '神社寺院', 'l11'],
    [/庭園|庭园|庭院|植物園|植物园|公園|公园|gardens?\b|park\b/i, '公园庭园', 'p8'],
    [/天守|城跡|古城|castle\b/i, '景点', 'pin'],
    [/博物館|博物馆|美術館|美术馆|資料館|展览馆|museum\b|art gallery/i, '展馆', 'pin'],
    [/展望台|观景台|觀景台|observatory\b|observation deck/i, '高空观景', 'pin'],
    [/ラーメン|らーめん|らぁめん|拉面|拉麵|ramen\b/i, '拉面', 'p1'],
    [/うどん|饂飩|乌冬|烏冬|udon\b/i, '乌冬', 'p1'],
    [/蕎麦|蕎麥|荞麦|そば|soba\b/i, '荞麦面', 'd7'],
    [/ヌードル|麺|麵|面馆|麵館|noodles?\b/i, '面食', 'p1'],
    [/コーヒー|珈琲|カフェ|喫茶|咖啡|茶咖|café|cafe\b|coffee\b/i, '咖啡甜点', 'd11'],
    [/甘味|甜品|甜点|甜點|蛋糕|菓子|スイーツ|ケーキ|dessert\b|cake\b|pâtisserie/i, '咖啡甜点', 'p2'],
    [/海鮮|海鲜|鮮魚|seafood\b/i, '海鲜', 'd10'],
    [/居酒屋|立ち飲み|炉端|ろばた|izakaya|japanese pub/i, '居酒屋', 'p4'],
    [/酒吧|バー(?:$|\s)|bar\b|cocktails?\b/i, '酒吧', 'o7'],
    [/食堂|レストラン|和食|料理|餐厅|餐廳|餐饮|餐飲|饭馆|飯館|和食|洋食|割烹|bistro|restaurant\b|dining\b|eater(?:y|ies)\b|grill\b/i, '餐厅', 'pin'],
    [/百貨|百货|デパート|商店街|市場|市场|购物|購物|アウトレット|shopping|department store|market\b|mall\b|outlet\b|shop\b/i, '购物', 'l15'],
    [/ロープウェイ|缆车|纜車|ropeway|cable car|鉄道|火车站|火車站|railway(?: station)?|train station/i, '交通', 'pin']
  ];

  function guess(place) {
    const {name,category} = place || {};
    const known = guideMatch(name);
    if (known) return {kind:kindByCategory[known.cat] || '地点', art:artById[known.id] || 'pin'};
    const title = normalize(name);
    const label = normalize(category);
    const specific = guideAliases.find(([rule]) => rule.test(title)) ||
      specificTypes.find(([rule]) => rule.test(label) || rule.test(title));
    const [,kind,art] = specific || broadTypes.find(([rule]) => rule.test(label)) ||
      broadTypes.find(([rule]) => rule.test(title)) || [null,'地点','pin'];
    return {kind,art};
  }

  return {guess,artById};
})();
