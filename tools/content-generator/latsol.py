"""Latihan soal JLPT N5, N4, dan N3 (Keputusan bagian 2, Latihan soal): bank soal tanpa waktu per level dan jenis, dibaca
dari paw-*.json yang sudah ditulis. Semua soal milik atum sendiri: kalimat, pengecoh, dan pola diambil dari latihan
Paw yang sudah lolos pemeriksa pedoman (G44), lalu disusun ulang dalam bentuk soal JLPT.

- kosakata: baca kanji (bacaan kata bergaris) dan tulis kanji (tulisan kata bergaris) dari kata Paw berkanji.
- tatabahasa: N5: partikel yang masuk ke kurung, dari latihan isi partikel Paw yang melatih satu pola. N4 dan N3:
  pola yang masuk ke kurung, empat pilihan, dari baris tulis tangan di latsol_pola.py (kalimat tetap kalimat Paw).
- membaca: kalimat Paw tanpa furigana, pilih artinya.
- mendengar: kalimat Paw diputar (bisa diulang dan diperlambat), pilih artinya.

Tiap soal membawa Paw sumber dan penjelasan singkat (Indonesia di sini, Inggris lewat kamus content/i18n/en.json)."""
import json
import os
import random
import re
import sys
from itertools import zip_longest

from ejaan import kana_of
from latsol_pola import POLA
from pattern_markers import MARKERS

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', 'content'))
VOICE_INDEX = os.path.normpath(os.path.join(HERE, '..', '..', 'src', 'assets', 'voice', 'index.json'))
if os.path.exists(VOICE_INDEX):
    with open(VOICE_INDEX, encoding='utf-8') as _vf:
        _SLOW_CLIPS = frozenset(k[5:].replace('、', '').replace('。', '')
                                for k in json.load(_vf).get('clips', {}) if k.startswith('slow:'))
else:
    _SLOW_CLIPS = None


def _has_slow_clip(text):
    if _SLOW_CLIPS is None:
        return True
    norm = re.sub(r'[。．.！!\s、]+', '', text)
    if norm in _SLOW_CLIPS:
        return True
    return re.sub(r'[。．.！!\s、]+', '', kana_of(text)) in _SLOW_CLIPS
LEVELS = {'N5': (1, 48), 'N4': (49, 96), 'N3': (97, 168), 'N2': (169, 264)}
TYPES = ('kosakata', 'tatabahasa', 'membaca', 'mendengar')
MIN_POOL = 40
# Level yang tata bahasanya soal pola (latsol_pola.py, empat pilihan), bukan isian partikel dari latihan Paw.
POLA_LEVELS = frozenset({'N5', 'N4', 'N3', 'N2'})
# Bank arti yang kurang diisi kalimat latihan susun sampai sebanyak ini.
FILL = 96
KANJI_RE = re.compile(r'[一-鿿々]')
NOUNISH = re.compile(r'[\u4e00-\u9fff\u30a0-\u30ff]')
PARTICLE_WHY = {
    'は': {'id': 'は menandai topik kalimat.', 'en': 'は marks the topic.'},
    'が': {'id': 'が menandai yang ada, yang berbuat, atau yang punya sifat.',
          'en': 'が marks what exists, acts, or has the quality.'},
    'を': {'id': 'を menandai objek kata kerjanya.', 'en': 'を marks the object of the verb.'},
    'に': {'id': 'に menandai waktu, tujuan, atau tempat sesuatu berada.',
          'en': 'に marks a time, a destination, or where something is.'},
    'で': {'id': 'で menandai tempat kegiatan atau alat dan caranya.',
          'en': 'で marks where an action happens or the means.'},
    'の': {'id': 'の menyambungkan dua kata benda.', 'en': 'の links two nouns.'},
    'も': {'id': 'も artinya juga.', 'en': 'も means also.'},
    'と': {'id': 'と artinya dan atau bersama.', 'en': 'と means and, or together with.'},
    'へ': {'id': 'へ menandai arah tujuan.', 'en': 'へ marks the direction.'},
    'か': {'id': 'か di akhir kalimat menjadikannya pertanyaan.', 'en': 'か at the end makes it a question.'},
    'から': {'id': 'から artinya dari atau karena.', 'en': 'から means from or because.'},
    'まで': {'id': 'まで artinya sampai.', 'en': 'まで means until or up to.'},
    'や': {'id': 'や menyebut beberapa contoh.', 'en': 'や lists a few examples.'},
    'より': {'id': 'より artinya daripada.', 'en': 'より means than.'},
}
KANA_RE = re.compile(r'^[ぁ-ゖー]+$')
LATIN_RE = re.compile(r'[A-Za-z]')
SENTENCE_END = re.compile(r'[.?!]$')
BLANK = '（　）'
with open(os.path.join(ROOT, 'i18n', 'en.json'), encoding='utf-8') as _f:
    KNOWN_EN = json.load(_f)

