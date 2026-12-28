const iconroute = "/sensors/";

// Sensors whose data reaches us over a Meshtastic LoRa mesh: our own neutral mesh glyph, no Meshtastic logo (Sergei, 28.12).
// Meshtastic LLC's terms for showing it: link to meshtastic.org, the trademark line, no hint of partnership.
const meshtastic = {
  kind: "mesh",
  icon: iconroute + "mesh-node.png",
  poweredBy: "Meshtastic Powered",
  link: "https://meshtastic.org/",
};

export default {
  // Urban 1051DB010DC4 over LoRa: sha256("lora-1051DB010DC4")
  "56035a41c6c881c80e25f74f3df5f8c9bd94bd4bc2498a492b3b4402156e9526": meshtastic,
  "7e071fd9b023ed8f18458a73613a0834f6220bd5cc50357ba3493c6040a9ea8c": {
    icon: iconroute + "ekovoz.png",
    link: "http://ekovoz.ru/",
  },
  "162ebfac08a69bc96c0bd569c95026c6750cbecca7a61731dfe1a985a9391176": {
    icon: iconroute + "atc.png",
    link: "http://atcgaz.ru/",
  },
  "7c7ffabc786c46ff40d8ca922b1248e1261baefec702eea160001140063f8c53": {
    icon: iconroute + "atc.png",
    link: "http://atcgaz.ru/",
  },
  "7cdeafa03331cb330c3993ff0381457f0713a8fd6d0b3dbe93ea24affe5676ac": {
    icon: iconroute + "artesiantlt.jpg",
    link: "https://www.artesiantlt.ru/",
  },
  "217a9ae639e48a9b99de7895c496b224ad6a80f9b679d516557561aedd47c58b": {
    icon: iconroute + "qvantorium.jpg",
    link: "https://vk.com/kvantoriumtlt",
  },
  f5cf0ec44b696400af9b280cb5bedc9e10893f5f961159658a218286f8e97372: {
    icon: iconroute + "dolinatlt.jpg",
    link: "https://dolinatlt.ru/",
  },
  "5bd528a4d708304254d2417b83f8b5c997ed08ccf956fa4e538fc6cfa40f86c0": {
    icon: iconroute + "panorama.png",
    link: "https://panorama-park63.ru/",
  },
  e4871acd155431c63fbbc54b89d015bc17bc5fbe44d5846502f7e58566e24a8e: {
    link: "https://airalab.org/",
  },
  "62c86fb3712e2c8e3d8a7a79f62c1cb0dbd4ad2980606dbf8fcf96ce9ed46c8d": {
    icon: iconroute + "sun.png",
  },
  "3d10918f84c47d7134be14136d3af157ebc3335fe72e8dafd26fbeb01e3116fd": {
    icon: iconroute + "beon.png",
    link: "The most technologically advanced office in Cyprus. https://beon.center/",
  },
  "28695c0354e91eb0a31744641356c5d3f6868f02b01148762f467c3687ede97b": {
    icon: iconroute + "owlcatgames.jpg",
    link: "https://owlcat.games",
  },
  "9533b0b8afd17b2d80efb9a56c04ea8c990fc3345791dd605a87cba6fde08a98": {
    icon: iconroute + "harats.jpg",
    link: "https://limassol.harats.com/",
  },
  f0194e746decf393ff64373abbf6413879f9d52acd061bddd611173da4408628: {
    icon: iconroute + "polkadot.png",
    link: "https://polkadot.com",
  },
  "36df5a1b98800a94d5e06af64257339a63be35785073deb8a1bce130be553a33": {
    icon: iconroute + "webzero.png",
    link: "https://symmetry.theblockspace.net/",
  },
  "4FfcLUpH2ADwAuaWZFULiTs7Ap6BKv2Cwg1MZcymnUk9iHk4": {
    icon: iconroute + "smash-academy.jpg",
    link: "https://www.instagram.com/smashpadeltennis",
  },
  // Réunion: rundata.re shows this sensor on https://rundata.re/air with our ODbL credit and asked
  // for a link back (Sergei via Grace, 22.12.2026). Text link only: no licence is given for their logo.
  "4Ghf4cUSe1Z4wp5FJyBHiL5SshFYwfgAcqDeRDRtyL6h2Mfo": {
    project: {
      name: "rundata.re",
      link: "https://rundata.re/air",
      note: {
        en: "open data for Réunion. This sensor's readings are shown on rundata.re/air next to the official Atmo Réunion stations.",
        ru: "открытые данные Реюньона. Показания этого датчика выводятся на rundata.re/air рядом с официальными станциями Atmo Réunion.",
      },
    },
  },
};
