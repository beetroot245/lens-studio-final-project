// Question bank copied from the website's content.js.
var questions = [
  {
    id: "A01",
    prompt: "「飛牛」的「飛」代表什麼？",
    choices: ["風箏","蝴蝶","小鴨"],
    correct: 1,
    detail: "牧場以乳牛和蝴蝶連結酪農與自然生態。",
    sources: [["牧場經營理念","https://www.flyingcow.com.tw/about/"]],
  },
  {
    id: "A02",
    prompt: "如果今天你在牧場看到一頭「正在狂吃草」的牛，牠的牙齒其實有個秘密，你猜是什麼？。",
    choices: ["上排門牙是空的（沒有門牙）", "只有左右兩側有尖尖的犬齒", "牙齒每年會像鹿角一樣脫落重長"],
    correct: 0,
    detail: "牛是草食性反芻動物，上排前端其實是厚實的「齒墊」，而不是牙齒。牠們吃草是靠舌頭捲住牧草，再用下排門牙抵住齒墊把草「扯」斷。",
    sources: [["反芻動物冷知識", "https://www.flyingcow.com.tw/academy/"]],
  },
  {
    id: "A03",
    prompt: "猜猜看，牧場裡著名的「巴貝多黑肚綿羊」，其實最容易讓人誤會的一點是什麼？",
    choices: ["牠其實不是羊，是大型的狗", "牠不會像一般綿羊一樣長出厚厚的捲毛", "牠只有冬天肚子才是黑的"],
    correct: 1,
    detail: "很多人以為綿羊都像卡通裡那樣毛茸茸，但巴貝多黑肚綿羊屬於「毛用以外的短毛綿羊」，主要是耐高溫，所以外觀看起來反而有點像山羊！",
    sources: [["飛牛寫真", "https://www.flyingcow.com.tw/album/"]],
  },
  {
    id: "A04",
    prompt: "飛牛的白布丁為什麼吃起來特別Q彈，而且包裝是一顆圓圓的氣球？",
    choices: ["為了防止在運送途中壓扁", "吃的時候要拿牙籤戳破，享受「彈出來」的樂趣", "那是為了讓布丁在常溫下可以放半年"],
    correct: 1,
    detail: "這款源自北海道牧家牧場的創意設計，就是利用天然乳蛋白與特殊製程讓布丁成形，用牙籤輕輕一戳「啪」一聲彈出，是牧場最經典的體驗之一！",
    sources: [["特色產品", "https://www.flyingcow.com.tw/product/"]],
  },
  {
    id: "A05",
    prompt: "在兔寶寶的家觀察時，如果看到兔子一直「抽動鼻子」，牠通常是在做什麼？",
    choices: ["準備要打噴嚏了", "在搜集氣味與偵測環境安不安全", "因為天氣太熱正在散熱"],
    correct: 1,
    detail: "兔子的鼻子每分鐘可以抽動上百次，用來保持嗅覺靈敏、隨時警戒周遭。如果牠停止不動且鼻子也不動了，代表牠可能正在打盹喔！",
    sources: [["園區導覽", "https://www.flyingcow.com.tw/information/index.php?index_id=6"]],
  },
  {
    id: "A06",
    prompt: "哪個品項有列在牧場官網的特色產品頁？",
    choices: ["飛牛白布丁","柚子果醬","葡萄乾麵包"],
    correct: 0,
    detail: "飛牛白布丁也是牧場與日本北海道牧家牧場合作的產品。",
    sources: [["特色產品","https://www.flyingcow.com.tw/product/"],["牧場沿革","https://www.flyingcow.com.tw/about/"]],
  },
  {
    id: "B01",
    prompt: "哪一組都是園區資料提到的乳牛品種？",
    choices: ["黑山羊、綿羊","娟姍牛、荷仕登牛","水牛、黃牛"],
    correct: 1,
    detail: "品種會影響典型外形。荷仕登常見黑白斑，娟姍常見淺褐到褐色。",
    sources: [["國家文化記憶庫","https://tcmb.culture.tw/zh-tw/detail?id=331991&indexCode=Culture_Place"]],
  },
  {
    id: "B02",
    prompt: "牧場裡有些乳牛的耳朵上會掛著黃色的小牌子（耳標），這可不是裝飾品，它真正的用途是？",
    choices: ["標示哪一隻牛脾氣最暴躁", "就像牛的「身分證」，記錄出生、健康與產乳資料", "用來辨識哪一隻是牧場的「班長」"],
    correct: 1,
    detail: "耳標上的編號就像是牛隻的健保卡與身分證，讓酪農可以精準追蹤每頭牛的健康狀況、打疫苗紀錄和每天的產乳量。",
    sources: [["牧場照護知識", "https://www.flyingcow.com.tw/academy/"]],
  },
  {
    id: "B03",
    prompt: "小牛在餵奶體驗中可以不限量喝奶。",
    choices: ["是","否"],
    correct: 1,
    detail: "園方為小牛安排固定奶量，體驗也依當日情況與工作人員引導。",
    sources: [["動物農莊","https://www.flyingcow.com.tw/diy/index.php?index_m_id=2"]],
  },
  {
    id: "B04",
    prompt: "園區資料提到哪種綿羊？",
    choices: ["巴貝多黑肚綿羊","美麗諾羊","蘇格蘭黑面羊"],
    correct: 0,
    detail: "這個品種可觀察腹部的深色毛。",
    sources: [["飛牛寫真","https://www.flyingcow.com.tw/album/"]],
  },
  {
    id: "B05",
    prompt: "如果你去參加「鴨 BB 大遊行」，會發現小鴨子一聽到搖鈴聲就排隊往前衝，是因為？",
    choices: ["牠們聽懂鈴聲代表「該吃點心/飼料了」", "牧場有訓練牠們聽從樂隊指揮", "牠們天生喜歡跟著金屬敲擊聲走"],
    correct: 0,
    detail: "這是標準的動物行為訓練（制約反應）！小鴨子把鈴聲和美味的飼料連結在一起，所以一聽到聲音就會興奮地衝向目標，根本是超級吃貨大軍。",
    sources: [["鴨 BB 大遊行", "https://www.flyingcow.com.tw/diy/ins.php?index_id=5"]],
  },
  {
    id: "B06",
    prompt: "你現在手上的這杯鮮奶（或鮮奶冰淇淋），乳牛必須一直「吃草、喝水」才能產出。猜猜看，一頭乳牛一天大概需要喝掉多少水？",
    choices: ["跟人類差不多，大約 2～3 公升", "大約一個大浴缸，80～100 公升以上", "牛幾乎不喝水，水分都從草裡來"],
    correct: 1,
    detail: "牛奶有超過 85% 都是水！所以產乳期的乳牛超級會喝水，一天喝掉 80 到 100 公升甚至更多都是常態，夏天天氣熱時喝得更兇。",
    sources: [["酪農常識補充", "https://www.flyingcow.com.tw/academy/"]],
  },
];

