// 文化庁・自治体公開情報ベースの全データ (2026-12-04時点 131地区)
function createDistrictId(district) {
  return [
    district.region,
    district.pref,
    district.name,
    district.type,
  ]
    .join('-')
    .replace(/[()（）「」・\s]/g, '')
    .replace(/[^a-zA-Z0-9\u3040-\u30ff\u3400-\u9fff-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

const districts = [
  // 北海道・東北 (10地区)
  { region: "北海道・東北", pref: "北海道", name: "函館市元町末広町", type: "港町" },
  { region: "北海道・東北", pref: "青森県", name: "弘前市仲町", type: "武家町" },
  { region: "北海道・東北", pref: "青森県", name: "黒石市中町", type: "商家町" },
  { region: "北海道・東北", pref: "岩手県", name: "金ケ崎町城内諏訪小路", type: "武家町" },
  { region: "北海道・東北", pref: "宮城県", name: "村田町村田", type: "商家町" },
  { region: "北海道・東北", pref: "秋田県", name: "横手市増田", type: "在郷町" },
  { region: "北海道・東北", pref: "秋田県", name: "仙北市角館", type: "武家町" },
  { region: "北海道・東北", pref: "福島県", name: "下郷町大内宿", type: "宿場町" },
  { region: "北海道・東北", pref: "福島県", name: "南会津町前沢", type: "山村集落" },
  
  // 関東 (6地区)
  { region: "関東", pref: "茨城県", name: "桜川市真壁", type: "在郷町" },
  { region: "関東", pref: "栃木県", name: "栃木市嘉右衛門町", type: "在郷町" },
  { region: "関東", pref: "群馬県", name: "中之条町六合赤岩", type: "山村養蚕集落" },
  { region: "関東", pref: "群馬県", name: "桐生市桐生新町", type: "製織町" },
  { region: "関東", pref: "埼玉県", name: "川越市川越", type: "商家町" },
  { region: "関東", pref: "千葉県", name: "香取市佐原", type: "商家町" },
  
  // 甲信越・北陸 (28地区)
  { region: "甲信越・北陸", pref: "新潟県", name: "佐渡市宿根木", type: "港町" },
  { region: "甲信越・北陸", pref: "新潟県", name: "佐渡市小木町", type: "港町" }, 
  { region: "甲信越・北陸", pref: "富山県", name: "高岡市山町筋", type: "商家町" },
  { region: "甲信越・北陸", pref: "富山県", name: "高岡市金屋町", type: "鋳物師町" },
  { region: "甲信越・北陸", pref: "富山県", name: "高岡市吉久", type: "商家町" }, 
  { region: "甲信越・北陸", pref: "富山県", name: "南砺市相倉", type: "山村集落" },
  { region: "甲信越・北陸", pref: "富山県", name: "南砺市菅沼", type: "山村集落" },
  { region: "甲信越・北陸", pref: "石川県", name: "金沢市東山ひがし", type: "茶屋町" },
  { region: "甲信越・北陸", pref: "石川県", name: "金沢市主計町", type: "茶屋町" },
  { region: "甲信越・北陸", pref: "石川県", name: "金沢市卯辰山麓", type: "寺町" },
  { region: "甲信越・北陸", pref: "石川県", name: "金沢市寺町台", type: "寺町" },
  { region: "甲信越・北陸", pref: "石川県", name: "輪島市黒島地区", type: "船主集落" },
  { region: "甲信越・北陸", pref: "石川県", name: "加賀市加賀橋立", type: "船主集落" },
  { region: "甲信越・北陸", pref: "石川県", name: "加賀市加賀東谷", type: "山村集落" }, 
  { region: "甲信越・北陸", pref: "石川県", name: "白山市白峰", type: "山村集落・養蚕集落" },
  { region: "甲信越・北陸", pref: "福井県", name: "小浜市小浜西組", type: "商家町・茶屋町" },
  { region: "甲信越・北陸", pref: "福井県", name: "若狭町熊川宿", type: "宿場町" },
  { region: "甲信越・北陸", pref: "福井県", name: "南越前町今庄宿", type: "宿場町" }, 
  { region: "甲信越・北陸", pref: "山梨県", name: "甲州市塩山下小田原上条", type: "山村集落・養蚕集落" },
  { region: "甲信越・北陸", pref: "山梨県", name: "早川町赤沢", type: "山村集落・講中宿" },
  { region: "甲信越・北陸", pref: "長野県", name: "長野市戸隠", type: "宿坊群・門前町" },
  { region: "甲信越・北陸", pref: "長野県", name: "塩尻市木曽平沢", type: "漆工町" },
  { region: "甲信越・北陸", pref: "長野県", name: "塩尻市奈良井", type: "宿場町" },
  { region: "甲信越・北陸", pref: "長野県", name: "千曲市稲荷山", type: "商家町" },
  { region: "甲信越・北陸", pref: "長野県", name: "東御市海野宿", type: "宿場町・養蚕町" },
  { region: "甲信越・北陸", pref: "長野県", name: "南木曽町妻籠宿", type: "宿場町" },
  { region: "甲信越・北陸", pref: "長野県", name: "白馬村青鬼", type: "山村集落" },
  { region: "甲信越・北陸", pref: "長野県", name: "須坂市須坂", type: "商家町" }, 
  
  // 東海 (10地区)
  { region: "東海", pref: "岐阜県", name: "高山市三町", type: "商家町" },
  { region: "東海", pref: "岐阜県", name: "高山市下二之町大新町", type: "商家町" },
  { region: "東海", pref: "岐阜県", name: "美濃市美濃町", type: "商家町" },
  { region: "東海", pref: "岐阜県", name: "恵那市岩村町本通り", type: "商家町" },
  { region: "東海", pref: "岐阜県", name: "郡上市郡上八幡北町", type: "城下町" },
  { region: "東海", pref: "岐阜県", name: "白川村荻町", type: "山村集落" },
  { region: "東海", pref: "愛知県", name: "名古屋市有松", type: "染織町" },
  { region: "東海", pref: "愛知県", name: "豊田市足助", type: "商家町" },
  { region: "東海", pref: "静岡県", name: "焼津市花沢", type: "山村集落" }, 
  { region: "東海", pref: "三重県", name: "亀山市関宿", type: "宿場町" },
  
  // 近畿 (23地区)
  { region: "近畿", pref: "滋賀県", name: "大津市坂本", type: "里坊群・門前町" },
  { region: "近畿", pref: "滋賀県", name: "近江八幡市八幡", type: "商家町" },
  { region: "近畿", pref: "滋賀県", name: "東近江市五個荘金堂", type: "農村集落" },
  { region: "近畿", pref: "滋賀県", name: "彦根市河原町芹町地区", type: "商家町" }, 
  { region: "近畿", pref: "京都府", name: "京都市上賀茂", type: "社家町" },
  { region: "近畿", pref: "京都府", name: "京都市産寧坂", type: "門前町" },
  { region: "近畿", pref: "京都府", name: "京都市祇園新橋", type: "茶屋町" },
  { region: "近畿", pref: "京都府", name: "京都市嵯峨鳥居本", type: "門前町" },
  { region: "近畿", pref: "京都府", name: "伊根町伊根浦", type: "漁村" },
  { region: "近畿", pref: "京都府", name: "与謝野町加悦", type: "製織町" },
  { region: "近畿", pref: "京都府", name: "南丹市美山町北", type: "山村集落" },
  { region: "近畿", pref: "大阪府", name: "富田林市富田林", type: "在郷町・寺内町" },
  { region: "近畿", pref: "兵庫県", name: "神戸市北野町山本通", type: "港町" },
  { region: "近畿", pref: "兵庫県", name: "豊岡市出石", type: "城下町" },
  { region: "近畿", pref: "兵庫県", name: "丹波篠山市篠山", type: "城下町" },
  { region: "近畿", pref: "兵庫県", name: "丹波篠山市福住", type: "宿場町・農村集落" },
  { region: "近畿", pref: "兵庫県", name: "養父市大屋町大杉", type: "山村養蚕集落" },
  { region: "近畿", pref: "兵庫県", name: "たつの市龍野", type: "城下町" }, 
  { region: "近畿", pref: "奈良県", name: "橿原市今井町", type: "在郷町・寺内町" },
  { region: "近畿", pref: "奈良県", name: "五條市五條新町", type: "商家町" },
  { region: "近畿", pref: "奈良県", name: "宇陀市松山", type: "商家町" },
  { region: "近畿", pref: "和歌山県", name: "湯浅町湯浅", type: "醸造町" },
  
  // 中国 (21地区)
  { region: "中国", pref: "鳥取県", name: "倉吉市打吹玉川", type: "商家町" },
  { region: "中国", pref: "鳥取県", name: "若桜町若桜", type: "商家町" },
  { region: "中国", pref: "鳥取県", name: "大山町所子", type: "農村集落" },
  { region: "中国", pref: "島根県", name: "大田市温泉津", type: "港町・温泉町" },
  { region: "中国", pref: "島根県", name: "大田市大森銀山", type: "鉱山町" },
  { region: "中国", pref: "島根県", name: "津和野町津和野", type: "武家町・商家町" },
  { region: "中国", pref: "岡山県", name: "倉敷市倉敷川畔", type: "商家町" },
  { region: "中国", pref: "岡山県", name: "津山市城東", type: "商家町" },
  { region: "中国", pref: "岡山県", name: "津山市城西", type: "寺町" },
  { region: "中国", pref: "岡山県", name: "高梁市吹屋", type: "鉱山町" },
  { region: "中国", pref: "岡山県", name: "矢掛町矢掛宿", type: "宿場町" },
  { region: "中国", pref: "広島県", name: "廿日市市宮島町", type: "門前町" },
  { region: "中国", pref: "広島県", name: "竹原市竹原地区", type: "製塩町" },
  { region: "中国", pref: "広島県", name: "福山市鞆町", type: "港町" },
  { region: "中国", pref: "広島県", name: "呉市豊町御手洗", type: "港町" },
  { region: "中国", pref: "山口県", name: "萩市堀内地区", type: "武家町" },
  { region: "中国", pref: "山口県", name: "萩市平安古地区", type: "武家町" },
  { region: "中国", pref: "山口県", name: "萩市浜崎", type: "港町" },
  { region: "中国", pref: "山口県", name: "萩市佐々並市", type: "宿場町" },
  { region: "中国", pref: "山口県", name: "柳井市古市金屋", type: "商家町" },
  
  // 四国 (9地区)
  { region: "四国", pref: "徳島県", name: "美馬市脇町南町", type: "商家町" },
  { region: "四国", pref: "徳島県", name: "三好市東祖谷落合", type: "山村集落" },
  { region: "四国", pref: "徳島県", name: "牟岐町出羽島", type: "漁村" },
  { region: "四国", pref: "香川県", name: "丸亀市塩飽本島町笠島", type: "港町" },
  { region: "四国", pref: "愛媛県", name: "西予市宇和町卯之町", type: "在郷町" },
  { region: "四国", pref: "愛媛県", name: "内子町八日市護国", type: "製蝋町" },
  { region: "四国", pref: "愛媛県", name: "宇和島市津島町岩松", type: "在郷町" }, 
  { region: "四国", pref: "高知県", name: "室戸市吉良川町", type: "在郷町" },
  { region: "四国", pref: "高知県", name: "安芸市土居廓中", type: "武家町" },
  
  // 九州・沖縄 (24地区)
  { region: "九州・沖縄", pref: "福岡県", name: "朝倉市秋月", type: "城下町" },
  { region: "九州・沖縄", pref: "福岡県", name: "八女市八女福島", type: "商家町" },
  { region: "九州・沖縄", pref: "福岡県", name: "八女市黒木", type: "在郷町" },
  { region: "九州・沖縄", pref: "福岡県", name: "うきは市筑後吉井", type: "在郷町" },
  { region: "九州・沖縄", pref: "福岡県", name: "うきは市新川田篭", type: "山村集落" }, 
  { region: "九州・沖縄", pref: "佐賀県", name: "鹿島市浜中町八本木宿", type: "醸造町" },
  { region: "九州・沖縄", pref: "佐賀県", name: "鹿島市浜庄津町浜金屋町", type: "港町" },
  { region: "九州・沖縄", pref: "佐賀県", name: "嬉野市塩田津", type: "商家町" },
  { region: "九州・沖縄", pref: "佐賀県", name: "有田町有田内山", type: "製磁町" },
  { region: "九州・沖縄", pref: "長崎県", name: "長崎市東山手", type: "港町" },
  { region: "九州・沖縄", pref: "長崎県", name: "長崎市南山手", type: "港町" },
  { region: "九州・沖縄", pref: "長崎県", name: "平戸市大島村神浦", type: "港町" },
  { region: "九州・沖縄", pref: "長崎県", name: "雲仙市国見町神代小路", type: "武家町" },
  { region: "九州・沖縄", pref: "大分県", name: "日田市豆田町", type: "商家町" },
  { region: "九州・沖縄", pref: "大分県", name: "杵築市北台南台", type: "武家町" },
  { region: "九州・沖縄", pref: "宮崎県", name: "日向市美々津", type: "港町" },
  { region: "九州・沖縄", pref: "宮崎県", name: "日南市飫肥", type: "武家町" },
  { region: "九州・沖縄", pref: "宮崎県", name: "椎葉村十根川", type: "山村集落" },
  { region: "九州・沖縄", pref: "鹿児島県", name: "薩摩川内市入来麓", type: "武家町" },
  { region: "九州・沖縄", pref: "鹿児島県", name: "出水市出水麓", type: "武家町" },
  { region: "九州・沖縄", pref: "鹿児島県", name: "南九州市知覧", type: "武家町" },
  { region: "九州・沖縄", pref: "鹿児島県", name: "南さつま市加世田麓", type: "武家町" }, 
  { region: "九州・沖縄", pref: "沖縄県", name: "渡名喜村渡名喜島", type: "島の農村集落" },
  { region: "九州・沖縄", pref: "沖縄県", name: "竹富町竹富島", type: "島の農村集落" },
  { region: "北海道・東北", pref: "福島県", name: "喜多方市小田付", type: "在郷町・醸造町" },
  { region: "中国", pref: "島根県", name: "松江市美保関", type: "港町" },
  // 2026-10-16 文化審議会が選定を答申、2026-12-14 官報告示（官報1848号・文部科学省告示第138号）により正式選定
  { region: "近畿", pref: "京都府", name: "舞鶴市吉原", type: "猟師（漁師）町" }
  // NOTE: 新規地区は末尾に追加すること。既存の並び順は旧保存データの
  // 移行マッピング（storage.js）が前提にしているため、並べ替えない。
].map((district) => ({
  ...district,
  id: createDistrictId(district),
}));
const STORAGE_KEY = 'judenken_progress_full_by_id_v1';
