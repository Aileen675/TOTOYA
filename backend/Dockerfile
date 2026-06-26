# ---- Backend (Express API) ----
FROM node:20-alpine
WORKDIR /app

# ติดตั้ง dependency จาก lockfile (offline-friendly: มีเน็ตเฉพาะตอน build)
COPY package*.json ./
RUN npm ci --omit=dev

# คัดลอกซอร์ส (รวม assets/fonts ฟอนต์ไทยสำหรับ PDF)
COPY . .

# โฟลเดอร์อัปโหลด
RUN mkdir -p uploads

EXPOSE 3000
CMD ["node", "server.js"]