var groups = {
    A: { title: "尖頂木屋", questions: [], index: 0, correct: 0, selected: null },
    B: { title: "紅屋頂牛舍", questions: [], index: 0, correct: 0, selected: null }
};
questions.forEach(function (question) {
    groups[question.id.charAt(0)].questions.push(question);
});

var quizObject = script.getSceneObject();
var questionHeader;
var questionBody;
var answerDetail;
var nextAction;
var optionRows = [];
var panels = [];
var keepQuestionVisible = false;
var animationStart = 0;
var animationRunning = false;
var pressedOption = null;
var pressDuration = 0.22;
var trackers = {};
var activeId = "";
var candidateId = "";
var candidateSince = 0;

function createPanel(name, top, bottom, size, delay) {
    var object = global.scene.createSceneObject(name);
    object.setParent(quizObject);
    object.layer = quizObject.layer;

    var transform = object.createComponent("Component.ScreenTransform");
    var bounds = Rect.create(-0.82, 0.82, 1 - 2 * bottom, 1 - 2 * top);
    transform.anchors = bounds;

    var text = object.createComponent("Component.Text");
    text.size = size;
    text.horizontalAlignment = HorizontalAlignment.Center;
    text.verticalAlignment = VerticalAlignment.Center;
    text.horizontalOverflow = HorizontalOverflow.Wrap;
    text.verticalOverflow = VerticalOverflow.Shrink;
    text.backgroundSettings.enabled = false;
    text.outlineSettings.enabled = true;
    text.outlineSettings.size = 0.22;

    var panel = { object: object, transform: transform, bounds: bounds, text: text, size: size, delay: delay };
    panels.push(panel);
    return panel;
}

function showPanel(panel, text) {
    panel.text.text = text;
    panel.object.enabled = text.length > 0;
}

function animatePanels(elapsed) {
    panels.forEach(function (panel) {
        if (!panel.object.enabled || (keepQuestionVisible && (panel === questionHeader || panel === questionBody))) {
            return;
        }
        var progress = Math.max(0, Math.min(1, (elapsed - panel.delay) / 0.24));
        var eased = 1 - (1 - progress) * (1 - progress);
        panel.text.textFill.color = new vec4(1, 1, 1, eased);
        panel.text.outlineSettings.fill.color = new vec4(0, 0, 0, 0.92 * eased);
    });
}

function setOptionScale(panel, scale) {
    panel.text.size = panel.size * scale;
    var bounds = panel.bounds;
    var centerY = (bounds.top + bounds.bottom) * 0.5;
    panel.transform.anchors = Rect.create(bounds.left * scale, bounds.right * scale,
        centerY + (bounds.bottom - centerY) * scale, centerY + (bounds.top - centerY) * scale);
}

