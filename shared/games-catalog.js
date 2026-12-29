// Cute Ai Story — Mini-Games Hub Catalog
// เพิ่มเกมใหม่ในอนาคตแค่เพิ่ม 1 รายการใน games[] หน้าศูนย์รวมจะอัปเดตอัตโนมัติครับ!

window.CUTE_AI_HUB = {
  brand: {
    name: "Cute Ai Story",
    fbUrl: "https://www.facebook.com/CuteAiStory/",
  },
  characters: [
    { name: "เพนกวินก้อนหินแทนใจ", image: "assets/chars/penguin.jpg" },
    { name: "ลูกช้างอ้อมกอดปลอบใจ", image: "assets/chars/elephant.jpg" },
    { name: "โคร่งคุงนักวาดสายรุ้ง", image: "assets/chars/khrongkung.jpg" },
    { name: "นากน้อยจับมือกันนอน", image: "assets/chars/otter.jpg" },
    { name: "คาปิบาร่าสายชิลฮีลใจ", image: "assets/chars/capybara.jpg" },
    { name: "ควอกก้าเจ้าแห่งรอยยิ้ม", image: "assets/chars/quokka.jpg" },
  ],
  games: [
    {
      id: "fortune",
      href: "fortune/",
      icon: "🔮",
      badge: "🆕 มาใหม่! • เกมที่ 2",
      badgeColor: "#7c5cff",
      theme: "theme-cool",
      title: "เปิดการ์ดดวงใจฟูรายวัน",
      desc: "ตั้งจิตอธิษฐานแล้วแตะเลือกการ์ด 1 ใบ ลุ้นการ์ด SSR แรร์ทอง ครบ 18 แบบ พร้อมสีนำโชค เลขนำโชค และใส่ชื่อลงการ์ดได้!",
      pills: ["👑 ลุ้น SSR แรร์ทอง", "📖 สะสม 18 ใบ", "📸 เซฟการ์ด PNG"],
      cta: "แตะเปิดการ์ดดวงใจฟู ➜",
    },
    {
      id: "quiz",
      href: "quiz/",
      icon: "🐾",
      badge: "🔥 เกมที่ 1 • ยอดฮิต",
      badgeColor: "#ff7a59",
      theme: "theme-warm",
      title: "Quiz สัตว์โลกใจฟู",
      desc: "ทายนิสัยว่าคุณคือสัตว์โลกตัวไหน และทดสอบเกร็ดความรู้ Did You Know พร้อมการ์ดสะสม Pixar 3D!",
      pills: ["✨ ทายนิสัย 8 ข้อ", "🧠 เกร็ดสัตว์โลก 10 ข้อ", "📸 เซฟการ์ด PNG"],
      cta: "เข้าเล่น Quiz สัตว์โลกใจฟู ➜",
    },
  ],
};
