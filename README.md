# Club Fair QR Check-in

ระบบลงทะเบียนตลาดนัดชุมนุมด้วย QR Code และ PIN แบบเปลี่ยนตามเวลา สร้างด้วย
Next.js, MongoDB และ Redis รองรับทั้ง Docker Compose และการ deploy บน Vercel

## ความสามารถ

- **นักเรียน:** เข้าสู่ระบบ สแกน QR ของซุ้ม ยืนยันด้วย PIN 6 หลัก และดูประวัติ
  ซุ้มที่ลงทะเบียนสำเร็จพร้อมวันเวลา
- **เจ้าของซุ้ม:** แสดง/สุ่ม PIN ใหม่ ดูรายชื่อผู้ลงทะเบียน และส่งออกข้อมูลซุ้ม
- **ผู้ดูแลระบบ:** จัดการซุ้ม นักเรียน และบัญชีผู้ดูแล ดูสถิติ ส่งออก CSV
  และตรวจสอบประวัติกิจกรรมระบบ
- **Audit log:** บันทึกกิจกรรมสำคัญลง MongoDB โดยไม่เก็บรหัสผ่าน ค่า PIN หรือ
  รหัสนักเรียนใน log

## เริ่มใช้งานด้วย Docker Compose

ต้องติดตั้ง Docker Desktop ก่อน จากนั้นรัน:

```sh
cp .env.example .env
docker compose up -d --build
```

เปิดเว็บที่ `http://localhost:3000` ดู log ได้ด้วย:

```sh
docker compose logs -f app
```

สร้างบัญชีผู้ดูแลและซุ้มตัวอย่างสำหรับเครื่อง local โดยเปิดอีก terminal:

```sh
npm run seed
```

คำสั่ง seed ใช้ `ADMIN_USERNAME` และ `ADMIN_PASSWORD` จาก `.env`; ค่าเริ่มต้น
สำหรับ local คือ `admin` / `change-me-now` ส่วนซุ้มตัวอย่างคือ `demo` /
`booth1234` **ห้ามใช้รหัสตัวอย่างเหล่านี้ใน production**

## พัฒนาโดยรัน Next.js บนเครื่อง

ถ้าต้องการใช้ hot reload ให้รันเฉพาะ MongoDB และ Redis ใน Compose ก่อน:

```sh
cp .env.example .env
docker compose up -d mongo redis
npm run seed
npm run dev
```

เปิด `http://localhost:3000` หรือเข้า `http://<IP-ของเครื่อง>:3000` จากอุปกรณ์
ในเครือข่ายเดียวกัน กล้องบนมือถือที่เข้าผ่านเครือข่ายต้องใช้ HTTPS; เบราว์เซอร์
ไม่อนุญาตกล้องบน HTTP LAN โดยทั่วไป

คำสั่งตรวจสอบโค้ด:

```sh
npm run format:check
npx tsc --noEmit --incremental false
```

## Deploy บน Vercel

Vercel ไม่ได้รัน MongoDB/Redis ใน `docker-compose.yml` ต้องเตรียมฐานข้อมูล
MongoDB และ Redis แบบ managed ที่ Vercel Functions เชื่อมต่อได้ เช่น MongoDB
Atlas และ Upstash ห้ามใช้ hostname `mongo` หรือ `redis` ของ Docker ใน Vercel

1. Push repository ไปยัง Git provider แล้ว import เข้า Vercel โดยใช้ root ของ
   repository และค่า build ที่ Vercel ตรวจพบสำหรับ Next.js
2. ตั้ง environment variables ใน Vercel:

   | ตัวแปร            | ค่า                                                                 |
   | ---------------- | ------------------------------------------------------------------ |
   | `MONGODB_URI`    | Connection URI ของ MongoDB Atlas                                   |
   | `REDIS_URL`      | Connection URI ของ Redis managed service (ใช้ TLS หากผู้ให้บริการรองรับ) |
   | `JWT_SECRET`     | Secret แบบสุ่ม ยาวอย่างน้อย 32 ตัวอักษร                                  |
   | `ADMIN_USERNAME` | ชื่อผู้ดูแลระบบเริ่มต้น ใช้โดย seed เท่านั้น                                   |
   | `ADMIN_PASSWORD` | รหัสผ่านผู้ดูแลระบบเริ่มต้นอย่างน้อย 12 ตัว ใช้โดย seed เท่านั้น                  |

   สร้าง secret ได้ด้วย `openssl rand -base64 48` แนะนำให้แยกฐานข้อมูลและ secret
   ของ Preview กับ Production

