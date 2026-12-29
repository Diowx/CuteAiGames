# Cute Ai Story — ศูนย์รวมมินิเกมใจฟู 🎮🐾

ศูนย์รวมเว็บมินิเกมสำหรับแฟนเพจ **[Cute Ai Story](https://www.facebook.com/CuteAiStory/)** (รองรับมือถือแนวตั้ง 9:16 และเบราว์เซอร์ในแอป Facebook 100%, โฮสต์ฟรีบน GitHub Pages)

## ลิงก์เข้าเล่น (Live URLs)
- 🌐 **หน้าศูนย์รวมเกมทั้งหมด (Hub):** https://diowx.github.io/CuteAiGames/
- 🐾 **เกมที่ 1 — Quiz สัตว์โลกใจฟู (2 โหมด):** https://diowx.github.io/CuteAiGames/quiz/
- 🔮 **เกมที่ 2 — เปิดการ์ดดวงใจฟูรายวัน (18 แบบ + ลุ้น SSR ทอง):** https://diowx.github.io/CuteAiGames/fortune/

## โครงสร้างโปรเจค
```text
CuteAiGames/
├── index.html                 # หน้าศูนย์รวมมินิเกมทั้งหมด (Game Hub)
├── assets/
│   ├── logo.png               # โลโก้ Cute Ai Story
│   ├── og-hub.jpg             # ภาพปกแชร์ Facebook หน้าศูนย์รวม (1200×630)
│   ├── og-quiz.jpg            # ภาพปกแชร์ Facebook เกมที่ 1 Quiz (1200×630)
│   └── chars/                 # รูปคาแรกเตอร์ Pixar 3D ทั้ง 6 ตัว
├── shared/
│   ├── theme.css              # ธีม CSS กลางที่ใช้ร่วมกันทุกเกม
│   ├── sound.js               # ระบบเสียง Web Audio SFX กลาง
│   └── games-catalog.js       # รายชื่อเกมทั้งหมดสำหรับหน้าศูนย์รวม
└── quiz/                      # เกมที่ 1: Quiz สัตว์โลกใจฟู (โหมด A & B + การ์ด PNG)
```

## วิธีทดสอบเปิดเล่นในเครื่อง (Local)
เปิด PowerShell ในโฟลเดอร์นี้แล้วรัน:
```powershell
python -m http.server 8080
```
แล้วเปิดเบราว์เซอร์ไปที่ `http://localhost:8080`