# Kanji yang mirip bentuknya, untuk pengecoh tulis kanji. Hasil tukarnya tidak boleh kata sungguhan (diperiksa).
LOOKALIKE = {
    '人': '入八', '名': '各多', '国': '図固', '学': '字覚', '生': '牛主', '何': '向河', '本': '木末', '円': '内丹',
    '食': '良飯', '飲': '飯欲', '水': '氷永', '大': '犬太', '小': '少', '高': '京商', '上': '土止', '下': '不',
    '中': '申虫', '右': '石左', '左': '右在', '時': '持待', '分': '公今', '半': '羊平', '日': '目白', '月': '用円',
    '年': '午牛', '毎': '海梅', '朝': '潮期', '夜': '液役', '午': '牛年', '前': '則煎', '後': '役復', '曜': '躍濯',
    '間': '問聞', '行': '待往', '来': '米末', '電': '雷雲', '車': '東軍', '駅': '訳験', '見': '貝兄', '天': '夫大',
    '気': '汽式', '雨': '両雪', '木': '本未', '目': '日自', '話': '語詰', '語': '話誤', '聞': '間問', '先': '洗失',
    '校': '較枚', '店': '庄占', '男': '町界', '女': '安好', '今': '令会', '休': '体木', '入': '人八', '出': '山凸',
    '東': '車束', '西': '酉四', '北': '比化', '南': '幸商', '口': '日回', '書': '昼画', '読': '続説', '山': '出岩',
    '川': '州三', '白': '百自', '多': '名夕', '少': '小砂', '赤': '亦赦', '安': '女案', '魚': '黒角', '花': '化芸',
    '子': '字手', '新': '親薪', '金': '全針', '万': '方力', '空': '究突', '手': '毛半', '会': '合今', '長': '帳張',
    '青': '晴清', '外': '処夕', '父': '交文', '母': '毎海', '友': '反左', '言': '計信', '火': '灯人', '土': '士上',
    '岡': '同網', '道': '首通', '近': '迎返', '遠': '園違', '乗': '垂来', '降': '隆陸', '作': '昨件', '料': '科斗',
    '理': '里埋', '味': '未妹', '肉': '内両', '桃': '挑兆', '音': '意暗', '楽': '薬率', '静': '晴清', '便': '使更',
    '利': '和私', '室': '屋至', '開': '閉間', '閉': '開問', '旅': '族施', '館': '官管', '置': '直買', '忘': '忙亡',
    '決': '快沢', '計': '針言', '画': '面両', '島': '鳥烏', '船': '般沿', '試': '式誠', '病': '痛症', '院': '完陣',
    '薬': '楽葉', '体': '休本', '熱': '勢熟', '晴': '青清', '急': '怠息', '城': '域成', '橋': '僑矯', '歩': '少渉',
    '渡': '度波', '園': '遠圏', '習': '羽翌', '勉': '免晩', '強': '弘弾', '使': '便史', '貯': '財販', '通': '道痛',
    '重': '動量', '軽': '経転', '甘': '世其', '買': '員貿', '物': '牛特', '選': '遷遅', '祭': '際察', '予': '矛子',
    '報': '服幸', '風': '凧鳳', '雲': '雪雷', '雪': '雲雷', '落': '洛絡', '怒': '努奴', '盗': '次監', '壊': '懐境',
    '割': '害刻', '働': '動勤', '早': '草旱', '帰': '婦掃', '許': '午評', '頼': '顔類', '運': '連軍', '知': '和短',
    '考': '老孝', '質': '貨賃', '問': '間門', '美': '米羊', '客': '各容', '席': '度帯', '待': '持侍', '座': '坐庄',
    '茶': '余茎', '申': '中甲', '参': '惨珍', '届': '屈居', '送': '迷逆', '助': '祖勘', '礼': '札孔', '始': '治姑',
    '終': '冬絡', '着': '差看', '発': '登廃', '次': '欠冷', '別': '列判', '住': '往注', '家': '宇室', '部': '郎都',
    '屋': '室局', '町': '丁畑', '所': '折近', '守': '寺字', '貸': '貨代', '場': '湯揚', '捨': '拾舎', '返': '反近',
    '借': '惜措', '隣': '憐鱗', '親': '新視', '荷': '何苛', '思': '恩男', '伝': '転云', '遅': '達遊', '違': '偉遠',
    '必': '心泌', '方': '万放', '冷': '令次', '温': '湿混', '消': '削硝', '寝': '浸侵', '窓': '空惣', '医': '区矢',
    '者': '著暑', '痛': '通病', '悪': '亜恵', '元': '完無', '心': '必沁', '海': '毎悔', '港': '巷湾', '景': '影京',
    '登': '発澄', '色': '危包', '寒': '実塞', '暑': '著署', '続': '読統', '動': '働勤', '止': '正上', '変': '恋亦',
    '暗': '音晴', '案': '宴按', '内': '肉丙', '定': '走足', '説': '読税', '明': '朋萌', '集': '焦隼', '建': '健律',
    '公': '分台', '合': '会今', '転': '軽伝', '自': '目白', '走': '定赴', '事': '争書', '故': '古救', '全': '金王',
    '立': '位泣', '危': '色厄', '険': '検験', '逃': '兆挑', '要': '票腰', '地': '池他', '洗': '先沈', '起': '超赴',
    '忙': '忘亡', '仕': '任士', '業': '乗集', '写': '与字', '真': '直具', '映': '英快', '洋': '羊詳', '有': '右布',
    '私': '和払', '歌': '欧哥', '春': '椿泰', '夏': '憂夕', '秋': '利和', '冬': '各終', '服': '報復', '妹': '姉味',
    '野': '予里', '菜': '采米', '切': '功刀', '飯': '飲板', '持': '待特', '品': '器晶', '昼': '書尽', '神': '申伸',
    '戸': '声房', '残': '浅銭', '念': '今忘', '世': '也甘', '迎': '仰近',
    # Kanji N3 (Osaka, Kyoto & Nagoya)
    '同': '向岡', '社': '礼神', '員': '買貢', '題': '頭顔', '意': '音億', '不': '下木', '用': '月角', '度': '席渡',
    '以': '似収', '界': '男思', '教': '数敬', '売': '読続', '台': '合治', '広': '庁応', '足': '走定', '銀': '限根',
    '験': '険検', '英': '映央', '去': '法芸', '答': '合塔', '注': '住柱', '古': '右石', '図': '国固', '週': '調適',
    '紙': '低組', '黒': '里墨', '夕': '多外', '鳥': '島鳴', '牛': '午生', '犬': '大太', '議': '義儀', '民': '氏眠',
    '連': '運車', '回': '口固', '米': '来半', '経': '軽径', '最': '取敢', '現': '規視', '当': '党常', '治': '始沿',
    '取': '最敢', '加': '知架', '受': '愛授', '初': '補被', '指': '脂詣', '将': '奨状', '向': '同何', '際': '祭除',
    '面': '画両', '側': '測則', '任': '仕住', '引': '弓弘', '興': '挙誉', '増': '贈層', '確': '鶴穫', '標': '票漂',
    '格': '略絡', '局': '居屋', '状': '壮将', '球': '求救', '役': '投設', '付': '村府', '由': '甲申', '難': '離雑',
    '優': '憂複', '収': '以取', '番': '審翻', '術': '街衛', '配': '酸酔', '声': '戸売', '然': '燃熱', '葉': '薬華',
    '形': '刊刑', '好': '女姉', '頭': '題顔', '失': '矢夫', '差': '着養', '横': '構黄', '呼': '評坪', '達': '違遅',
    '良': '食娘', '満': '溝演', '突': '空究', '路': '略踏', '他': '地池', '速': '束遠', '号': '弓写', '苦': '若草',
    '具': '真直', '辞': '乱舌', '込': '近返', '顔': '願額', '宿': '縮宣', '覚': '学誉', '留': '貿流', '散': '撤敬',
    '喜': '善鼓', '押': '抽挿', '曲': '由典', '払': '仏私', '庭': '廷延', '勤': '動働', '居': '届屋', '困': '因固',
    '刻': '割害', '願': '顔額', '絵': '給結', '越': '超起', '欲': '飲歌', '互': '瓦五', '束': '東速', '列': '例別',
    '遊': '遅達', '迷': '送逆', '夢': '暮募', '緒': '諸線', '草': '早苦', '暮': '募墓', '慣': '貫慎', '泳': '永脈',
    '京': '高景', '都': '部郡', '得': '徳待', '関': '開間', '表': '麦衣', '数': '教敬', '約': '釣均', '性': '姓生',
    '制': '製割', '活': '話括', '産': '彦顔', '交': '文父', '資': '貨貸', '認': '忍誌', '信': '言倍', '文': '交父',
    '化': '花比', '研': '砕硬', '究': '空突', '記': '誌託', '酒': '配酔', '末': '未本', '寺': '時持', '件': '作伴',
    '感': '減惑', '菓': '課巣', '両': '雨再', '力': '刀万', '幸': '辛南', '特': '持待', '紅': '虹江', '工': '土干',
    '季': '秀委', '節': '筋策', '情': '晴清', '歳': '蔵職', '夫': '天矢', '断': '継鍛', '流': '留洗', '岸': '岩崖',
    '寄': '奇崎', '果': '菓課', '竹': '築笑', '池': '地他', '宅': '毛完', '折': '析訴', '職': '織識', '労': '営栄',
    '若': '苦草', '敗': '販財', '易': '場湯', '倒': '到側', '昔': '借惜', '授': '受援', '示': '宗祭', '法': '去注',
    '境': '鏡壊', '給': '絵結', '彼': '波被', '杯': '林木', '皆': '旨比', '偉': '違緯', '疲': '病痛', '腹': '複復',
    '歴': '暦厚', '解': '触角', '正': '止企', '直': '真置', '反': '仮坂', '史': '使丈', '怖': '布惜', '探': '深採',
    '悲': '非罪', '眠': '眼民', '耳': '目取', '笑': '咲策', '頂': '項預', '箱': '籍簡', '晩': '免勉', '漢': '難嘆',
    '恥': '耳職', '字': '学守', '靴': '革化', '規': '現視', '想': '相箱', '首': '道自', '歯': '歳齢', '太': '大犬',
    '相': '想箱', '談': '淡読', '統': '続絵', '観': '歓勧', '光': '先兄', '段': '殿鍛', '値': '置直', '娘': '良浪',
    '祖': '粗助', '昨': '作酢', '式': '試武', '市': '布肺', '商': '高南', '告': '吉造', '構': '講横', '飛': '非排',
    '機': '械幾', '富': '福幅', '婚': '暗昼', '絶': '続絵', '対': '封討', '雑': '離難', '訪': '放防', '途': '塗除',
    '平': '半評', '和': '利知', '成': '城盛', '主': '王玉', '期': '基朝', '代': '袋貸', '備': '倍修', '財': '貯材',
    '到': '倒制', '愛': '受妥', '県': '具真', '更': '便硬', '求': '救球', '程': '種和', '限': '銀根', '鉄': '秩錬',
    '吸': '級扱', '髪': '長友', '石': '右岩', '門': '問間', '造': '告違', '戦': '単浅', '例': '列別', '単': '巣戦',
    '識': '職織', '命': '令合', '偶': '遇隅', '君': '群郡', '福': '幅富', '望': '忘忙', '精': '清晴', '息': '急思',
    '背': '北肯', '吹': '炊咲', '積': '績漬', '疑': '擬凝', '誤': '語話', '否': '不各', '賛': '替潜', '余': '茶除',
    '堂': '常当', '種': '程重', '類': '頼額', '適': '摘滴', '煙': '畑焼', '完': '元院', '候': '修像', '抜': '拝扱',
    '過': '鍋適', '幾': '機織', '似': '以仕', '掛': '街推', '才': '寸木', '費': '沸資', '招': '沼召', '貧': '資賃',
    '恐': '怒急', '陽': '陰湯', '在': '左存', '王': '玉主', '抱': '包押', '組': '粗祖', '演': '浜満', '放': '方訪',
    '舞': '無鮮', '師': '帰帯', '徒': '従待', '鳴': '鳥島', '輸': '輪論', '済': '斉滞', '科': '料利', '害': '割憲',
    '務': '霧矛', '能': '熊態', '御': '卸街', '進': '準雑', '責': '債績', '線': '綿泉', '努': '怒奴', '判': '伴別',
    '処': '外拠', '欠': '次吹', '原': '源厚', '因': '困固', '未': '末味', '論': '輪倫', '係': '保孫', '森': '林禁',
    '供': '併洪', '容': '谷客', '共': '洪其', '等': '算筆', '捕': '補浦', '浮': '乳泳', '深': '探混', '育': '肯背',
    '与': '写万', '妻': '要事', '勝': '謄券', '負': '貝員', '投': '役設', '打': '灯訂', '点': '占貼', '位': '立住',
    '破': '波被', '争': '事急', '村': '材付', '馬': '鳥駅', '田': '由甲', '林': '森杯', '老': '考孝', '追': '退遂',
    '死': '列残', '兄': '見児', '姉': '妹好', '警': '敬驚', '察': '祭際', '官': '館宣', '亡': '忘忙', '犯': '範危',
    '罪': '罰非', '政': '証整', '権': '観歓', '支': '友反', '退': '追限', '存': '在左', '殺': '設穀', '婦': '帰掃',
    # Kanji N2 (Shizuoka, Yokohama & Tokyo)
    '士': '土干', '岳': '丘兵', '拝': '押抜', '仰': '迎抑', '輝': '軍揮', '照': '昭烈', '脈': '泳派', '辺': '返近',
    '緑': '縁録', '摘': '適滴', '芽': '牙芳', '濃': '農濁', '淡': '談炎', '渋': '渉歩', '肥': '把紀', '清': '晴請',
    '河': '何荷', '滝': '竜滴', '澄': '登灯', '舟': '丹冊', '沢': '訳釈', '滴': '摘適', '沈': '枕洗', '殿': '段展',
    '藩': '番翻', '堀': '掘屈', '瓦': '凡互', '柱': '住注', '軒': '乾転', '扉': '非排', '鮮': '漁詳', '凍': '東練',
    '揚': '場湯', '卸': '御即', '旬': '句包', '塩': '監温', '缶': '午矢', '煮': '暑署', '農': '濃豊', '畑': '町煙',
    '稲': '穏穂', '麦': '表青', '豆': '豊登', '穀': '殻設', '穫': '獲護', '枝': '技枚', '幹': '乾韓', '皮': '彼波',
    '枯': '古格', '咲': '笑吹', '茂': '成戒', '苗': '描猫', '酸': '酔配', '岬': '押甲', '岩': '岸石', '崖': '岸涯',
    '洞': '同胴', '陸': '陵隆', '隅': '偶遇', '央': '映英', '湯': '場揚', '浴': '谷俗', '沸': '仏費', '暖': '緩援',
    '肌': '机飢', '効': '郊校', '快': '決塊', '爽': '央更', '弦': '引張', '笛': '筒由', '鐘': '鏡童', '響': '郷警',
    '譜': '普詳', '鼓': '喜樹', '聴': '徳職', '湖': '潮満', '沼': '招昭', '帆': '凡机', '群': '郡君', '羽': '習翌',
    '尾': '居屋', '翼': '翌異', '匹': '区匠', '汽': '気池', '筒': '簡洞', '踏': '路跡', '駐': '柱注', '延': '廷庭',
    '順': '項頂', '逆': '送迷', '漆': '膝添', '塗': '途除', '染': '雑栄', '織': '職識', '縫': '峰総', '糸': '系累',
    '布': '右有', '綿': '錦線', '輪': '論倫', '軸': '袖宙', '鋼': '綱剛', '銅': '胴鋼', '油': '由宙', '幅': '福副',
    '量': '重畳', '胃': '買員', '骨': '滑肯', '筋': '節策', '血': '皿且', '汗': '汁刊', '涙': '戻泣', '肩': '房戻',
    '腰': '要票', '湿': '温混', '乾': '幹朝', '露': '霧霜', '郵': '垂部', '封': '対討', '豊': '農豆', '恵': '悪穂',
    '浜': '演賓', '湾': '恋変', '貿': '留貨', '契': '潔喫', '航': '抗坑', '泊': '拍伯', '眺': '跳桃', '灯': '打訂',
    '華': '草葉', '街': '衛術', '香': '査杏', '蒸': '丞承', '焼': '暁境', '辛': '幸宰', '皿': '血且', '倉': '創蒼',
    '庫': '車陣', '展': '殿属', '彫': '調周', '筆': '律建', '劇': '拠処', '芸': '去云', '奏': '春奉', '営': '労栄',
    '販': '板版', '企': '止正', '株': '珠妹', '税': '説脱', '益': '皿盛', '損': '員捐', '協': '脇脅', '援': '緩暖',
    '促': '捉足', '改': '故攻', '拡': '鉱広', '挑': '逃桃', '遂': '逐追', '績': '積責', '貨': '貸資', '幣': '弊蔽',
    '券': '巻圏', '預': '頂項', '換': '喚煥', '額': '願類', '率': '卒枠', '波': '彼被', '潮': '朝湖', '砂': '妙抄',
    '沖': '仲中', '漁': '魚魯', '網': '綱細', '貝': '見負', '潜': '替賛', '暴': '爆瀑', '雷': '電雪', '霧': '露霜',
    '氷': '水永', '災': '炎灰', '避': '壁璧', '救': '求球', '碑': '脾卑', '遺': '遣貴', '跡': '路踏', '武': '式弐',
    '幕': '募墓', '府': '腐付', '塔': '搭答', '礎': '楚疎', '装': '壮荘', '飾': '飽飲', '衣': '依表', '帽': '冒娼',
    '袋': '代貸', '鏡': '境競', '整': '政正', '討': '付計', '譲': '醸壌', '妥': '受愛', '諾': '若苦', '拒': '距巨',
    '撤': '徹散', '廃': '発登', '審': '番翻', '軌': '九丸', '環': '還壊', '域': '城械', '圏': '巻券', '郊': '効校',
    '区': '臣医', '郡': '群君', '接': '按提', '遇': '偶隅', '応': '広庁', '伺': '司詞', '承': '丞蒸', '敬': '警驚',
    '謝': '射討', '領': '預傾', '刊': '刑形', '載': '裁栽', '掲': '渇褐', '録': '緑縁', '誌': '記話', '編': '偏緑',
    '宣': '官宮', '祝': '呪況', '催': '推雑', '宴': '案安', '拍': '泊柏', '彩': '採菜', '歓': '観勧', '賞': '償常',
    '贈': '増憎', '往': '住注', '還': '環遠', '郷': '響卿', '惜': '借錯', '懐': '壊環', '慕': '募墓', '伸': '申神',
    '坂': '板版', '谷': '容俗', '丘': '兵岳', '泉': '線原', '桜': '梅柳', '松': '杉公', '梅': '海毎', '柳': '抑卵',
    '層': '屋属', '端': '瑞喘', '魅': '鬼魂', '憧': '童瞳', '驚': '敬警', '純': '鈍頓', '粋': '砕枠', '継': '断続',
    '匠': '区匹', '技': '枝肢', '鍛': '段断', '錬': '練鉄', '雅': '難雑', '趣': '取走', '墨': '黒里', '械': '域戒',
    '基': '期其', '板': '坂販', '駆': '駄駅', '密': '蜜秘', '測': '側則', '設': '投没', '執': '熱勢', '専': '博伝',
    '兼': '廉嫌', '昇': '召昌', '針': '計釘', '略': '格路', '裁': '載栽', '庁': '広応', '採': '彩菜', '択': '訳釈',
    '評': '平許', '批': '比北', '締': '帝諦', '印': '卵仰', '署': '暑著', '憲': '害寛', '条': '茶木', '訴': '折析',
    '訟': '公松', '弁': '昇開', '護': '獲穫', '施': '旅族', '禁': '林森', '保': '呆休', '源': '原願', '循': '盾順',
    '再': '両冊', '棄': '葉業', '削': '消梢', '排': '非俳', '講': '構溝', '義': '議儀', '仮': '反坂', '検': '険験',
    '証': '政正', '析': '折訴', '像': '象縁', '憶': '億意', '随': '堕髄', '戯': '虚劇', '鑑': '監覧', '朗': '郎良',
    '翻': '番審', '訳': '択釈', '版': '板販', '濯': '躍曜', '児': '見兄', '介': '界分', '拭': '式試', '干': '千于',
    '畳': '量重', '炊': '吹次', '鍋': '過渦', '律': '筆建', '秩': '鉄失', '序': '予矛', '徳': '得聴', '罰': '罪署',
    '厳': '敢散', '省': '少目', '矛': '予序', '盾': '循順', '根': '恨銀', '拠': '処劇', '偏': '編遍', '鋭': '説脱',
    '鈍': '純頓', '穏': '隠穂', '革': '草章', '躍': '濯曜', '停': '亭低', '滞': '帯済', '衰': '哀衷', '復': '複腹',
    '築': '筑竹', '志': '忘忠', '忍': '刃認', '耐': '而需', '栄': '営労', '誉': '挙興', '克': '兄競', '導': '道尊',
    '訓': '川順', '卒': '率枠', '修': '条悠', '了': '子予', '免': '晩勉', '宇': '字守', '宙': '油由', '星': '早里',
    # Kanji N2 (Sendai)
    '仙': '仏仲', '杉': '松彩', '祈': '析折', '尊': '導遵', '周': '調同', '創': '倉割', '製': '制裂', '誇': '詐評',
    '蔵': '臓茂', '醸': '譲壌', '酔': '砕粋', '瓶': '餅併', '酢': '昨作', '粉': '紛粒', '糖': '唐精', '舌': '古千',
    '炭': '灰岩', '炉': '戸灯', '漬': '積責', '鉢': '針鉄', '盆': '益皿', '厚': '原庁', '薄': '簿博', '浪': '朗娘',
    '浅': '残銭', '底': '低抵', '宝': '実室', '玉': '王主', '珠': '株殊', '珍': '診参', '霜': '露霧', '嵐': '風岸',
    '虹': '紅江', '溶': '容浴', '暦': '歴厚', '宵': '消削', '陰': '隠陽', '瞬': '瞳眠', '剣': '険検', '刀': '力刃',
    '弓': '引弱', '矢': '失夫', '旗': '族旅', '陣': '陳庫', '兵': '丘岳', '棟': '東凍', '廊': '郎朗', '床': '麻庁',
    '垣': '恒但', '塀': '坪併', '棚': '崩明', '袖': '軸油', '帯': '滞常', '絹': '綿線', '毛': '手宅', '角': '魚用',
    '爪': '氏反', '巣': '果単', '鹿': '麗麻', '熊': '能態', '鉱': '広拡', '粗': '組祖', '軟': '軽較', '硬': '便更',
    '緩': '暖援', '均': '約釣', '奥': '臭具', '丈': '夫史', '倍': '培陪', '億': '憶意', '兆': '逃挑', '零': '令雷',
    '級': '吸扱', '範': '簡犯', '典': '曲興', '囲': '困固', '包': '句抱', '貼': '粘点', '磨': '魔麻', '掘': '堀屈',
    '埋': '理里', '挿': '押抽', '添': '漆泰', '替': '潜賛', '補': '捕浦', '乱': '辞舌', '宛': '腕完', '籍': '簡簿',
    '覧': '監鑑', '閲': '関説', '述': '術迷', '著': '署暑', '傾': '頃領', '揺': '描掲', '召': '招沼', '誘': '透秀',
    '伴': '判半', '従': '徒待', '腸': '腹湯', '肺': '市脂', '肝': '汗刊', '脳': '悩胸', '膝': '漆添', '腕': '宛完',
    '胸': '凶胴', '診': '珍参', '療': '寮料', '看': '着盾', '剤': '斉済', '課': '果菓', '賃': '貸質', '稼': '家嫁',
    '債': '責借', '札': '礼机', '票': '標要', '貴': '遺責', '秀': '季委', '繁': '緊敏', '盛': '成皿', '儀': '義議',
}