3. Deploy แอป แล้วดึง Production environment มา seed ผู้ดูแลระบบครั้งแรก:

   ```sh
   vercel env pull .env.local --environment production
   NODE_ENV=production npm run seed
   ```

   Production seed ต้องมี `MONGODB_URI`, `ADMIN_USERNAME` และ `ADMIN_PASSWORD`;
   จะไม่สร้างซุ้มตัวอย่าง เว้นแต่ตั้ง `SEED_DEMO_BOOTH=true` หลัง seed แล้ว
   สามารถลบ `ADMIN_USERNAME` และ `ADMIN_PASSWORD` ออกจาก Vercel ได้ จากนั้นเข้าสู่
   ระบบที่ `/admin/login` และสร้างผู้ดูแลเพิ่มเติมที่ `/admin/users`

4. เก็บ `.env.local` เป็นความลับและอย่า commit ไฟล์ environment ขึ้น Git

ตัวแปร `MONGODB_URI`, `REDIS_URL` และ `JWT_SECRET` จำเป็นต่อการทำงานจริงของระบบ
โปรเจกต์ใช้ Next.js output ปกติบน Vercel และ standalone output สำหรับ Docker

## รองรับผู้ใช้จำนวนมาก

แอปนี้ใช้ MongoDB และ Redis ร่วมกันทุก instance การมีผู้ใช้ 6,000 บัญชีไม่เท่ากับ
มี request พร้อมกัน 6,000 ราย; จำนวนพร้อมกันและจังหวะที่ทุกคนสแกนเพื่อลงทะเบียนเป็นตัวกำหนด
โหลดจริง จึงควรทดสอบด้วยรูปแบบการใช้งานและขนาดฐานข้อมูลจริงก่อนวันงาน

- ใช้ MongoDB และ Redis แบบ managed หรือเครื่องแยกจากแอป และวางแอปหลัง load balancer
  ที่ตรวจ health และส่ง traffic ไปหลาย instance ได้ อย่ารันแอป ฐานข้อมูล และ Redis
  บนเครื่องเล็กเครื่องเดียวสำหรับงานจริง
- ปรับจำนวน instance ตามผล load test; จำกัด Mongo pool ต่อ instance ด้วย
  `MONGODB_MAX_POOL_SIZE` (ค่าเริ่มต้น 50) และ `MONGODB_MIN_POOL_SIZE` (ค่าเริ่มต้น 5)
  จำนวน connection รวมอาจสูงได้ถึง `จำนวน instance × maxPoolSize` จึงต้องสอดคล้องกับ
  connection limit ของ MongoDB
- ตั้งค่า Redis ให้รองรับ connection และ throughput ตามจำนวน instance และเปิดการสำรอง
  ข้อมูลตามความต้องการของงาน ค่า rate limit และ PIN ใช้ Redis ร่วมกันทุก instance
- สร้าง index จาก schema ให้เสร็จก่อนเปิดรับผู้ใช้จริง โดยเฉพาะ unique index ของ
  `Registration (boothId, studentId)` ซึ่งป้องกันการลงทะเบียนซ้ำได้แม้ request ชนกัน
- ตรวจ CPU, memory, MongoDB connections/latency, Redis latency และ HTTP 5xx ระหว่าง
  load test; ทดสอบ burst ตอนเริ่มกิจกรรมและกรณีฐานข้อมูล/Redis ช้าด้วย

การปรับ pool และการเขียน PIN/rate limit ให้เป็น atomic ช่วยลดการแย่งกันทำงานเมื่อ
request มาพร้อมกัน แต่ไม่สามารถรับประกันจำนวนผู้ใช้พร้อมกันได้โดยไม่มีข้อมูลขนาด
เครื่องและผล load test ของ production

## เส้นทางหลัก

| หน้า                | ใช้สำหรับ                             |
| ------------------ | ----------------------------------- |
| `/student/login`   | เข้าสู่ระบบนักเรียน                      |
| `/check-in`        | สแกน QR, ยืนยัน PIN และดูประวัติการลงทะเบียน |
| `/booth/login`     | เข้าสู่ระบบเจ้าของซุ้ม                    |
| `/booth/live-pin`  | แสดง PIN ของซุ้ม                      |
| `/booth/dashboard` | ดูข้อมูลผู้ลงทะเบียนของซุ้ม                  |
| `/admin/login`     | เข้าสู่ระบบผู้ดูแล                        |
| `/admin/dashboard` | ภาพรวมกิจกรรม                        |
| `/admin/booths`    | จัดการซุ้มและ QR                       |
| `/admin/students`  | จัดการบัญชีนักเรียน                      |
| `/admin/users`     | เพิ่มบัญชีผู้ดูแลระบบ                      |
| `/admin/logs`      | ดู audit log ที่บันทึกใน MongoDB         |

บันทึก audit log ไม่มีการหมดอายุอัตโนมัติ ควรตั้งนโยบายสำรองข้อมูลและการเก็บรักษา
ตามข้อกำหนดของงาน
