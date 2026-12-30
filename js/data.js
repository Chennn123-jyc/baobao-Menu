/* bbMenu · 示例数据
   原型阶段的文案、菜品、价格、规格都在这里改；正式版会换成接口数据。
   字段说明：
     featured  是否进入「主厨推荐」横滑区
     soldOut   true 时显示为已售罄，不能下单
     specs     规格组，每组单选，默认选中第一项；没有规格就写 [] */
window.BBMENU = {
  shop: {
    name: 'bbMenu 私厨',
    tagline: '一份只做给一个人的菜单',
    guest: '小满',
    greeting: '今天想吃点什么？',
    notice: '今晚 18:30 开饭，想吃什么随便点～',
    inviteCode: '0826'
  },

  categories: [
    { id: 'signature', name: '招牌硬菜' },
    { id: 'stirfry', name: '家常小炒' },
    { id: 'soup', name: '汤羹' },
    { id: 'staple', name: '主食' },
    { id: 'sweet', name: '甜品饮品' }
  ],

  dishes: [
    {
      id: 'd01', cat: 'signature', name: '外婆红烧肉', price: 38,
      desc: '肥而不腻，入口即化，汤汁拌饭能吃两碗。',
      img: 'assets/dishes/01-hongshaorou.jpg',
      tags: ['招牌', '炖 2 小时'], featured: true,
      specs: [{ name: '份量', choices: ['小份', '标准', '加量'] }]
    },
    {
      id: 'd02', cat: 'signature', name: '番茄牛腩煲', price: 45,
      desc: '牛腩慢炖到软烂，番茄熬出浓汤，酸甜开胃。',
      img: 'assets/dishes/02-niunan-bao.jpg',
      tags: ['招牌', '慢炖'], featured: true,
      specs: [{ name: '份量', choices: ['小份', '标准', '加量'] }]
    },
    {
      id: 'd03', cat: 'signature', name: '可乐鸡翅', price: 26,
      desc: '鸡翅煎到金黄再收汁，甜咸入味。',
      img: 'assets/dishes/03-kele-jichi.jpg',
      tags: ['下饭'], featured: true,
      specs: [{ name: '份量', choices: ['小份', '标准', '加量'] }]
    },
    {
      id: 'd04', cat: 'stirfry', name: '番茄炒蛋', price: 12,
      desc: '鸡蛋嫩滑、番茄多汁，永远的国民家常菜。',
      img: 'assets/dishes/04-fanqie-chaodan.jpg',
      tags: ['快手', '下饭'],
      specs: [{ name: '口味', choices: ['常规', '加糖'] }]
    },
    {
      id: 'd05', cat: 'stirfry', name: '干煸四季豆', price: 18,
      desc: '四季豆煸出虎皮，配肉末和干辣椒，干香微辣。',
      img: 'assets/dishes/05-ganbian-sijidou.jpg',
      tags: ['微辣', '下饭'],
      specs: [{ name: '辣度', choices: ['微辣', '中辣', '特辣'] }]
    },
    {
      id: 'd06', cat: 'stirfry', name: '蒜蓉西兰花', price: 14,
      desc: '大火快炒，脆嫩爽口，解腻必备。',
      img: 'assets/dishes/06-suanrong-xilanhua.jpg',
      tags: ['清淡', '素'],
      specs: []
    },
    {
      id: 'd07', cat: 'soup', name: '玉米排骨汤', price: 22,
      desc: '排骨小火慢煲，玉米清甜，一碗下去暖到胃里。',
      img: 'assets/dishes/07-yumi-paigu-tang.jpg',
      tags: ['清淡', '煲汤'],
      specs: [{ name: '份量', choices: ['小份', '标准', '加量'] }]
    },
    {
      id: 'd08', cat: 'soup', name: '紫菜蛋花汤', price: 10,
      desc: '五分钟快手汤，蛋花嫩滑，紫菜鲜香。',
      img: 'assets/dishes/08-zicai-danhua-tang.jpg',
      tags: ['快手', '清淡'],
      specs: []
    },
    {
      id: 'd09', cat: 'staple', name: '葱油拌面', price: 15,
      desc: '葱油熬到焦香，面条筋道，简单却停不下筷子。',
      img: 'assets/dishes/09-congyou-banmian.jpg',
      tags: ['快手'],
      specs: [{ name: '份量', choices: ['小份', '标准', '加量'] }]
    },
    {
      id: 'd10', cat: 'staple', name: '蛋炒饭', price: 16,
      desc: '粒粒分明，蛋香混着葱香。',
      img: 'assets/dishes/10-dan-chaofan.jpg',
      tags: ['快手'],
      specs: [{ name: '加料', choices: ['原味', '加火腿', '加虾仁'] }]
    },
    {
      id: 'd11', cat: 'sweet', name: '桂花酒酿小圆子', price: 12,
      desc: '甜酒酿加小圆子，出锅撒一把桂花。',
      img: 'assets/dishes/11-guihua-jiuniang.jpg',
      tags: ['甜品'],
      specs: [{ name: '温度', choices: ['热的', '冰的'] }]
    },
    {
      id: 'd12', cat: 'sweet', name: '冰镇酸梅汤', price: 8,
      desc: '乌梅山楂慢熬，冰镇后酸甜解腻。',
      img: 'assets/dishes/12-suanmeitang.jpg',
      tags: ['饮品'], soldOut: true,
      specs: [{ name: '温度', choices: ['冰的', '常温'] }]
    }
  ],

  dineTypes: ['堂食', '外带'],
  dineTimes: ['现在', '今天 18:30', '今天 19:00', '今天 19:30'],
  notePresets: ['少油', '少盐', '不要香菜', '多加辣', '多放醋']
};