# Tulisan sungguhan yang tidak ada di materi Paw tetapi tidak boleh jadi pengecoh tulis kanji karena juga benar: kata
# lain berbacaan sama (放言 dibaca ほうげん seperti 方言) dan ejaan lain (坐った untuk 座った). Tambahkan di sini kalau
# ada pengecoh baru yang ternyata kata sungguhan.
REAL_SPELLINGS = frozenset({'放言', '坐った', '鍛練', '古郷', '気笛', '最少', '授賞'})
# Bacaan kamus alternatif yang juga sah untuk ejaan berkanji tertentu tanpa konteks, jadi tidak boleh jadi pengecoh baca.
REAL_READINGS = {
    '皆': frozenset({'みな'}),
    '分別': frozenset({'ふんべつ'}),
    '分別する': frozenset({'ふんべつする'}),
    '面倒くさい': frozenset({'めんどくさい'}),
    '水底': frozenset({'みなぞこ'}),
    '湿気': frozenset({'しけ'}),
    '行き先': frozenset({'ゆきさき'}),
}
# Akhiran terikat tanpa konteks (月 = がつ) dan kata bantu yang lazim ditulis kana (出来る) tidak dijadikan soal baca/tulis.
SKIP_VOCAB = frozenset({'month-o', 'can-v'})
KANA_PREFERRED = frozenset({'出来る', '出来', '有る', '在る', '居る', '成る'})
# Frasa kalimat panjang (mis. 手伝っていただけませんか) tidak masuk bank baca/tulis kosakata tunggal.
MAX_VOCAB_SPELLING = 8