function findTrackers(object) {
    if (object.name === "Marker A - Wood Cabin") {
        trackers.A = object.getComponent("Component.MarkerTrackingComponent");
    } else if (object.name === "Marker B - Red Roof Barn") {
        trackers.B = object.getComponent("Component.MarkerTrackingComponent");
    }
    for (var index = 0; index < object.getChildrenCount(); index++) {
        findTrackers(object.getChild(index));
    }
}

function render(retainQuestion) {
    if (pressedOption) {
        setOptionScale(pressedOption.panel, 1);
        pressedOption = null;
    }
    optionRows.forEach(function (row) { showPanel(row, ""); });
    showPanel(answerDetail, "");
    showPanel(nextAction, "");
    keepQuestionVisible = Boolean(retainQuestion);
    animationStart = getTime();
    animationRunning = true;

    if (!activeId) {
        showPanel(questionHeader, "飛牛牧場問答挑戰");
        showPanel(questionBody, "請用相機對準圖卡\nA・尖頂木屋　B・紅屋頂牛舍");
    } else {
        var group = groups[activeId];
        var heading = activeId + "・" + group.title;
        var question = group.questions[group.index];
        if (!question) {
            showPanel(questionHeader, heading);
            showPanel(questionBody, "完成挑戰！\n答對 " + group.correct + " / " +
                group.questions.length + " 題\n掃描另一張圖卡可切換題組");
        } else {
            showPanel(questionHeader, heading + "　" + (group.index + 1) + " / " + group.questions.length);
            showPanel(questionBody, question.prompt);
            if (group.selected === null) {
                question.choices.forEach(function (choice, index) {
                    showPanel(optionRows[index], (index + 1) + "　" + choice);
                });
            } else {
                var result = group.selected === question.correct ? "答對了！" : "再接再厲！";
                var next = group.index + 1 === group.questions.length ? "查看結果" : "下一題";
                showPanel(answerDetail, result + "\n正解：" + question.choices[question.correct] + "\n" + question.detail);
                showPanel(nextAction, next + " ›");
            }
        }
    }
    animatePanels(0);
}

script.createEvent("OnStartEvent").bind(function () {
    var label = quizObject.getComponent("Component.Text");
    var screen = quizObject.getComponent("Component.ScreenTransform");
    if (!label || !screen) {
        print("BarnQuiz requires a Screen Text object with a ScreenTransform.");
        return;
    }
    for (var index = 0; index < global.scene.getRootObjectsCount(); index++) {
        findTrackers(global.scene.getRootObject(index));
    }
    if (!trackers.A || !trackers.B) {
        print("BarnQuiz requires both image marker trackers.");
        return;
    }
    label.enabled = false;
    questionHeader = createPanel("Quiz heading", 0.13, 0.20, 31, 0);
    questionBody = createPanel("Quiz question", 0.22, 0.44, 39, 0.025);
    for (var row = 0; row < 3; row++) {
        var top = 0.47 + row * 0.105;
        optionRows.push(createPanel("Quiz option " + (row + 1), top, top + 0.09, 32, 0.05 + row * 0.035));
    }
    answerDetail = createPanel("Quiz answer explanation", 0.46, 0.72, 31, 0);
    nextAction = createPanel("Quiz next action", 0.74, 0.83, 32, 0.06);
    render();
});

script.createEvent("UpdateEvent").bind(function () {
    if (!questionHeader) {
        return;
    }
    var now = getTime();
    if (animationRunning) {
        var elapsed = now - animationStart;
        animatePanels(elapsed);
        animationRunning = elapsed < 0.36;
    }
    var woodVisible = trackers.A.isTracking();
    var barnVisible = trackers.B.isTracking();
    var id = woodVisible === barnVisible ? "" : (woodVisible ? "A" : "B");
    if (id !== candidateId) {
        candidateId = id;
        candidateSince = now;
    }
    if (id && id !== activeId && now - candidateSince >= 0.35) {
        activeId = id;
        print("BarnQuiz marker " + id + " opened " + groups[id].questions.length + " questions");
        render();
    }
    if (pressedOption) {
        var progress = (now - pressedOption.start) / pressDuration;
        if (progress >= 1) {
            render(true);
        } else {
            setOptionScale(pressedOption.panel, 1 + 0.11 * Math.sin(progress * Math.PI));
        }
    }
});

script.createEvent("TapEvent").bind(function (event) {
    var now = getTime();
    if (!activeId || pressedOption || now - animationStart < 0.16) {
        return;
    }
    var group = groups[activeId];
    var question = group.questions[group.index];
    if (!question) {
        return;
    }

    var tap = event.getTapPosition();
    if (group.selected !== null) {
        if (nextAction.transform.containsScreenPoint(tap)) {
            group.index++;
            group.selected = null;
            render();
        }
        return;
    }
    var row = optionRows.findIndex(function (option) {
        return option.object.enabled && option.transform.containsScreenPoint(tap);
    });
    if (row < 0) {
        return;
    }
    group.selected = row;
    if (group.selected === question.correct) {
        group.correct++;
    }
    pressedOption = { panel: optionRows[row], start: now };
});
