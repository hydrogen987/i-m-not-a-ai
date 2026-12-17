(function () {
  "use strict";

  var SIZE = 8;
  var CELL_COUNT = SIZE * SIZE;
  var VICTIM_ID = "huo";
  var HOLD_MS = 400;

  var AREA_ROWS = [
    "WWWWDDDD",
    "WWWWDDDH",
    "WWSSDDHH",
    "WSSSDHHH",
    "SSSPPHHH",
    "SPPPPPPH",
    "KKKPPPHH",
    "KKKKKPPP"
  ];

  var AREA_NAMES = {
    W: "工坊",
    D: "陈列室",
    S: "书房",
    P: "客厅",
    K: "厨房",
    H: "门厅"
  };

  // Empty floor cells that carry the accent-coloured room labels on the map.
  var ROOM_LABELS = {
    24: "工坊",
    28: "陈列室",
    40: "书房",
    61: "客厅",
    57: "厨房",
    55: "门厅"
  };

  var OBJECT_TYPES = {
    workbench: { blocked: true },
    chair: { blocked: false },
    clock: { blocked: true },
    cabinet: { blocked: true },
    safe: { blocked: true },
    bookshelf: { blocked: true },
    desk: { blocked: true },
    rug: { blocked: false },
    fireplace: { blocked: true },
    sofa: { blocked: false },
    plant: { blocked: true },
    stove: { blocked: true },
    table: { blocked: true },
    stairs: { blocked: true },
    coatrack: { blocked: true }
  };

  var OBJECT_LAYOUT = [
    { cell: 1, type: "workbench", label: "工作台" },
    { cell: 11, type: "chair", label: "椅子" },
    { cell: 16, type: "clock", label: "落地钟" },
    { cell: 4, type: "cabinet", label: "展示柜" },
    { cell: 14, type: "safe", label: "保险柜" },
    { cell: 12, type: "clock", label: "座钟" },
    { cell: 18, type: "bookshelf", label: "书架" },
    { cell: 26, type: "desk", label: "书桌" },
    { cell: 33, type: "rug", label: "地毯" },
    { cell: 43, type: "fireplace", label: "壁炉" },
    { cell: 42, type: "sofa", label: "长沙发" },
    { cell: 52, type: "rug", label: "地毯" },
    { cell: 62, type: "plant", label: "盆栽" },
    { cell: 49, type: "stove", label: "炉灶" },
    { cell: 58, type: "table", label: "餐桌" },
    { cell: 56, type: "chair", label: "椅子" },
    { cell: 15, type: "cabinet", label: "鞋柜" },
    { cell: 23, type: "stairs", label: "楼梯" },
    { cell: 31, type: "coatrack", label: "衣帽架" }
  ];

  var OBJECTS = {};
  OBJECT_LAYOUT.forEach(function (item) {
    OBJECTS[item.cell] = {
      type: item.type,
      label: item.label,
      blocked: OBJECT_TYPES[item.type].blocked
    };
  });

  var PEOPLE = [
    {
      id: "shen",
      name: "沈墨",
      seal: "沈",
      gender: "男",
      clue: "他在第 3 列。",
      avatar: { bg: "#3e6c67", skin: "#d8a97f", hair: "#241c17", shirt: "#698a80", style: "short" }
    },
    {
      id: "bai",
      name: "白露",
      seal: "白",
      gender: "女",
      clue: "她在一座钟旁边。",
      avatar: { bg: "#b58a50", skin: "#f0c6a1", hair: "#2f211b", shirt: "#8e4b55", style: "bun", earrings: true }
    },
    {
      id: "gu",
      name: "顾桥",
      seal: "顾",
      gender: "男",
      clue: "他与一名女性单独待在同一区域。",
      avatar: { bg: "#5d7791", skin: "#e2b58f", hair: "#271e18", shirt: "#364e5d", style: "short", glasses: true }
    },
    {
      id: "tang",
      name: "唐梨",
      seal: "唐",
      gender: "女",
      clue: "她在书房里。",
      avatar: { bg: "#7e936b", skin: "#efc7a4", hair: "#3b241e", shirt: "#9e4d37", style: "long" }
    },
    {
      id: "jiang",
      name: "江叙",
      seal: "江",
      gender: "男",
      clue: "他在厨房里。",
      avatar: { bg: "#6c6756", skin: "#c9976f", hair: "#b4b0a7", shirt: "#425244", style: "short", moustache: true }
    },
    {
      id: "xu",
      name: "许灯",
      seal: "许",
      gender: "女",
      clue: "她在衣帽架旁边。",
      avatar: { bg: "#4a7580", skin: "#eac19e", hair: "#2b1e1a", shirt: "#a8503e", style: "bob", earrings: true }
    },
    {
      id: "wen",
      name: "温岚",
      seal: "温",
      gender: "女",
      clue: "她与一名男性单独待在同一区域。她在一座钟旁边。",
      avatar: { bg: "#996a57", skin: "#f1c5a2", hair: "#281b18", shirt: "#713c56", style: "wavy", earrings: true }
    },
    {
      id: "huo",
      name: "霍闻",
      seal: "霍",
      gender: "男",
      victim: true,
      clue: "死者。他与凶手单独待在同一区域。",
      avatar: { bg: "#4c4d48", skin: "#d6a880", hair: "#5f5247", shirt: "#2c3032", style: "short", moustache: true, tie: true }
    }
  ];

  var PEOPLE_BY_ID = {};
  PEOPLE.forEach(function (person) {
    PEOPLE_BY_ID[person.id] = person;
  });

  // The single fixed solution for this case.
  var SOLUTION = {
    shen: 42,
    bai: 17,
    gu: 6,
    tang: 27,
    jiang: 56,
    xu: 39,
    wen: 13,
    huo: 52
  };

  var HINTS = [
    "先圈定范围：沈墨只能在第 3 列的可站格；江叙只能在厨房的可站格。再留意全场只有两把椅子，但只能有一个人坐着。",
    "把椅子和厨房合在一起看：江叙只能坐在厨房的椅子上，也就是 (8,1)。这样工坊的椅子空了，第 8 行和第 1 列也不能再放别人。",
    "白露和温岚都只可能靠在两座钟旁边：工坊的落地钟 (3,1) 或陈列室的座钟 (2,5)。温岚还只与一名男性同区。继续排除可得到：顾桥 (1,7)、温岚 (2,6)、白露 (3,2)。",
    "剩下的位置：唐梨 (4,4)、许灯 (5,8)、沈墨 (6,3)、霍闻 (7,5)。霍闻所在的客厅里，另一个人正是沈墨——凶手是沈墨。"
  ];

  function areaIdForCell(index) {
    var row = Math.floor(index / SIZE);
    var column = index % SIZE;
    return AREA_ROWS[row].charAt(column);
  }

  function coordinateForCell(index) {
    return "(" + (Math.floor(index / SIZE) + 1) + "," + ((index % SIZE) + 1) + ")";
  }

  function findKiller() {
    var victimArea = areaIdForCell(SOLUTION[VICTIM_ID]);
    for (var index = 0; index < PEOPLE.length; index += 1) {
      var person = PEOPLE[index];
      if (person.id !== VICTIM_ID && areaIdForCell(SOLUTION[person.id]) === victimArea) {
        return person;
      }
    }
    return null;
  }

  var KILLER = findKiller();

  // ---------------------------------------------------------------------------
  // Hand-drawn style portraits and room objects. Everything is inline SVG so the
  // case works offline and stays sharp on every screen.
  // ---------------------------------------------------------------------------

  function portraitSvg(person) {
    var a = person.avatar;
    var parts = [];
    parts.push('<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">');
    parts.push('<rect width="64" height="64" fill="' + a.bg + '"/>');
    parts.push('<circle cx="32" cy="27" r="27" fill="rgba(255,255,255,.07)"/>');

    if (a.style === "long") {
      parts.push('<path d="M17 29c-4 12-3 21 4 29h22c7-8 8-17 4-29z" fill="' + a.hair + '" stroke="#241d15" stroke-width="1.6"/>');
    }
    if (a.style === "wavy") {
      parts.push('<circle cx="18" cy="36" r="6.5" fill="' + a.hair + '" stroke="#241d15" stroke-width="1.5"/>');
      parts.push('<circle cx="46" cy="36" r="6.5" fill="' + a.hair + '" stroke="#241d15" stroke-width="1.5"/>');
      parts.push('<circle cx="21" cy="45" r="5.5" fill="' + a.hair + '" stroke="#241d15" stroke-width="1.5"/>');
      parts.push('<circle cx="43" cy="45" r="5.5" fill="' + a.hair + '" stroke="#241d15" stroke-width="1.5"/>');
    }

    parts.push('<path d="M4 64c2-11 12-18 28-18s26 7 28 18z" fill="' + a.shirt + '" stroke="#241d15" stroke-width="2.1" stroke-linejoin="round"/>');
    if (a.tie) {
      parts.push('<path d="M29.4 47.7l2.6 2.3 2.6-2.3 2.1 8.8-4.7 4.8-4.7-4.8z" fill="#9f3f2d" stroke="#241d15" stroke-width="1.2" stroke-linejoin="round"/>');
    }
    parts.push('<rect x="27" y="37" width="10" height="12" rx="4" fill="' + a.skin + '" stroke="#241d15" stroke-width="1.4"/>');
    parts.push('<path d="M25 49l7 6 7-6" fill="none" stroke="#241d15" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>');

    parts.push('<ellipse cx="19.5" cy="28.5" rx="2.2" ry="3.3" fill="' + a.skin + '" stroke="#241d15" stroke-width="1.2"/>');
    parts.push('<ellipse cx="44.5" cy="28.5" rx="2.2" ry="3.3" fill="' + a.skin + '" stroke="#241d15" stroke-width="1.2"/>');
    parts.push('<ellipse cx="32" cy="28" rx="11.2" ry="13.6" fill="' + a.skin + '" stroke="#241d15" stroke-width="1.7"/>');

    if (a.style === "bun") {
      parts.push('<circle cx="32" cy="11" r="6" fill="' + a.hair + '" stroke="#241d15" stroke-width="1.7"/>');
      parts.push('<path d="M27.5 12.5c1.7-1.8 4.4-2.8 7-3" fill="none" stroke="#241d15" stroke-width="1" stroke-linecap="round" opacity=".5"/>');
    }

    var hairFront = {
      short: '<path d="M20.8 26.8C19.3 17 24.1 9.3 32 9.3s12.7 7.7 11.2 17.5c-1.4-5.8-5.3-8.8-11.2-8.8s-9.8 3-11.2 8.8z"/>',
      bun: '<path d="M20.8 26.8C19.8 17 24.3 10 32 10s12.2 7 11.2 16.8c-1.5-5.4-5.4-8.2-11.2-8.2s-9.7 2.8-11.2 8.2z"/>',
      bob: '<path d="M19.3 30c-1.2-13 4-21 12.7-21s13.9 8 12.7 21v5.1c-2.1-.8-3-3.4-3-7.4-2.8 1.7-6.1 2.4-9.7 2.4s-6.9-.7-9.7-2.4c0 4-.9 6.6-3 7.4z"/>',
      long: '<path d="M20.5 26.5C19.5 16.6 24 9.3 32 9.3s12.5 7.3 11.5 17.2c-1.4-5.6-5.4-8.6-11.5-8.6s-10.1 3-11.5 8.6z"/>',
      wavy: '<path d="M19.6 30C18.6 17.8 24 9.4 32 9.4S45.4 17.8 44.4 30c-2.4-4.4-4.6-6.7-6.4-8.3-1.4 2.8-3.2 4-6 4s-4.6-1.2-6-4c-1.8 1.6-4 3.9-6.4 8.3z"/>'
    }[a.style];

    if (hairFront) {
      parts.push('<g fill="' + a.hair + '" stroke="#241d15" stroke-width="1.5" stroke-linejoin="round">' + hairFront + "</g>");
    }

    if (a.earrings) {
      parts.push('<circle cx="18.9" cy="33.8" r="1.35" fill="#d2a23d" stroke="#241d15" stroke-width=".7"/>');
      parts.push('<circle cx="45.1" cy="33.8" r="1.35" fill="#d2a23d" stroke="#241d15" stroke-width=".7"/>');
    }

    parts.push('<g fill="#241d15">');
    parts.push('<circle cx="27" cy="28.4" r="1.15"/><circle cx="37" cy="28.4" r="1.15"/>');
    parts.push("</g>");
    parts.push('<path d="M23 24.2l3.2-.5M37.8 23.7l3.2.5M31 30.5l1 2.7h-2" fill="none" stroke="#241d15" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>');

    if (a.glasses) {
      parts.push('<g fill="none" stroke="#241d15" stroke-width="1.2"><circle cx="27" cy="28.4" r="4"/><circle cx="37" cy="28.4" r="4"/><path d="M31 28.4h2M23 27.8l-3 .6M41 27.8l3 .6"/></g>');
    }

    if (a.moustache) {
      parts.push('<path d="M27.2 34c1.4-1.6 3.2-1.6 4.8 0 1.6-1.6 3.4-1.6 4.8 0-1.3 2.1-3 2.3-4.8 1.3-1.8 1-3.5.8-4.8-1.3z" fill="#241d15"/>');
    } else {
      parts.push('<path d="M28.3 36.2c1.5 1.2 4 1.2 5.6 0" fill="none" stroke="#241d15" stroke-width="1.2" stroke-linecap="round"/>');
    }

    parts.push("</svg>");
    return parts.join("");
  }

  var ICONS = {
    workbench:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M4 15.4h24v4H4z" fill="#eedbb4" stroke="#241d15" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M6.8 19.4V28M25.2 19.4V28M6.8 24.2h12" fill="none" stroke="#241d15" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle cx="10" cy="8.9" r="3.3" fill="#d2a23d" stroke="#241d15" stroke-width="1.4"/>' +
      '<circle cx="10" cy="8.9" r="1" fill="#241d15"/>' +
      '<path d="M20 14.5v-3.7l3-1.8 3 1.8v3.7" fill="none" stroke="#241d15" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>",
    chair:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M10.5 4.5v17.2h13.8v-3.1H13.6V4.5z" fill="#eedbb4" stroke="#241d15" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M13.6 21.7v7.2M24.3 21.7v4.2" fill="none" stroke="#241d15" stroke-width="1.7" stroke-linecap="round"/>' +
      "</svg>",
    clock:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M10.5 29V6.2c0-1.8 1.2-3 3-3h5c1.8 0 3 1.2 3 3V29z" fill="#ecd8ac" stroke="#241d15" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<circle cx="16" cy="11.3" r="4.2" fill="#fbf0d4" stroke="#241d15" stroke-width="1.3"/>' +
      '<path d="M16 8.7v2.8l1.8 1.2M16 19v5.8M16 24.8l2.6 2.1" fill="none" stroke="#241d15" stroke-width="1.4" stroke-linecap="round"/>' +
      '<circle cx="16" cy="27.2" r="1.3" fill="#d2a23d"/>' +
      "</svg>",
    cabinet:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<rect x="5.5" y="4" width="21" height="24.5" rx="1.4" fill="#ecd8ac" stroke="#241d15" stroke-width="1.7"/>' +
      '<path d="M16 4v24.5M8.7 15.5h4.5v10H8.7zM18.8 15.5h4.5v10h-4.5z" fill="none" stroke="#241d15" stroke-width="1.4"/>' +
      '<path d="M9.5 8.2h5M17.8 8.2h4.7" stroke="#a5402d" stroke-width="1.6" stroke-linecap="round"/>' +
      "</svg>",
    safe:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<rect x="4.8" y="6.2" width="22.4" height="21.7" rx="1.4" fill="#d7c29a" stroke="#241d15" stroke-width="1.7"/>' +
      '<rect x="8.2" y="9.3" width="15.6" height="15.5" rx=".8" fill="none" stroke="#241d15" stroke-width="1.3"/>' +
      '<circle cx="15.2" cy="17" r="3.8" fill="#c79632" stroke="#241d15" stroke-width="1.4"/>' +
      '<path d="M15.2 15v4M21 14.5v5" fill="none" stroke="#241d15" stroke-width="1.5" stroke-linecap="round"/>' +
      "</svg>",
    bookshelf:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<rect x="6.5" y="3.5" width="19" height="25.5" rx="1" fill="#ecd8ac" stroke="#241d15" stroke-width="1.7"/>' +
      '<path d="M6.5 11.5h19M6.5 19h19" fill="none" stroke="#241d15" stroke-width="1.3"/>' +
      '<rect x="8.8" y="5.6" width="3" height="5.4" fill="#d2a23d" stroke="#241d15" stroke-width=".8"/>' +
      '<rect x="12.7" y="6.3" width="2.6" height="4.7" fill="#a5402d" stroke="#241d15" stroke-width=".8"/>' +
      '<rect x="16.2" y="5.2" width="3.2" height="5.8" fill="#4d7671" stroke="#241d15" stroke-width=".8"/>' +
      '<rect x="9.8" y="13.2" width="4" height="5.2" fill="#4d7671" stroke="#241d15" stroke-width=".8"/>' +
      '<rect x="14.8" y="13" width="2.9" height="5.4" fill="#d2a23d" stroke="#241d15" stroke-width=".8"/>' +
      '<rect x="19.3" y="14" width="3.4" height="4.4" fill="#a5402d" stroke="#241d15" stroke-width=".8"/>' +
      '<path d="M8.5 27.2h15" fill="none" stroke="#241d15" stroke-width="1.2" stroke-linecap="round"/>' +
      "</svg>",
    desk:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M4 13h24v3.8H4z" fill="#eedbb4" stroke="#241d15" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M7 16.8V28M25 16.8V28" fill="none" stroke="#241d15" stroke-width="1.5" stroke-linecap="round"/>' +
      '<rect x="12" y="17.6" width="8" height="4.2" rx=".5" fill="#d2a23d" stroke="#241d15" stroke-width="1.1"/>' +
      '<rect x="18.3" y="6.7" width="7" height="5.4" transform="rotate(-8 18.3 6.7)" fill="#f8eed8" stroke="#241d15" stroke-width="1.1"/>' +
      '<path d="M19.4 10h4M19.8 8.5h4" fill="none" stroke="#a5402d" stroke-width=".8" stroke-linecap="round"/>' +
      "</svg>",
    rug:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M4.5 12.3l-1.8.7v1.6l1.8.7M4.5 15.3l-1.8.7v1.6l1.8.7M27.5 12.3l1.8.7v1.6l-1.8.7M27.5 15.3l1.8.7v1.6l-1.8.7" fill="none" stroke="#241d15" stroke-width="1.2" stroke-linecap="round"/>' +
      '<rect x="4.5" y="11" width="23" height="11.5" rx="1.3" fill="#b76a43" stroke="#241d15" stroke-width="1.6"/>' +
      '<path d="M8 11v11.5M24 11v11.5M6.6 14.2h18.8M6.6 19.2h18.8" fill="none" stroke="#eacb86" stroke-width="1.1"/>' +
      '<path d="M16 13.4l2.4 3.4-2.4 3.4-2.4-3.4z" fill="#eacb86" opacity=".85"/>' +
      "</svg>",
    fireplace:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M5 29V11.5h4.4V6h4.2v3.2h4.8V6h4.2v5.5H27V29z" fill="#d4be99" stroke="#241d15" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M10.2 29v-9.4c0-2.6 2.3-4.9 5.8-4.9s5.8 2.3 5.8 4.9V29z" fill="#28221c" stroke="#241d15" stroke-width="1.5"/>' +
      '<path d="M16 17.8c2.1 2.3 3.8 4.1 3.8 6.4a3.8 3.8 0 0 1-7.6 0c0-1.6.7-2.8 1.8-4 .4 1.1.9 1.7 1.4 2 .2-1.8.1-3.2.6-4.4z" fill="#d2a23d"/>' +
      "</svg>",
    sofa:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M5.6 15v7.4h20.8V15" fill="#c57450" stroke="#241d15" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<rect x="5.5" y="10.3" width="21" height="8.2" rx="1.6" fill="#c97953" stroke="#241d15" stroke-width="1.6"/>' +
      '<path d="M5.5 17.8v5.2M26.5 17.8v5.2M16 10.6v7.4M8.5 23v3M23.5 23v3" fill="none" stroke="#241d15" stroke-width="1.4" stroke-linecap="round"/>' +
      "</svg>",
    plant:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M11 21.2h10l-1.3 7.6h-7.4z" fill="#c87447" stroke="#241d15" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M16 21.2V10M16 17l-4.8-4.2M16 15.5l4.8-3.8" fill="none" stroke="#241d15" stroke-width="1.4" stroke-linecap="round"/>' +
      '<ellipse cx="10.2" cy="11.6" rx="5.2" ry="2.6" transform="rotate(35 10.2 11.6)" fill="#6a8f73" stroke="#241d15" stroke-width="1.3"/>' +
      '<ellipse cx="21.8" cy="10.4" rx="5" ry="2.6" transform="rotate(-28 21.8 10.4)" fill="#6a8f73" stroke="#241d15" stroke-width="1.3"/>' +
      '<ellipse cx="16" cy="7.2" rx="2.5" ry="4.7" fill="#6a8f73" stroke="#241d15" stroke-width="1.3"/>' +
      "</svg>",
    stove:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<rect x="5.5" y="8" width="21" height="21" rx="1.4" fill="#d7c29a" stroke="#241d15" stroke-width="1.7"/>' +
      '<circle cx="10.7" cy="11.6" r="2" fill="#3b3832" stroke="#241d15" stroke-width="1.2"/>' +
      '<circle cx="21.3" cy="11.6" r="2" fill="#3b3832" stroke="#241d15" stroke-width="1.2"/>' +
      '<rect x="8.5" y="16.2" width="15" height="9.3" rx="1" fill="#4a463e" stroke="#241d15" stroke-width="1.3"/>' +
      '<path d="M8.5 19.8h15M12.1 21.6h7.8" fill="none" stroke="#d2a23d" stroke-width="1.1" stroke-linecap="round"/>' +
      "</svg>",
    table:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<ellipse cx="16" cy="12" rx="13" ry="3.8" fill="#eedcb4" stroke="#241d15" stroke-width="1.6"/>' +
      '<path d="M7 15v12M25 15v12M8 27h4M20 27h4" fill="none" stroke="#241d15" stroke-width="1.5" stroke-linecap="round"/>' +
      '<ellipse cx="11.2" cy="10.2" rx="2.8" ry="1.1" fill="#fff1d6" stroke="#241d15" stroke-width="1"/>' +
      '<ellipse cx="21" cy="10.8" rx="2.5" ry="1" fill="#fff1d6" stroke="#241d15" stroke-width="1"/>' +
      "</svg>",
    stairs:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M4 28V23h6v-5h6v-5h6V8h6v20z" fill="#e6d2aa" stroke="#241d15" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M4 23h24M10 18h18M16 13h12" fill="none" stroke="#241d15" stroke-width="1.1" opacity=".55"/>' +
      "</svg>",
    coatrack:
      '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<path d="M16 8v21M10.5 29h11M16 10l-4.1-1.8M16 12l4.1-1.8M16 15l-3.6-2.7" fill="none" stroke="#241d15" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M19 14l4.8 1.7-2.1 6.4-3.8-.9z" fill="#a5402d" stroke="#241d15" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<circle cx="16" cy="5.2" r="1.6" fill="#d2a23d" stroke="#241d15" stroke-width="1"/>' +
      "</svg>"
  };

  function mount(root, api) {
    var template = document.getElementById("level-case-template");
    if (!template) return;

    root.replaceChildren(template.content.cloneNode(true));

    var stage = root.querySelector("[data-case]");
    stage.style.setProperty("--case-hold-ms", HOLD_MS + "ms");
    var status = root.querySelector("[data-case-status]");
    var screens = {
      intro: root.querySelector('[data-case-screen="intro"]'),
      rules: root.querySelector('[data-case-screen="rules"]'),
      play: root.querySelector('[data-case-screen="play"]')
    };
    var solvedPanel = root.querySelector("[data-case-solved]");
    var rulesTitle = root.querySelector("#case-rules-title");
    var playTitle = root.querySelector("#case-play-title");
    var solvedTitle = root.querySelector("#case-solved-title");
    var startLabel = root.querySelector("[data-case-start-label]");
    var rulesFromPlay = false;

    var peopleContainer = root.querySelector("[data-case-people]");
    var board = root.querySelector("[data-case-board]");
    var countLabel = root.querySelector("[data-case-count]");
    var message = root.querySelector("[data-case-message]");
    var undoButton = root.querySelector("[data-case-undo]");
    var submitButton = root.querySelector("[data-case-submit]");
    var toolButtons = Array.prototype.slice.call(root.querySelectorAll("[data-case-tool]"));
    var hintButton = root.querySelector("[data-case-hint]");
    var hintPanel = root.querySelector("[data-case-hint-panel]");
    var hintStep = root.querySelector("[data-case-hint-step]");
    var hintTotal = root.querySelector("[data-case-hint-total]");
    var hintText = root.querySelector("[data-case-hint-text]");
    var hintNext = root.querySelector("[data-case-hint-next]");
    var hintClose = root.querySelector("[data-case-hint-close]");
    var killedBySeal = root.querySelector("[data-case-killer]");
    var killerCopy = root.querySelector("[data-case-killer-copy]");
    var killerPortrait = root.querySelector("[data-case-killer-portrait]");
    var finishButton = root.querySelector("[data-case-finish]");
    var journeyMain = root.closest(".journey__main");
    var journeyInner = root.closest(".journey__inner");

    if (journeyMain) journeyMain.classList.add("journey__main--case");
    if (journeyInner) journeyInner.classList.add("journey__inner--case");

    var state = {
      selected: null,
      tool: null,
      placements: {},
      notes: {},
      marks: {}
    };
    var history = [];
    var cells = [];
    var listeners = [];
    var press = null;
    var pressTimer = 0;
    var hintIndex = 0;
    var hintOpen = false;
    var solved = false;
    var finishing = false;
    var noteTipShown = false;

    function listen(target, type, handler, options) {
      if (!target) return;
      target.addEventListener(type, handler, options);
      listeners.push(function () {
        target.removeEventListener(type, handler, options);
      });
    }

    function announce(text) {
      status.textContent = text;
    }

    function clearMessage() {
      message.textContent = "";
    }

    function showMessage(text) {
      message.textContent = text;
      announce(text);
    }

    function placedCount() {
      return Object.keys(state.placements).length;
    }

    function personAt(index) {
      for (var cursor = 0; cursor < PEOPLE.length; cursor += 1) {
        if (state.placements[PEOPLE[cursor].id] === index) return PEOPLE[cursor];
      }
      return null;
    }

    function cancelPress() {
      if (pressTimer) {
        window.clearTimeout(pressTimer);
        pressTimer = 0;
      }
      if (press) {
        var pressedCell = cells[press.index];
        if (pressedCell) pressedCell.classList.remove("is-pressing");
        press = null;
      }
    }

    function recordHistory() {
      history.push(JSON.stringify(state));
      if (history.length > 80) history.shift();
    }

    function restoreHistory() {
      if (!history.length || solved) return;
      var previous = JSON.parse(history.pop());
      state.placements = previous.placements;
      state.notes = previous.notes;
      state.marks = previous.marks;
      clearMessage();
      render();
      announce("已撤销上一步。");
    }

    function clearCell(index) {
      delete state.notes[index];
      delete state.marks[index];
      for (var cursor = 0; cursor < PEOPLE.length; cursor += 1) {
        if (state.placements[PEOPLE[cursor].id] === index) {
          delete state.placements[PEOPLE[cursor].id];
        }
      }
    }

    function buildAutoX() {
      var usedRows = {};
      var usedCols = {};
      var occupied = {};

      PEOPLE.forEach(function (person) {
        // The selected character is the one being placed (or moved), so their
        // previous row and column stay available while choosing their new cell.
        if (person.id === state.selected) return;
        var cell = state.placements[person.id];
        if (cell === undefined) return;
        usedRows[Math.floor(cell / SIZE)] = true;
        usedCols[cell % SIZE] = true;
      });

      Object.keys(state.placements).forEach(function (id) {
        occupied[state.placements[id]] = true;
      });

      var auto = {};
      for (var index = 0; index < CELL_COUNT; index += 1) {
        if (occupied[index] || cells[index].disabled) continue;
        if (usedRows[Math.floor(index / SIZE)] || usedCols[index % SIZE]) {
          auto[index] = true;
        }
      }
      return auto;
    }

    function renderBoard() {
      var auto = buildAutoX();

      for (var index = 0; index < CELL_COUNT; index += 1) {
        var cell = cells[index];
        var row = Math.floor(index / SIZE) + 1;
        var column = (index % SIZE) + 1;
        var occupant = personAt(index);
        var manual = Boolean(state.marks[index]);
        var noteMap = state.notes[index] || null;
        var isAuto = Boolean(auto[index]) && !occupant;
        var notePeople = noteMap
          ? PEOPLE.filter(function (person) {
              return Boolean(noteMap[person.id]);
            })
          : [];

        cell.classList.toggle("is-occupied", Boolean(occupant));
        cell.classList.toggle("is-auto-x", isAuto);
        cell.classList.toggle("is-manual-x", manual);
        cell.classList.toggle("is-current", Boolean(occupant && state.selected === occupant.id));

        cell.querySelector(".case-cell__mark").hidden = Boolean(occupant) || !(isAuto || manual);

        var noteBox = cell.querySelector(".case-cell__notes");
        noteBox.replaceChildren();
        for (var noteIndex = 0; noteIndex < notePeople.length; noteIndex += 1) {
          var note = document.createElement("span");
          note.className = "case-note";
          note.setAttribute("aria-hidden", "true");
          note.textContent = notePeople[noteIndex].seal;
          noteBox.appendChild(note);
        }
        noteBox.hidden = Boolean(occupant) || notePeople.length === 0;

        var tokenBox = cell.querySelector(".case-cell__token");
        tokenBox.replaceChildren();
        tokenBox.hidden = !occupant;
        if (occupant) {
          var token = document.createElement("span");
          token.className = "case-token";
          token.setAttribute("aria-hidden", "true");
          token.textContent = occupant.seal;
          tokenBox.appendChild(token);
          cell.dataset.occupant = occupant.id;
        } else {
          delete cell.dataset.occupant;
        }

        var label = "第 " + row + " 行，第 " + column + " 列，" + AREA_NAMES[areaIdForCell(index)];
        var object = OBJECTS[index];
        if (object) {
          label += "，" + object.label + (object.blocked ? "，不可占用" : "，可占用");
        }
        if (occupant) {
          label += "，" + occupant.name + (state.selected === occupant.id ? "，已选中" : "");
        } else {
          if (isAuto) label += "，同行或同列已有人";
          if (manual) label += "，已打叉";
          if (notePeople.length) {
            label += "，笔记：" + notePeople.map(function (person) { return person.name; }).join("、");
          }
        }
        cell.setAttribute("aria-label", label);
      }
    }

    function renderPeople() {
      Array.prototype.forEach.call(peopleContainer.children, function (button) {
        var id = button.dataset.person;
        var placed = Object.prototype.hasOwnProperty.call(state.placements, id);
        button.setAttribute("aria-pressed", state.selected === id ? "true" : "false");
        button.classList.toggle("is-placed", placed);
      });
    }

    function renderTools() {
      var showHint = hintOpen && !solved;
      hintPanel.hidden = !showHint;
      hintButton.setAttribute("aria-expanded", showHint ? "true" : "false");
      hintStep.textContent = String(hintIndex + 1);
      hintTotal.textContent = String(HINTS.length);
      hintText.textContent = HINTS[hintIndex];
      hintNext.disabled = hintIndex >= HINTS.length - 1;

      toolButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", state.tool === button.dataset.caseTool ? "true" : "false");
      });

      undoButton.disabled = solved || history.length === 0;
      submitButton.disabled = solved || placedCount() !== PEOPLE.length;
      countLabel.textContent = placedCount() + " / " + PEOPLE.length;
    }

    function render() {
      renderBoard();
      renderPeople();
      renderTools();
    }

    function choosePerson(id) {
      if (solved || !PEOPLE_BY_ID[id]) return;
      cancelPress();
      clearMessage();
      if (state.selected === id) {
        state.selected = null;
        announce("已取消选择。");
      } else {
        state.selected = id;
        state.tool = null;
        announce("已选择" + PEOPLE_BY_ID[id].name + "。");
      }
      render();
    }

    function toggleTool(tool) {
      if (solved) return;
      cancelPress();
      clearMessage();
      state.tool = state.tool === tool ? null : tool;
      state.selected = null;
      announce(
        state.tool === "x"
          ? "已选择打叉工具。"
          : state.tool === "erase"
            ? "已选择擦除工具。"
            : "已放下工具。"
      );
      render();
    }

    function applyToolAt(index) {
      if (solved || stage.dataset.caseView !== "play") return;
      var cell = cells[index];
      if (!cell || cell.disabled) return;

      if (state.tool === "x") {
        if (personAt(index)) {
          showMessage("先把这一格的人擦掉。");
          return;
        }
        recordHistory();
        if (state.marks[index]) {
          delete state.marks[index];
        } else {
          state.marks[index] = true;
          delete state.notes[index];
        }
        clearMessage();
        render();
        return;
      }

      if (state.tool === "erase") {
        var hasPerson = Boolean(personAt(index));
        var hasMark = Boolean(state.marks[index]);
        var hasNotes = Boolean(state.notes[index] && Object.keys(state.notes[index]).length);
        if (!hasPerson && !hasMark && !hasNotes) return;
        recordHistory();
        clearCell(index);
        clearMessage();
        render();
      }
    }

    function toggleNoteAt(index) {
      var selectedId = state.selected;
      if (!selectedId || solved) return;
      if (cells[index].disabled) return;
      if (personAt(index)) return;

      recordHistory();
      var notes = state.notes[index] || {};
      if (notes[selectedId]) {
        delete notes[selectedId];
      } else {
        notes[selectedId] = true;
        delete state.marks[index];
      }
      if (Object.keys(notes).length) {
        state.notes[index] = notes;
      } else {
        delete state.notes[index];
      }
      clearMessage();
      if (!noteTipShown && placedCount() === 0) {
        noteTipShown = true;
        message.textContent = "轻点只写笔记；要放置角色，请按住格子约半秒。";
        announce(message.textContent);
      }
      render();
    }

    function placeSelected(index) {
      if (!state.selected || solved) return;
      var selectedId = state.selected;
      var person = PEOPLE_BY_ID[selectedId];
      var cell = cells[index];
      if (!cell || cell.disabled) return;

      var occupant = personAt(index);
      if (occupant) {
        if (occupant.id !== selectedId) {
          showMessage("这一格已经有" + occupant.name + "了。");
        }
        return;
      }

      if (buildAutoX()[index]) {
        showMessage("这一行或这一列已经有人了。");
        return;
      }

      var wasPlaced = state.placements[selectedId] !== undefined;
      recordHistory();
      if (state.placements[selectedId] !== undefined) {
        delete state.placements[selectedId];
      }
      Object.keys(state.notes).forEach(function (noteCell) {
        var notes = state.notes[noteCell];
        if (notes && notes[selectedId]) {
          delete notes[selectedId];
          if (!Object.keys(notes).length) delete state.notes[noteCell];
        }
      });
      delete state.notes[index];
      delete state.marks[index];
      state.placements[selectedId] = index;
      state.selected = null;
      clearMessage();
      render();
      announce(person.name + (wasPlaced ? "已移到" : "已放在") + coordinateForCell(index) + "。");
      if (placedCount() === PEOPLE.length) {
        announce("所有人都已就位，可以提交。");
      }
    }

    function handleTap(index) {
      if (solved || stage.dataset.caseView !== "play") return;
      if (state.tool) {
        applyToolAt(index);
        return;
      }
      if (state.selected) {
        toggleNoteAt(index);
        return;
      }
      var occupant = personAt(index);
      if (occupant) choosePerson(occupant.id);
    }

    function shakeBoard() {
      board.classList.remove("is-shaking");
      void board.offsetWidth;
      board.classList.add("is-shaking");
    }

    function submitCase() {
      if (solved || placedCount() !== PEOPLE.length) return;
      var correct = PEOPLE.every(function (person) {
        return state.placements[person.id] === SOLUTION[person.id];
      });

      if (!correct) {
        showMessage("推理有误，再检查一下。");
        shakeBoard();
        return;
      }

      solved = true;
      cancelPress();
      clearMessage();
      state.selected = null;
      state.tool = null;
      stage.dataset.caseView = "solved";
      screens.intro.hidden = true;
      screens.rules.hidden = true;
      screens.play.hidden = true;
      solvedPanel.hidden = false;

      if (killedBySeal) killedBySeal.textContent = KILLER.name;
      if (killerCopy) {
        killerCopy.textContent =
          "只有" + KILLER.name + "与霍闻单独待在" + AREA_NAMES[areaIdForCell(SOLUTION[KILLER.id])] + "。";
      }
      if (killerPortrait) killerPortrait.innerHTML = portraitSvg(KILLER);

      if (journeyMain) journeyMain.scrollTop = 0;
      solvedTitle.focus({ preventScroll: true });
      announce("案件已破。凶手是" + KILLER.name + "。");
    }

    function finishCase() {
      if (!solved || finishing) return;
      finishing = true;
      if (typeof api.complete === "function") api.complete();
    }

    function setScreen(name, focusTarget) {
      cancelPress();
      screens.intro.hidden = name !== "intro";
      screens.rules.hidden = name !== "rules";
      screens.play.hidden = name !== "play";
      solvedPanel.hidden = true;
      stage.dataset.caseView = name;
      if (journeyMain) journeyMain.scrollTop = 0;
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }

    function openRules(fromPlay) {
      if (solved) return;
      rulesFromPlay = Boolean(fromPlay);
      startLabel.textContent = rulesFromPlay ? "返回案件" : "开始调查";
      setScreen("rules", rulesTitle);
    }

    function leaveRules() {
      var wasFromPlay = rulesFromPlay;
      rulesFromPlay = false;
      setScreen("play", playTitle);
      announce(wasFromPlay ? "返回案件。" : "调查开始。选择角色，长按格子放置。");
    }

    function openHint() {
      if (solved) return;
      hintOpen = true;
      renderTools();
      announce("提示 " + (hintIndex + 1) + "：" + HINTS[hintIndex]);
    }

    function closeHint() {
      hintOpen = false;
      renderTools();
      hintButton.focus({ preventScroll: true });
    }

    function revealNextHint() {
      if (hintIndex >= HINTS.length - 1) return;
      hintIndex += 1;
      renderTools();
      announce("提示 " + (hintIndex + 1) + "：" + HINTS[hintIndex]);
    }

    function onPointerDown(event) {
      if (solved || stage.dataset.caseView !== "play") return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.isPrimary === false || press) return;

      var cell = event.target.closest ? event.target.closest(".case-cell") : null;
      if (!cell || cell.disabled) return;
      var index = Number(cell.dataset.cell);

      if (state.tool) {
        applyToolAt(index);
        return;
      }

      press = {
        pointerId: event.pointerId,
        index: index,
        fired: false
      };

      if (state.selected) {
        cell.classList.add("is-pressing");
        pressTimer = window.setTimeout(function () {
          pressTimer = 0;
          if (!press || press.index !== index || solved) return;
          press.fired = true;
          placeSelected(index);
        }, HOLD_MS);
      }
    }

    function onPointerUp(event) {
      if (!press || event.pointerId !== press.pointerId) return;
      var current = press;
      if (pressTimer) {
        window.clearTimeout(pressTimer);
        pressTimer = 0;
      }
      var pressedCell = cells[current.index];
      if (pressedCell) pressedCell.classList.remove("is-pressing");
      press = null;
      if (current.fired || solved) return;

      var under = document.elementFromPoint(event.clientX, event.clientY);
      var target = under && under.closest ? under.closest(".case-cell") : null;
      if (!target || Number(target.dataset.cell) !== current.index) return;
      handleTap(current.index);
    }

    function onPointerMove(event) {
      if (!press || event.pointerId !== press.pointerId) return;
      var under = document.elementFromPoint(event.clientX, event.clientY);
      var target = under && under.closest ? under.closest(".case-cell") : null;
      if (!target || Number(target.dataset.cell) !== press.index) cancelPress();
    }

    function onBoardKeyDown(event) {
      var cell = event.target.closest ? event.target.closest(".case-cell") : null;
      if (!cell || solved || stage.dataset.caseView !== "play") return;
      var index = Number(cell.dataset.cell);
      var row = Math.floor(index / SIZE);
      var column = index % SIZE;

      var directions = {
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0]
      };
      if (directions[event.key]) {
        event.preventDefault();
        var delta = directions[event.key];
        var nextRow = row + delta[0];
        var nextColumn = column + delta[1];
        while (nextRow >= 0 && nextRow < SIZE && nextColumn >= 0 && nextColumn < SIZE) {
          var next = nextRow * SIZE + nextColumn;
          if (!cells[next].disabled) {
            cells[next].focus();
            break;
          }
          nextRow += delta[0];
          nextColumn += delta[1];
        }
        return;
      }

      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (event.repeat) return;

      if (state.tool) {
        applyToolAt(index);
        return;
      }
      if (state.selected) {
        if (event.key === "Enter") {
          placeSelected(index);
        } else {
          toggleNoteAt(index);
        }
        return;
      }
      var occupant = personAt(index);
      if (occupant) choosePerson(occupant.id);
    }

    function buildPeople() {
      PEOPLE.forEach(function (person) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "case-person";
        button.dataset.person = person.id;
        button.setAttribute("aria-pressed", "false");
        if (person.victim) button.classList.add("is-victim");
        button.innerHTML =
          '<span class="case-portrait">' +
          portraitSvg(person) +
          "</span>" +
          '<span class="case-person__text">' +
          '<span class="case-person__name">' +
          "<span>" +
          person.name +
          "</span>" +
          '<span class="case-person__gender">' +
          person.gender +
          "</span>" +
          (person.victim ? '<span class="case-person__victim">死者</span>' : "") +
          '<span class="case-person__done" aria-hidden="true">✓</span>' +
          "</span>" +
          '<span class="case-person__clue">' +
          person.clue +
          "</span>" +
          "</span>";
        peopleContainer.appendChild(button);
      });
    }

    function buildBoard() {
      for (var index = 0; index < CELL_COUNT; index += 1) {
        var cell = document.createElement("button");
        var object = OBJECTS[index];
        cell.type = "button";
        cell.className = "case-cell";
        cell.dataset.cell = String(index);
        cell.dataset.area = areaIdForCell(index);
        if (object && object.blocked) cell.disabled = true;

        if (object) {
          var art = document.createElement("span");
          art.className = "case-cell__art";
          art.setAttribute("aria-hidden", "true");
          art.innerHTML = ICONS[object.type] + '<span class="case-cell__object-label">' + object.label + "</span>";
          cell.appendChild(art);
        }

        if (ROOM_LABELS[index]) {
          var roomLabel = document.createElement("span");
          roomLabel.className = "case-room-label";
          roomLabel.setAttribute("aria-hidden", "true");
          roomLabel.textContent = ROOM_LABELS[index];
          cell.appendChild(roomLabel);
        }

        var mark = document.createElement("span");
        mark.className = "case-cell__mark";
        mark.setAttribute("aria-hidden", "true");
        mark.hidden = true;
        mark.textContent = "×";
        cell.appendChild(mark);

        var notes = document.createElement("span");
        notes.className = "case-cell__notes";
        notes.setAttribute("aria-hidden", "true");
        notes.hidden = true;
        cell.appendChild(notes);

        var token = document.createElement("span");
        token.className = "case-cell__token";
        token.setAttribute("aria-hidden", "true");
        token.hidden = true;
        cell.appendChild(token);

        board.appendChild(cell);
        cells.push(cell);
      }
    }

    function cleanup() {
      cancelPress();
      listeners.forEach(function (remove) {
        remove();
      });
      listeners = [];
      if (journeyMain) journeyMain.classList.remove("journey__main--case");
      if (journeyInner) journeyInner.classList.remove("journey__inner--case");
    }

    buildPeople();
    buildBoard();
    render();

    // Intro -> rules -> investigation.
    listen(root.querySelector("[data-case-next]"), "click", function () {
      openRules(false);
    });
    listen(root.querySelector("[data-case-start]"), "click", function () {
      leaveRules();
    });
    listen(root.querySelector("[data-case-open-rules]"), "click", function () {
      openRules(true);
    });

    listen(peopleContainer, "click", function (event) {
      var button = event.target.closest ? event.target.closest(".case-person") : null;
      if (button) choosePerson(button.dataset.person);
    });

    toolButtons.forEach(function (button) {
      listen(button, "click", function () {
        toggleTool(button.dataset.caseTool);
      });
    });

    listen(undoButton, "click", restoreHistory);
    listen(submitButton, "click", submitCase);
    listen(finishButton, "click", finishCase);

    listen(hintButton, "click", function () {
      if (hintOpen) {
        closeHint();
      } else {
        openHint();
      }
    });
    listen(hintClose, "click", closeHint);
    listen(hintNext, "click", revealNextHint);

    listen(board, "pointerdown", onPointerDown);
    listen(board, "keydown", onBoardKeyDown);
    listen(board, "contextmenu", function (event) {
      event.preventDefault();
    });
    listen(window, "pointerup", onPointerUp);
    listen(window, "pointercancel", cancelPress);
    listen(window, "pointermove", onPointerMove);
    listen(board, "animationend", function () {
      board.classList.remove("is-shaking");
    });

    return cleanup;
  }

  if (typeof window.registerNotAnAiLevel !== "function") {
    throw new Error("The level registry is missing.");
  }

  window.registerNotAnAiLevel({
    id: 5,
    key: "rainy-clockmaker",
    name: "雨夜钟表铺",
    mount: mount
  });
})();