# Hindari menghasilkan ぢ/づ baru (sangat jarang di ejaan modern, mudah ketahuan sebagai pengecoh palsu).
VOICED = dict(zip('かきくけこさしすせそたてとはひふへほ', 'がぎぐげござじずぜぞだでどばびぶべぼ'))
VOICED.update({v: k for k, v in list(VOICED.items())})
VOICED.update({'ぢ': 'ち', 'づ': 'つ'})
SOKUON_NEXT = set('かきくけこさしすせそたちつてとぱぴぷぺぽ')
O_ROW = set('こそとのほもよろごぞどぼぽ')
U_LONG = set('くすつふゆ')
SMALL = set('ゃゅょぁぃぅぇぉ')
SMALL_LONG = set('ゅょ')
VOWEL_SWAP = {
    'あ': 'お', 'い': 'え', 'う': 'お', 'え': 'い', 'お': 'あ',
    'か': 'こ', 'き': 'け', 'く': 'こ', 'け': 'き', 'こ': 'く',
    'さ': 'そ', 'し': 'せ', 'す': 'そ', 'せ': 'し', 'そ': 'さ',
    'た': 'と', 'ち': 'て', 'つ': 'と', 'て': 'ち', 'と': 'た',
    'な': 'の', 'に': 'ね', 'ぬ': 'の', 'ね': 'に', 'の': 'な',
    'は': 'ほ', 'ひ': 'へ', 'ふ': 'ほ', 'へ': 'ひ', 'ほ': 'は',
    'ま': 'も', 'み': 'め', 'む': 'も', 'め': 'み', 'も': 'ま',
    'ら': 'ろ', 'り': 'れ', 'る': 'ろ', 'れ': 'り', 'ろ': 'ら',
}
# Penjaga kemiripan pilihan arti Indonesia agar dua terjemahan yang maknanya praktis sama tidak muncul bersama.
ID_STOP = frozenset({
    'yang', 'di', 'ke', 'dari', 'dan', 'atau', 'ini', 'itu', 'adalah', 'ada',
    'dengan', 'untuk', 'pada', 'dalam', 'karena', 'sebab', 'jadi', 'kalau', 'jika', 'bila',
    'sudah', 'telah', 'sedang', 'akan', 'masih', 'saja', 'hanya', 'cuma', 'juga', 'pun',
    'ya', 'sih', 'nih', 'lho', 'deh', 'kan', 'dong', 'nya', 'saat', 'ketika', 'waktu',
})
ID_NORM = {'tak': 'tidak', 'nggak': 'tidak', 'gak': 'tidak', 'enggak': 'tidak', 'sebelum': 'belum'}
ID_NEG = frozenset({'tidak', 'bukan', 'jangan', 'belum', 'tanpa', 'apakah'})


def load():
    """Kata, kanji pembawa, pola, dan latihan tiap Paw (urutan tetap)."""
    paws = {}
    for n in range(1, max(last for _, last in LEVELS.values()) + 1):
        with open(os.path.join(ROOT, f'paw-{n:02d}.json'), encoding='utf-8') as f:
            paw = json.load(f)
        drills = []

        def walk(node):
            if isinstance(node, dict):
                if node.get('kind') == 'drill':
                    drills.append(node)
                for value in node.values():
                    walk(value)
            elif isinstance(node, list):
                for value in node:
                    walk(value)

        walk(paw['steps'])
        paws[n] = {'words': paw['words'], 'carriers': [c['char'] for c in paw.get('carriers', [])],
                   'patterns': paw.get('patterns') or {}, 'drills': drills}
    return paws


def sentence_of(drill):
    if drill['type'] in ('L02', 'L03'):
        return drill['jp']
    if drill['type'] == 'L09':
        return drill['before'] + drill['choices'][drill['answer']] + drill['after']
    if drill['type'] == 'L06' and isinstance(drill.get('tokens'), list):
        return ''.join(drill['tokens'])
    return None


def paw_sentences(last):
    """Semua kalimat Paw 1 sampai `last`: {kalimat: {'keys': pola yang dilatihnya, 'meaning': arti Indonesia dan
    Inggris}}. Dari latihan susun dan isi, kalimat dengar dan baca, dan contoh tulis; arti dari latihan dipakai dulu."""
    drills, lines, writes = [], [], []

    def walk(node):
        if isinstance(node, dict):
            if node.get('kind') == 'drill':
                # Susun arti tanpa `tokens`: kalimat Jepangnya tampil utuh di `jp`.
                text = sentence_of(node) or node.get('jp')
                if text and node['type'] in ('L06', 'L09') and isinstance(node.get('meaning'), dict):
                    drills.append((text, node.get('trains'), node['meaning']))
            elif node.get('kind') in ('listen', 'read'):
                lines.extend((line['jp'], line.get('pattern'), line['meaning']) for line in node.get('lines', [])
                             if line.get('jp') and isinstance(line.get('meaning'), dict))
            elif node.get('kind') == 'write' and node.get('example'):
                prompt = node['prompt']
                writes.append((node['example'], node.get('target'),
                               {lang: sentence_case(_unquote(prompt[lang].split(': ', 1)[-1])) for lang in ('id', 'en')}))
            for value in node.values():
                walk(value)
        elif isinstance(node, list):
            for value in node:
                walk(value)

    for n in range(1, last + 1):
        with open(os.path.join(ROOT, f'paw-{n:02d}.json'), encoding='utf-8') as f:
            walk(json.load(f)['steps'])
    found = {}
    for text, key, meaning in [*drills, *lines, *writes]:
        entry = found.setdefault(text, {'keys': set(), 'meaning': None})
        if key:
            entry['keys'].add(key)
        entry['meaning'] = entry['meaning'] or meaning
    return found


def _unquote(text):
    return text[1:-1] if len(text) >= 2 and text[0] == '“' and text[-1] == '”' else text


def sentence_case(text):
    return text[:1].upper() + text[1:]


def shuffled(choices, answer, seed):
    order = list(range(len(choices)))
    random.Random(seed).shuffle(order)
    return [choices[i] for i in order], order.index(answer)


def tail_of(spelling, reading):
    """Okurigana: akhiran kana yang sama di tulisan dan bacaan."""
    n = 0
    while n < min(len(spelling), len(reading)) - 1 and spelling[-1 - n] == reading[-1 - n] \
            and not KANJI_RE.match(spelling[-1 - n]):
        n += 1
    return n


def valid_kana(text):
    """Tolak bacaan yang melanggar fonotaktik kana modern (mis. ゃう, うう, っ ganda, んっ, うっ)."""
    if not text or text[0] in 'っんー' or text[0] in SMALL or text[-1] == 'っ':
        return False
    if text.count('っ') > 1:
        return False
    if any(bad in text for bad in ('うう', 'っっ', 'んっ', 'ーっ', 'うっ')):
        return False
    for a, b in zip(text, text[1:]):
        if a == 'っ' and b not in SOKUON_NEXT:
            return False
        if a in SMALL and b in SMALL:
            return False
        if a in SMALL and a not in SMALL_LONG and b == 'う':
            return False
    return True


def misreadings(stem, tail='', kanji_len=2):
    """Bacaan salah yang mirip dan tetap sah secara fonotaktik: panjang-pendek vokal, tenten, dan tsu kecil."""
    long_, voice, sokuon, shift, long_kun = [], [], [], [], []
    has_sokuon = 'っ' in (stem + tail)
    for i, ch in enumerate(stem):
        nxt = stem[i + 1] if i + 1 < len(stem) else tail[:1]
        prev = stem[i - 1] if i > 0 else ''
        if ch in O_ROW and nxt != 'う' and nxt not in SMALL and prev not in SMALL:
            if kanji_len >= 2:
                if i + 1 < len(stem) or len(stem) >= 2:
                    long_.append(stem[:i + 1] + 'う' + stem[i + 1:])
            elif i + 1 < len(stem) and len(stem) >= 2:
                long_kun.append(stem[:i + 1] + 'う' + stem[i + 1:])
        if ch in U_LONG and kanji_len >= 2 and i + 1 < len(stem) and nxt != 'う' and nxt not in SMALL:
            long_.append(stem[:i + 1] + 'う' + stem[i + 1:])
        if ch == 'う' and i > 0:
            long_.append(stem[:i] + stem[i + 1:])
        if ch in SMALL_LONG and nxt != 'う':
            long_.append(stem[:i + 1] + 'う' + stem[i + 1:])
        if ch in VOICED:
            voice.append(stem[:i] + VOICED[ch] + stem[i + 1:])
        if ch == 'っ':
            sokuon.append(stem[:i] + stem[i + 1:])
        elif (not has_sokuon and kanji_len >= 2 and i > 0 and ch in SOKUON_NEXT
              and prev not in 'っんーう' and prev not in SMALL and nxt not in SMALL):
            sokuon.append(stem[:i] + 'っ' + stem[i:])
        if (ch in VOWEL_SWAP and nxt not in SMALL and prev not in SMALL
                and not (ch == 'う' and prev in (O_ROW | U_LONG | SMALL_LONG))):
            shift.append(stem[:i] + VOWEL_SWAP[ch] + stem[i + 1:])
        if ch == 'ん' and i > 0:
            shift.append(stem[:i] + stem[i + 1:])
    out = []
    for group in zip_longest(long_, voice, sokuon):
        out += [x for x in group if x]
    return out + shift + long_kun


def _id_tokens(text):
    out = set()
    for word in re.findall(r'[a-z]+', text.lower()):
        word = ID_NORM.get(word, word)
        if word in ID_STOP:
            continue
        if len(word) >= 6:
            for suf in ('nya', 'kan', 'lah', 'kah'):
                if word.endswith(suf) and len(word) - len(suf) >= 4:
                    word = word[:-len(suf)]
                    break
            for pre in ('meng', 'meny', 'mem', 'men', 'me', 'ber', 'ter', 'per', 'di'):
                if word.startswith(pre) and len(word) - len(pre) >= 4:
                    word = word[len(pre):]
                    break
        out.add(word)
    return out


def _too_similar(a, b):
    if a.strip().lower() == b.strip().lower():
        return True
    if a.rstrip().endswith('?') != b.rstrip().endswith('?'):
        return False
    ta, tb = _id_tokens(a), _id_tokens(b)
    if not ta or not tb or (ta & ID_NEG) != (tb & ID_NEG):
        return False
    inter = len(ta & tb)
    return ta == tb or (inter >= 3 and inter / len(ta | tb) >= 0.72)


def _has_similar_choices(choices):
    texts = [c['id'] if isinstance(c, dict) else c for c in choices]
    for i in range(len(texts)):
        for j in range(i + 1, len(texts)):
            if _too_similar(texts[i], texts[j]):
                return True
    return False


def _interleave_by_paw(entries):
    grouped = {}
    for entry in entries:
        grouped.setdefault(entry['source'], []).append(entry)
    for paw in grouped:
        grouped[paw].sort(key=lambda e: (e['n'] != e['source'],))
    ordered_keys = sorted(grouped)
    return [e for row in zip_longest(*(grouped[k] for k in ordered_keys)) for e in row if e]


def miswritings(spelling, stem_len, reading, reading_stem):
    swaps = []
    for i, ch in enumerate(spelling[:stem_len]):
        for other in LOOKALIKE.get(ch, ''):
            swaps.append(spelling[:i] + other + spelling[i + 1:])
    okuri = []
    tail = spelling[stem_len:]
    if tail and len(reading_stem) > 1:
        okuri.append(spelling[:stem_len] + reading_stem[-1] + tail)
    out = []
    for group in zip(*(g + [None] * 8 for g in (swaps[0::2], swaps[1::2], okuri))):
        out += [x for x in group if x]
    return out


class Bank:
    def __init__(self, paws, level, en, skip=frozenset()):
        self.paws, self.level, self.en = paws, level, en
        # Kalimat yang sudah ada di bank level sebelumnya: tidak dipakai lagi supaya N4 tidak mengulang soal N5.
        self.skip = skip
        self.first, self.last = LEVELS[level]
        self.taught = {c for n in range(1, self.last + 1) for c in paws[n]['carriers']}
        self.words = {}
        for n in range(1, self.last + 1):
            for word in paws[n]['words']:
                self.words.setdefault(word['key'], {**word, 'paw': n})
        all_words = [w for p in paws.values() for w in p['words']]
        self.readings = {w['jp'] for w in all_words}
        self.spellings = {s for w in all_words for s in w.get('spellings') or []}
        self.readings_of = {}
        self.spellings_of = {}
        for w in all_words:
            for s in w.get('spellings') or []:
                self.readings_of.setdefault(s, set()).add(w['jp'])
                self.spellings_of.setdefault(w['jp'], set()).add(s)
        self.prefix = level.lower()
        self.problems = []

    def bare(self, text):
        return set(KANJI_RE.findall(text)) <= self.taught

    def pattern(self, key, at):
        """Pola yang dilatih: Paw terakhir sampai `at` yang mengenalkannya."""
        for n in range(at, 0, -1):
            pattern = self.paws[n]['patterns'].get(key)
            if pattern and 'reason' in pattern:
                return n, pattern
        return None

    def translate(self, text, english):
        """Terjemahan yang sudah ada di kamus tetap dipakai; hanya teks baru yang ditambahkan."""
        if text not in KNOWN_EN:
            self.en.setdefault(text, english)

    def explain(self, why_id, why_en):
        self.translate(why_id, why_en)
        return why_id

    def own_drills(self):
        for n in range(self.first, self.last + 1):
            for drill in self.paws[n]['drills']:
                yield n, drill

    def kosakata(self):
        sentences = []
        for n, drill in self.own_drills():
            text = sentence_of(drill)
            if text and self.bare(text) and not LATIN_RE.search(text) and '{' not in text:
                sentences.append((n, drill, text))
        out, used = [], set()
        for n in range(self.first, self.last + 1):
            for word in self.paws[n]['words']:
                for kind in ('baca', 'tulis'):
                    question = self.vocab(kind, n, word, sentences, used)
                    if question:
                        out.append(question)
        if self.level == 'N3':
            out.extend(self.kotoba_n3_kosakata(used))
        return out

    def kotoba_n3_kosakata(self, used):
        """Soal kosakata N3 tambahan dari content/kotoba-n3.json (baca, tulis, dan isi rumpang konteks)."""
        path = os.path.join(ROOT, 'kotoba-n3.json')
        if not os.path.exists(path):
            return []
        with open(path, encoding='utf-8') as f:
            data = json.load(f)
        # Daftarkan bacaan & ejaan Kotoba N3 agar pengecoh baca/tulis tidak pernah kebetulan kata sungguhan.
        for theme in data.get('themes', []):
            for word in theme.get('words', []):
                jp, kana = word['jp'], word['kana']
                self.readings.add(kana)
                if jp != kana:
                    self.spellings.add(jp)
                    self.readings_of.setdefault(jp, set()).add(kana)
                    self.spellings_of.setdefault(kana, set()).add(jp)
        def align_runs(jp_text, kana_text):
            """Pasangkan gugus kanji dan non-kanji dengan bacaan kananya (jaminan G45 dari kotoba_n3.py)."""
            if not KANJI_RE.search(jp_text):
                return [(jp_text, kana_text)] if jp_text == kana_text else None
            runs = re.findall(r'[一-鿿々]+|[^一-鿿々]+', jp_text)
            pat = '^' + ''.join('(.+)' if KANJI_RE.search(r) else re.escape(r) for r in runs) + '$'
            m = re.match(pat, kana_text)
            if not m:
                return None
            out_runs = []
            gi = 1
            for r in runs:
                if KANJI_RE.search(r):
                    out_runs.append((r, m.group(gi)))
                    gi += 1
                else:
                    out_runs.append((r, r))
            return out_runs

        def bare_context(ex_jp, ex_kana, target_jp):
            """Untuk soal Latsol tanpa furigana: ubah hanya gugus kanji konteks di luar self.taught ke kananya."""
            at = ex_jp.find(target_jp)
            if at < 0 or ex_jp.count(target_jp) != 1:
                return None, None
            aligned = align_runs(ex_jp, ex_kana)
            if not aligned:
                return None, None
            t_start, t_end = at, at + len(target_jp)
            pos = 0
            out_jp = []
            blank_jp, blank_kana = [], []
            emitted_blank = False
            blank_ok = True
            for seg_jp, seg_kana in aligned:
                s0, s1 = pos, pos + len(seg_jp)
                pos = s1
                if s1 <= t_start or s0 >= t_end:
                    # Gugus konteks murni di luar kata target.
                    if KANJI_RE.search(seg_jp) and not self.bare(seg_jp):
                        out_jp.append(seg_kana)
                        blank_jp.append(seg_kana)
                        blank_kana.append(seg_kana)
                    else:
                        out_jp.append(seg_jp)
                        blank_jp.append(seg_jp)
                        blank_kana.append(seg_kana)
                elif s0 >= t_start and s1 <= t_end:
                    # Gugus seluruhnya berada di dalam kata target.
                    out_jp.append(seg_jp)
                    if not emitted_blank:
                        blank_jp.append(BLANK)
                        blank_kana.append(BLANK)
                        emitted_blank = True
                elif not KANJI_RE.search(seg_jp):
                    # Gugus non-kanji yang memotong batas awal/akhir kata target.
                    out_jp.append(seg_jp)
                    if s0 < t_start:
                        pre = seg_jp[:t_start - s0]
                        blank_jp.append(pre)
                        blank_kana.append(pre)
                    if not emitted_blank:
                        blank_jp.append(BLANK)
                        blank_kana.append(BLANK)
                        emitted_blank = True
                    if s1 > t_end:
                        post = seg_jp[t_end - s0:]
                        blank_jp.append(post)
                        blank_kana.append(post)
                else:
                    # Gugus kanji terpotong sebagian oleh target_jp: tidak aman dirumpangkan.
                    out_jp.append(seg_jp)
                    blank_ok = False
            ctx_jp = ''.join(out_jp)
            b_pair = (''.join(blank_jp), ''.join(blank_kana)) if blank_ok and emitted_blank else None
            return ctx_jp, b_pair

        out = []
        for theme in data.get('themes', []):
            words = theme.get('words', [])
            for word in words:
                key, jp, kana = word['key'], word['jp'], word['kana']
                ex = word['example']
                ex_jp, ex_kana, ex_id = ex['jp'], ex['kana'], ex['meaning']
                mid = word['meaning']
                men = self.en.get(mid) or KNOWN_EN.get(mid) or mid
                ex_en = self.en.get(ex_id) or KNOWN_EN.get(ex_id) or ex_id
                if not self.bare(jp) or LATIN_RE.search(ex_jp) or '{' in ex_jp:
                    continue
                ctx_jp, blank_pair = bare_context(ex_jp, ex_kana, jp)
                if not ctx_jp or not self.bare(ctx_jp) or ctx_jp.count(jp) != 1:
                    continue
                at = ctx_jp.find(jp)
                before = ctx_jp[at - 1] if at else ''
                after = ctx_jp[at + len(jp)] if at + len(jp) < len(ctx_jp) else ''
                # 1. Soal baca & tulis kanji untuk kata berkanji yang semua kanjinya diajarkan di N5-N3.
                if KANJI_RE.search(jp) and KANA_RE.match(kana) and len(jp) <= MAX_VOCAB_SPELLING:
                    tail = tail_of(jp, kana)
                    stem = jp[:len(jp) - tail]
                    reading_stem = kana[:len(kana) - tail]
                    if (stem and all(KANJI_RE.match(c) for c in stem) and reading_stem
                            and not KANJI_RE.match(before) and not (tail == 0 and KANJI_RE.match(after))):
                        if ('baca', ctx_jp) not in used:
                            rtail = kana[len(reading_stem):]
                            wrong = [w + rtail for w in misreadings(reading_stem, rtail, len(stem))
                                     if valid_kana(w + rtail)]
                            blocked = set(self.readings_of.get(jp, ())) | REAL_READINGS.get(jp, frozenset())
                            wrong = [w for w in dict.fromkeys(wrong)
                                     if w != kana and w not in self.readings and w not in blocked]
                            if len(wrong) >= 3:
                                used.add(('baca', ctx_jp))
                                qid = f'n3-kn3-baca-{key}'
                                choices, answer = shuffled([kana, *wrong[:3]], 0, qid)
                                why = self.explain(
                                    f'{jp} dibaca {kana}, artinya “{mid}”.',
                                    f'{jp} is read {kana} and means “{men}”.',
                                )
                                out.append({'id': qid, 'kind': 'baca', 'text': ctx_jp, 'mark': jp,
                                            'choices': choices, 'answer': answer, 'paws': [97], 'why': why})
                        if ('tulis', ctx_jp) not in used:
                            wrong = [w for w in dict.fromkeys(miswritings(jp, len(stem), kana, reading_stem))
                                     if w != jp and w not in self.spellings
                                     and w not in self.spellings_of.get(kana, ()) and w not in REAL_SPELLINGS]
                            if len(wrong) >= 3:
                                shown = ctx_jp.replace(jp, kana, 1)
                                if shown.find(kana) == at:
                                    used.add(('tulis', ctx_jp))
                                    qid = f'n3-kn3-tulis-{key}'
                                    choices, answer = shuffled([jp, *wrong[:3]], 0, qid)
                                    why = self.explain(
                                        f'{kana} ditulis {jp}, artinya “{mid}”.',
                                        f'{kana} is written {jp} and means “{men}”.',
                                    )
                                    out.append({'id': qid, 'kind': 'tulis', 'text': shown, 'mark': kana,
                                                'choices': choices, 'answer': answer, 'paws': [97], 'why': why})
                # 2. Soal isi rumpang konteks (文脈規定) terkurasi (n3/kotoba_n3_latsol.py) agar hanya 1 jawaban benar (G44).
                from n3.kotoba_n3_latsol import CURATED_PILIH
                curated_wrong = CURATED_PILIH.get(key)
                if (curated_wrong and blank_pair and ('pilih', ctx_jp) not in used
                        and not KANJI_RE.match(before) and not KANJI_RE.match(after)
                        and len(curated_wrong) == 3
                        and all(self.bare(c) and c != jp for c in curated_wrong)
                        and len(set([jp, *curated_wrong])) == 4):
                    blank_text, blank_kana = blank_pair
                    if blank_text.count(BLANK) == 1 and blank_kana.count(BLANK) == 1:
                        used.add(('pilih', ctx_jp))
                        qid = f'n3-kn3-pilih-{key}'
                        choices, answer = shuffled([jp, *curated_wrong], 0, qid)
                        why = self.explain(
                            f'{jp} artinya “{mid}”. Artinya: {ex_id}',
                            f'{jp} means “{men}”. It means: {ex_en}',
                        )
                        out.append({'id': qid, 'kind': 'pilih', 'text': blank_text, 'kana': blank_kana,
                                    'choices': choices, 'answer': answer, 'paws': [97], 'why': why})
        return out

    def vocab(self, kind, n, word, sentences, used):
        spellings = word.get('spellings') or []
        if not spellings:
            return None
        spelling, reading = spellings[0], word['jp']
        if (word['key'] in SKIP_VOCAB or spelling in KANA_PREFERRED
                or word['meaning']['id'].endswith('-') or len(spelling) > MAX_VOCAB_SPELLING):
            return None
        if not KANA_RE.match(reading) or not self.bare(spelling):
            return None
        tail = tail_of(spelling, reading)
        stem, reading_stem = spelling[:len(spelling) - tail], reading[:len(reading) - tail]
        if not stem or not all(KANJI_RE.match(c) for c in stem) or not reading_stem:
            return None

        def fits(text):
            at = text.find(spelling)
            if at < 0 or text.count(spelling) != 1:
                return False
            before = text[at - 1] if at else ''
            after = text[at + len(spelling)] if at + len(spelling) < len(text) else ''
            return not KANJI_RE.match(before) and not (tail == 0 and KANJI_RE.match(after))

        found = sorted(((len(t), i) for i, (m, d, t) in enumerate(sentences)
                        if word['key'] in d.get('words', []) and fits(t) and (kind, t) not in used))
        if not found:
            return None
        _, index = found[0]
        _, drill, text = sentences[index]
        meaning = word['meaning']
        if kind == 'baca':
            rtail = reading[len(reading_stem):]
            wrong = [w + rtail for w in misreadings(reading_stem, rtail, len(stem)) if valid_kana(w + rtail)]
            blocked = set(self.readings_of.get(spelling, ())) | REAL_READINGS.get(spelling, frozenset())
            wrong = [w for w in dict.fromkeys(wrong)
                     if w != reading and w not in self.readings and w not in blocked]
            if len(wrong) < 3:
                return None
            choices, mark, shown = [reading, *wrong[:3]], spelling, text
            why = self.explain(f'{spelling} dibaca {reading}, artinya “{meaning["id"]}”.',
                               f'{spelling} is read {reading} and means “{meaning["en"]}”.')
        else:
            wrong = [w for w in dict.fromkeys(miswritings(spelling, len(stem), reading, reading_stem))
                     if w != spelling and w not in self.spellings and w not in self.spellings_of.get(reading, ())
                     and w not in REAL_SPELLINGS]
            if len(wrong) < 3:
                return None
            shown = text.replace(spelling, reading, 1)
            if shown.find(reading) != text.find(spelling):
                return None
            choices, mark = [spelling, *wrong[:3]], reading
            why = self.explain(f'{reading} ditulis {spelling}, artinya “{meaning["id"]}”.',
                               f'{reading} is written {spelling} and means “{meaning["en"]}”.')
        used.add((kind, text))
        qid = f'{self.prefix}-{kind}-{word["key"]}'
        choices, answer = shuffled(choices, 0, qid)
        return {'id': qid, 'kind': kind, 'text': shown, 'mark': mark, 'choices': choices, 'answer': answer,
                'paws': [n], 'why': why}

    def pola(self):
        """Tata bahasa N5, N4, dan N3 ala JLPT, dari latsol_pola.py: kurung di pola yang diajarkan Paw level ini, empat pilihan.
        Kalimatnya kalimat Paw sungguhan; tiga pengecohnya ditulis tangan dan harus membuat kalimat yang salah."""
        sentences = paw_sentences(self.last)
        introduced = {}
        for n in range(self.first, self.last + 1):
            for key, pattern in self.paws[n]['patterns'].items():
                if 'reason' in pattern:
                    introduced.setdefault(key, n)
        out, seen = [], set()
        for n, key, marked, wrong in POLA:
            if not self.first <= n <= self.last:
                continue
            at = f'Latihan soal {self.level} pola {key}'
            parts = re.fullmatch(r'([^【】]*)【([^【】|]+)(?:\|([^【】|]+))?】([^【】]*)', marked)
            if not parts or key in seen:
                self.problems.append(f'{at}: kalimat harus punya satu 【jawaban】 dan satu soal per pola')
                continue
            seen.add(key)
            before, written, kana, after = parts.groups()
            sentence = before + written + after
            answer = kana or written
            entry = sentences.get(sentence)
            if not entry or key not in entry['keys']:
                self.problems.append(f'{at}: bukan kalimat Paw untuk pola ini: {sentence}')
                continue
            if introduced.get(key) != n:
                self.problems.append(f'{at}: pola dikenalkan Paw {introduced.get(key)}, bukan Paw {n}')
                continue
            choices = [answer, *wrong]
            if len(wrong) != 3 or len(set(choices)) != 4 or not all(2 <= len(c) <= 8 for c in choices):
                self.problems.append(f'{at}: butuh tiga pengecoh berbeda, tiap pilihan 2 sampai 8 huruf')
                continue
            if not self.bare(sentence + ''.join(choices)) or LATIN_RE.search(sentence) or '{' in sentence:
                self.problems.append(f'{at}: kanji belum diajarkan atau kalimat bermarkah')
                continue
            for c in wrong:
                if c.startswith(answer) or answer.startswith(c):
                    self.problems.append(f'{at}: pengecoh {c} berimpit dengan jawaban {answer}')
                elif before + c + after in sentences:
                    self.problems.append(f'{at}: pengecoh {c} membuat kalimat yang ada di Paw (G44)')
            pattern = self.paws[n]['patterns'][key]
            reason, meaning = pattern['reason'], entry['meaning']
            why = self.explain(f'{reason["id"]} Artinya: {meaning["id"]}', f'{reason["en"]} It means: {meaning["en"]}')
            qid = f'{self.prefix}-pola-{key}'
            shown, index = shuffled(choices, 0, qid)
            out.append({'id': qid, 'kind': 'pilih', 'text': before + BLANK + after, 'choices': shown,
                        'answer': index, 'paws': [n], 'why': why})
        return out

    def tatabahasa(self):
        if self.level in POLA_LEVELS:
            return self.pola()
        out, seen = [], set()
        for n, drill in self.own_drills():
            if drill['type'] != 'L09' or not drill.get('trains'):
                continue
            text = drill['before'] + BLANK + drill['after']
            if text in seen or text in self.skip or not self.bare(text + ''.join(drill['choices'])) \
                    or LATIN_RE.search(text):
                continue
            if self.ambiguous(drill):
                continue
            found = self.blank_pattern(drill, n)
            if not found:
                continue
            seen.add(text)
            source, reason = found
            meaning = drill['meaning']
            why = self.explain(f'{reason["id"]} Artinya: {meaning["id"]}',
                               f'{reason["en"]} It means: {meaning["en"]}')
            qid = f'{self.prefix}-pilih-{n:02d}-{drill["key"]}'
            choices, answer = shuffled(drill['choices'], drill['answer'], qid)
            out.append({'id': qid, 'kind': 'pilih', 'text': text, 'choices': choices, 'answer': answer,
                        'paws': [source], 'why': why})
        return out

    @staticmethod
    def covers(n, key, drill):
        """Apakah penanda pola (pattern_markers) mengenai isian kurung; None kalau polanya tanpa penanda."""
        marker = MARKERS.get(f'paw-{n:02d}', {}).get(key)
        if marker is None:
            return None
        answer = drill['choices'][drill['answer']]
        start = len(kana_of(drill['before']))
        end = start + len(kana_of(answer))
        full = kana_of(drill['before'] + answer + drill['after'])
        return any(m.start() < end and m.end() > start for m in re.finditer(marker, full))

    def blank_pattern(self, drill, n):
        """Penjelasan isian kurung: alasan pola latihannya kalau penandanya mengenai kurung, kalau tidak fungsi
        partikel yang mengisi kurung, supaya penjelasan tidak membahas bagian kalimat lain."""
        found = self.pattern(drill['trains'], n)
        if found and self.covers(found[0], drill['trains'], drill) is not False:
            return found[0], found[1]['reason']
        reason = PARTICLE_WHY.get(drill['choices'][drill['answer']])
        return (n, reason) if reason else None

    @staticmethod
    def ambiguous(drill):
        """Pengecoh の di antara dua kata benda (この店（の）ラーメン) juga membentuk kalimat yang benar."""
        wrong = [c for i, c in enumerate(drill['choices']) if i != drill['answer']]
        return 'の' in wrong and NOUNISH.match(drill['before'][-1:]) and NOUNISH.match(drill['after'][:1])

    def sentence_pools(self):
        """Kalimat Paw beserta pilihan artinya: latihan dengar ke Mendengar, latihan baca ke Membaca. Disebar merata
        per Paw (maks 2 per Paw sumber dulu, baru longgar bila bank belum cukup) supaya satu Paw tidak mendominasi."""
        listen_raw, read_raw, seen = [], [], set(self.skip)
        for n, drill in self.own_drills():
            if drill['type'] not in ('L02', 'L03') or not isinstance(drill['choices'][0], dict):
                continue
            text = drill['jp']
            answer = drill['choices'][drill['answer']]
            if (text in seen or not self.bare(text) or not SENTENCE_END.search(answer['id'])
                    or _has_similar_choices(drill['choices'])):
                continue
            entry = self.meaning_question(n, drill)
            if entry:
                seen.add(text)
                (listen_raw if drill['type'] == 'L02' else read_raw).append(entry)
        extra = self.bank_sentences(seen)
        read_cands = _interleave_by_paw(read_raw)
        listen_cands = sorted(_interleave_by_paw(listen_raw), key=lambda e: not _has_slow_clip(e['drill']['jp']))
        extra_cands = _interleave_by_paw(extra)
        listen_extra = sorted(extra_cands, key=lambda e: not _has_slow_clip(e['drill']['jp']))
        read, listen = [], []
        read_src, listen_src = {}, {}
        read_paw, listen_paw = {}, {}
        used = set()

        def try_take(pool, src_counts, paw_counts, candidates, cap):
            for entry in candidates:
                if len(pool) >= FILL:
                    break
                text = entry['drill']['jp']
                if text in used:
                    continue
                src, paw = entry['source'], entry['n']
                if src_counts.get(src, 0) >= cap or paw_counts.get(paw, 0) >= cap:
                    continue
                used.add(text)
                pool.append(entry)
                src_counts[src] = src_counts.get(src, 0) + 1
                paw_counts[paw] = paw_counts.get(paw, 0) + 1

        # Isi bergiliran dengan batas ketat (1 lalu 2 per Paw) agar Membaca dan Mendengar sama-sama merata.
        for cap in (1, 2):
            try_take(read, read_src, read_paw, read_cands, cap)
            try_take(listen, listen_src, listen_paw, listen_cands, cap)
            try_take(read, read_src, read_paw, extra_cands, cap)
            try_take(listen, listen_src, listen_paw, listen_extra, cap)
        # Kalau masih kurang dari FILL, longgarkan batas bertahap dan boleh pinjam dari bank pasangan.
        listen_fallback = sorted(read_cands, key=lambda e: not _has_slow_clip(e['drill']['jp']))
        for cap in range(2, FILL + 1):
            if len(read) >= FILL and len(listen) >= FILL:
                break
            try_take(read, read_src, read_paw, read_cands + extra_cands + listen_cands, cap)
            try_take(listen, listen_src, listen_paw, listen_cands + listen_extra + listen_fallback, cap)
        listen = [self.finish(entry, 'dengarArti') for entry in listen]
        read = [self.finish(entry, 'bacaArti') for entry in read]
        return read, listen

    def bank_sentences(self, seen):
        """Kalimat latihan susun Paw (L06) untuk bank arti yang masih kurang: pengecohnya arti kalimat lain dengan
        pola yang sama (Paw yang sama dulu), jadi bentuknya mirip. Diambil bergiliran per Paw supaya semua Paw ikut."""
        by_pattern, per_paw = {}, {}
        for n, drill in self.own_drills():
            if drill['type'] != 'L06' or not drill.get('trains') or not isinstance(drill.get('meaning'), dict):
                continue
            text = sentence_of(drill)
            if not text or text in seen or '{' in text or not self.bare(text) or LATIN_RE.search(text) \
                    or not SENTENCE_END.search(drill['meaning']['id']):
                continue
            seen.add(text)
            entry = {'n': n, 'drill': {**drill, 'jp': text}}
            by_pattern.setdefault(drill['trains'], []).append(entry)
            per_paw.setdefault(n, []).append(entry)
        picked = []
        for entry in [e for group in zip_longest(*per_paw.values()) for e in group if e]:
            drill = entry['drill']
            meaning = drill['meaning']
            group = by_pattern[drill['trains']]
            words = set(drill.get('words', []))
            others = sorted((e for e in group if e['drill']['meaning']['id'] != meaning['id']),
                            key=lambda e: (-len(words & set(e['drill'].get('words', []))), e['n'] != entry['n'],
                                           abs(group.index(e) - group.index(entry))))
            wrong = []
            seen_ids = set()
            for cand in others:
                cm = cand['drill']['meaning']
                cid = cm['id']
                if cid in seen_ids or _too_similar(meaning['id'], cid):
                    continue
                if any(_too_similar(prev['id'], cid) for prev in wrong):
                    continue
                seen_ids.add(cid)
                wrong.append(cm)
                if len(wrong) == 2:
                    break
            if len(wrong) < 2:
                continue
            drill = {**drill, 'choices': [meaning, *wrong], 'answer': 0}
            question = self.meaning_question(entry['n'], drill)
            if question:
                picked.append(question)
        return picked

    def meaning_question(self, n, drill):
        found = self.pattern(drill['trains'], n) if drill.get('trains') else None
        text = drill['jp']
        if found:
            source, pattern = found
            if drill.get('trains') == 'i-n' and ('大きな' in text or '小さな' in text):
                why = ('Kata penjelas khusus 大きな/小さな langsung di depan N (bukan kata sifat い biasa).',
                       'Special pre-noun modifiers 大きな/小さな go directly before N (unlike regular い-adjectives).')
            else:
                why = (pattern['reason']['id'], pattern['reason']['en'])
        else:
            source, why = n, None
            for key in reversed(drill.get('words', [])):
                word = self.words.get(key)
                if not word or word['paw'] < self.first:
                    continue
                shown = next((s for s in [*(word.get('spellings') or []), word['jp']] if s in text), None)
                if shown:
                    source = word['paw']
                    why = (f'{shown} artinya “{word["meaning"]["id"]}”.', f'{shown} means “{word["meaning"]["en"]}”.')
                    break
            if not why:
                return None
        for choice in drill['choices']:
            self.translate(choice['id'], choice['en'])
        return {'n': n, 'drill': drill, 'source': source, 'why': self.explain(*why)}

    def finish(self, entry, kind):
        drill = entry['drill']
        qid = f'{self.prefix}-{"dengar" if kind == "dengarArti" else "arti"}-{entry["n"]:02d}-{drill["key"]}'
        choices, answer = shuffled([c['id'] for c in drill['choices']], drill['answer'], qid)
        question = {'id': qid, 'kind': kind, 'text': drill['jp'] if kind == 'bacaArti' else '',
                    'choices': choices, 'answer': answer, 'native': True, 'paws': [entry['source']],
                    'why': entry['why']}
        if kind == 'dengarArti':
            question['audio'] = [{'who': 'guide', 'jp': drill['jp']}]
        return question

    def check(self, kind, questions):
        ids = set()
        for q in questions:
            at = f'Latihan soal {self.level} {kind} {q["id"]}'
            if q['id'] in ids:
                self.problems.append(f'{at}: id kembar')
            ids.add(q['id'])
            if len(set(q['choices'])) != len(q['choices']) or not 3 <= len(q['choices']) <= 4:
                self.problems.append(f'{at}: pilihan harus 3 atau 4 dan berbeda')
            if not 0 <= q['answer'] < len(q['choices']):
                self.problems.append(f'{at}: jawaban di luar pilihan')
            shown = q['text'] + ''.join(q['audio'][0]['jp'] for _ in [0] if q.get('audio'))
            if q['kind'] != 'tulis' and not q.get('native'):
                shown += ''.join(q['choices'])
            if not self.bare(shown):
                self.problems.append(f'{at}: kanji belum diajarkan {sorted(set(KANJI_RE.findall(shown)) - self.taught)}')
            if q.get('mark') and q['mark'] not in q['text']:
                self.problems.append(f'{at}: bagian bergaris tidak ada di kalimat')
            if q['kind'] == 'pilih' and BLANK not in q['text']:
                self.problems.append(f'{at}: kalimat tata bahasa tanpa kurung')
            if q['kind'] == 'dengarArti' and (q['text'] or not q.get('audio')):
                self.problems.append(f'{at}: soal mendengar harus rekaman tanpa teks')
            if not q['why'] or (q['why'] not in self.en and q['why'] not in KNOWN_EN):
                self.problems.append(f'{at}: penjelasan tanpa terjemahan Inggris')
            if not all(1 <= paw <= self.last for paw in q['paws']) or not q['paws']:
                self.problems.append(f'{at}: Paw sumber di luar level')
        if len(questions) < MIN_POOL:
            self.problems.append(f'Latihan soal {self.level} {kind}: {len(questions)} soal, minimal {MIN_POOL}')

    def build(self):
        read, listen = self.sentence_pools()
        pools = {'kosakata': self.kosakata(), 'tatabahasa': self.tatabahasa(), 'membaca': read,
                 'mendengar': listen}
        for kind in TYPES:
            self.check(kind, pools[kind])
        return {'id': f'latsol-{self.prefix}', 'level': self.level, 'pools': pools}


def build(en=None):
    en = {} if en is None else en
    paws = load()
    banks, out, skip = {}, {}, set()
    for level in LEVELS:
        banks[level] = Bank(paws, level, en, frozenset(skip))
        out[level] = banks[level].build()
        for pool in out[level]['pools'].values():
            skip.update(q['text'] or q['audio'][0]['jp'] for q in pool if q['kind'] != 'baca' and q['kind'] != 'tulis')
    problems = [p for bank in banks.values() for p in bank.problems]
    if problems:
        raise SystemExit('Latihan soal:\n  ' + '\n  '.join(problems))
    return out


def write(root=ROOT, en=None):
    for level, data in build(en).items():
        with open(os.path.join(root, f'latsol-{level.lower()}.json'), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write('\n')


if __name__ == '__main__':
    for level, data in build().items():
        print(level, {kind: len(pool) for kind, pool in data['pools'].items()})
